import { Editor, type Node as CraftNode, useEditor } from "@craftjs/core";
import type { ComponentProps, DragEvent, PropsWithChildren } from "react";
import { useMemo, useRef, useState } from "react";
import { createBlockNodeTree } from "@/builder/craft/createNodeTree";
import { createCraftResolver } from "@/builder/craft/createCraftResolver";
import {
  resolvePaletteDropTarget,
  type ResolvedPaletteDropTarget,
} from "./dnd/dropTarget";
import { BUILDER_DND_MIME, parsePaletteDragItem } from "./dnd/payload";
import { useBuilder } from "./BuilderContext";

export type BuilderEditorProps = Omit<ComponentProps<typeof Editor>, "resolver">;

type PaletteDropState = ResolvedPaletteDropTarget & {
  isValid: boolean;
  reason?: string;
};

function getBlockTypeFromNode(node: CraftNode) {
  return typeof node.data.type === "string" ? node.data.type : node.data.name;
}

function validatePaletteDropTarget({
  builder,
  incomingNode,
  parentId,
  query,
}: {
  builder: ReturnType<typeof useBuilder>;
  incomingNode: CraftNode;
  parentId: string;
  query: ReturnType<typeof useEditor>["query"];
}) {
  const targetNode = query.node(parentId).get();

  if (!targetNode.data.isCanvas) {
    return {
      isValid: false,
      reason: "Target is not a canvas",
    };
  }

  const incomingBlock = builder.getBlock(getBlockTypeFromNode(incomingNode));

  if (incomingBlock?.craft?.rules?.canDrop && !incomingBlock.craft.rules.canDrop(targetNode)) {
    return {
      isValid: false,
      reason: "Block cannot be dropped here",
    };
  }

  const targetBlock = builder.getBlock(getBlockTypeFromNode(targetNode));

  if (targetBlock?.craft?.rules?.canMoveIn && !targetBlock.craft.rules.canMoveIn([incomingNode])) {
    return {
      isValid: false,
      reason: "Target canvas rejects this block",
    };
  }

  return {
    isValid: true,
  };
}

function BuilderEditorCanvas({ children }: PropsWithChildren) {
  const builder = useBuilder();
  const containerRef = useRef<HTMLDivElement>(null);
  const dragDepthRef = useRef(0);
  const [dropTarget, setDropTarget] = useState<PaletteDropState | null>(null);
  const { actions, query, selectedId } = useEditor((state) => ({
    selectedId: Array.from(state.events.selected).at(-1) ?? null,
  }));

  const isPaletteDrag = (event: DragEvent<HTMLElement>) =>
    event.dataTransfer.types.includes(BUILDER_DND_MIME);

  const clearDropState = () => {
    dragDepthRef.current = 0;
    setDropTarget(null);
  };

  const handleDragEnter = (event: DragEvent<HTMLDivElement>) => {
    if (!isPaletteDrag(event)) {
      return;
    }

    dragDepthRef.current += 1;
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (!isPaletteDrag(event)) {
      return;
    }

    const rawPayload = event.dataTransfer.getData(BUILDER_DND_MIME);
    const dragItem = parsePaletteDragItem(rawPayload);

    if (!dragItem) {
      return;
    }

    const block = builder.getBlock(dragItem.blockType);

    if (!block) {
      return;
    }

    event.preventDefault();

    const containerRect = containerRef.current?.getBoundingClientRect();

    if (!containerRect) {
      return;
    }

    const nextTarget = resolvePaletteDropTarget({
      clientY: event.clientY,
      containerRect,
      query,
      selectedId,
      targetElement: event.target instanceof HTMLElement ? event.target : null,
    });

    const nodeTree = createBlockNodeTree({ block, query });
    const validation = validatePaletteDropTarget({
      builder,
      incomingNode: nodeTree.nodes[nodeTree.rootNodeId],
      parentId: nextTarget.parentId,
      query,
    });

    event.dataTransfer.dropEffect = validation.isValid ? "copy" : "none";

    setDropTarget({
      ...nextTarget,
      isValid: validation.isValid,
      reason: validation.reason,
    });
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (!isPaletteDrag(event)) {
      return;
    }

    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);

    if (dragDepthRef.current === 0 && !event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setDropTarget(null);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    const rawPayload = event.dataTransfer.getData(BUILDER_DND_MIME);
    const dragItem = parsePaletteDragItem(rawPayload);

    if (!dragItem) {
      clearDropState();
      return;
    }

    event.preventDefault();

    const block = builder.getBlock(dragItem.blockType);

    if (!block) {
      clearDropState();
      return;
    }

    const containerRect = containerRef.current?.getBoundingClientRect();
    const target = containerRect
      ? resolvePaletteDropTarget({
          clientY: event.clientY,
          containerRect,
          query,
          selectedId,
          targetElement: event.target instanceof HTMLElement ? event.target : null,
        })
      : dropTarget;

    if (!target) {
      clearDropState();
      return;
    }

    const nodeTree = createBlockNodeTree({ block, query });
    const validation = validatePaletteDropTarget({
      builder,
      incomingNode: nodeTree.nodes[nodeTree.rootNodeId],
      parentId: target.parentId,
      query,
    });

    if (!validation.isValid) {
      clearDropState();
      return;
    }

    actions.addNodeTree(nodeTree, target.parentId, target.index);
    actions.selectNode(nodeTree.rootNodeId);
    clearDropState();
  };

  return (
    <div
      className="relative h-full"
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      ref={containerRef}
    >
      {children}

      {dropTarget?.indicator ? (
        <>
          <div
            className={
              dropTarget.isValid
                ? "pointer-events-none absolute rounded-2xl border-2 border-dashed border-primary/50 bg-primary/5"
                : "pointer-events-none absolute rounded-2xl border-2 border-dashed border-destructive/60 bg-destructive/10"
            }
            style={{
              height: dropTarget.indicator.canvasRect.height,
              left: dropTarget.indicator.canvasRect.left,
              top: dropTarget.indicator.canvasRect.top,
              width: dropTarget.indicator.canvasRect.width,
            }}
          />
          <div
            className={
              dropTarget.isValid
                ? "pointer-events-none absolute rounded-full bg-primary shadow-sm"
                : "pointer-events-none absolute rounded-full bg-destructive shadow-sm"
            }
            style={{
              height: dropTarget.indicator.lineRect.height,
              left: dropTarget.indicator.lineRect.left,
              top: dropTarget.indicator.lineRect.top - 1,
              width: dropTarget.indicator.lineRect.width,
            }}
          />
          {!dropTarget.isValid && dropTarget.reason ? (
            <div
              className="pointer-events-none absolute rounded-md bg-destructive px-2 py-1 text-xs text-destructive-foreground shadow-sm"
              style={{
                left: dropTarget.indicator.canvasRect.left + 12,
                top: Math.max(dropTarget.indicator.canvasRect.top + 12, 0),
              }}
            >
              {dropTarget.reason}
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

export function BuilderEditor({ children, ...props }: BuilderEditorProps) {
  const builder = useBuilder();
  const resolver = useMemo(() => createCraftResolver(builder), [builder]);

  return (
    <Editor resolver={resolver} {...props}>
      <BuilderEditorCanvas>{children}</BuilderEditorCanvas>
    </Editor>
  );
}
