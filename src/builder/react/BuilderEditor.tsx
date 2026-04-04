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
import { useBuilderDocuments } from "./BuilderDocumentsContext";

export type BuilderEditorProps = Omit<ComponentProps<typeof Editor>, "resolver">;

type PaletteDropState = ResolvedPaletteDropTarget & {
  isValid: boolean;
  reason?: string;
  targetLabel: string;
};

function getBlockTypeFromNode(node: CraftNode) {
  return typeof node.data.type === "string" ? node.data.type : node.data.name;
}

function getDropTargetLabel(node: CraftNode) {
  return node.data.displayName || getBlockTypeFromNode(node) || "Canvas";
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
      clientX: event.clientX,
      clientY: event.clientY,
      containerRect,
      query,
      selectedId,
      targetElement: event.target instanceof HTMLElement ? event.target : null,
    });
    const targetNode = query.node(nextTarget.parentId).get();

    const nodeTree = createBlockNodeTree({ block, builder, query });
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
      targetLabel: getDropTargetLabel(targetNode),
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
          clientX: event.clientX,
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

    const nodeTree = createBlockNodeTree({ block, builder, query });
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
                ? "pointer-events-none absolute rounded-[28px] border-2 border-dashed border-blue-400/70 bg-blue-500/10 shadow-[0_0_0_1px_rgba(96,165,250,0.12)]"
                : "pointer-events-none absolute rounded-[28px] border-2 border-dashed border-rose-400/70 bg-rose-500/10 shadow-[0_0_0_1px_rgba(251,113,133,0.12)]"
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
                ? "pointer-events-none absolute rounded-[24px] border border-blue-300/60 bg-blue-400/12 shadow-[0_16px_32px_rgba(59,130,246,0.12)]"
                : "pointer-events-none absolute rounded-[24px] border border-rose-300/60 bg-rose-400/12 shadow-[0_16px_32px_rgba(244,63,94,0.10)]"
            }
            style={{
              height: dropTarget.indicator.slotRect.height,
              left: dropTarget.indicator.slotRect.left,
              top: dropTarget.indicator.slotRect.top,
              width: dropTarget.indicator.slotRect.width,
            }}
          />
          <div
            className={
              dropTarget.isValid
                ? "pointer-events-none absolute rounded-full bg-linear-to-r from-blue-500 via-indigo-500 to-violet-500 shadow-[0_6px_16px_rgba(79,70,229,0.35)]"
                : "pointer-events-none absolute rounded-full bg-rose-500 shadow-[0_6px_16px_rgba(244,63,94,0.28)]"
            }
            style={{
              height: dropTarget.indicator.lineRect.height,
              left: dropTarget.indicator.lineRect.left,
              top: dropTarget.indicator.lineRect.top - (dropTarget.axis === "vertical" ? 1 : 0),
              width: dropTarget.indicator.lineRect.width,
            }}
          />
          <div
            className={
              dropTarget.isValid
                ? "pointer-events-none absolute rounded-full border border-blue-200/70 bg-white/95 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.24em] text-blue-600 shadow-[0_10px_30px_rgba(59,130,246,0.18)]"
                : "pointer-events-none absolute rounded-full border border-rose-200/70 bg-white/95 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.24em] text-rose-500 shadow-[0_10px_30px_rgba(244,63,94,0.16)]"
            }
            style={{
              left: dropTarget.indicator.canvasRect.left + 16,
              top: Math.max(dropTarget.indicator.canvasRect.top + 16, 0),
            }}
          >
            {dropTarget.isValid
              ? `Drop into ${dropTarget.targetLabel}`
              : `Invalid target: ${dropTarget.targetLabel}`}
          </div>
          {!dropTarget.isValid && dropTarget.reason ? (
            <div
              className="pointer-events-none absolute rounded-2xl border border-rose-200/70 bg-white/95 px-3 py-2 text-xs text-rose-500 shadow-[0_10px_30px_rgba(244,63,94,0.16)]"
              style={{
                left: dropTarget.indicator.canvasRect.left + 12,
                top: Math.max(dropTarget.indicator.canvasRect.top + 48, 0),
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
  const { isLoaded, updateActiveDocumentNodes } = useBuilderDocuments();
  const resolver = useMemo(() => createCraftResolver(builder), [builder]);
  const handleNodesChange = props.onNodesChange;

  return (
    <Editor
      {...props}
      onNodesChange={(query) => {
        if (isLoaded) {
          updateActiveDocumentNodes(query.getSerializedNodes());
        }

        handleNodesChange?.(query);
      }}
      resolver={resolver}
    >
      <BuilderEditorCanvas>{children}</BuilderEditorCanvas>
    </Editor>
  );
}
