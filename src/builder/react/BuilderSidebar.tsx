import { useEditor } from "@craftjs/core";
import type { DragEvent } from "react";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { createBlockNodeTree } from "@/builder/craft/createNodeTree";
import { getDefaultInsertTarget } from "./dnd/dropTarget";
import {
  BUILDER_DND_MIME,
  serializePaletteDragItem,
} from "./dnd/payload";
import { useBuilder } from "./BuilderContext";

export function BuilderSidebar() {
  const builder = useBuilder();
  const insertableBlocks = useMemo(() => builder.getInsertableBlocks(), [builder]);
  const { actions, query, selectedId } = useEditor((state) => ({
    selectedId: Array.from(state.events.selected).at(-1) ?? null,
  }));

  const blocksByCategory = useMemo(() => {
    return insertableBlocks.reduce<Record<string, typeof insertableBlocks>>((groups, block) => {
      const category = block.category;

      if (!groups[category]) {
        groups[category] = [];
      }

      groups[category].push(block);
      return groups;
    }, {});
  }, [insertableBlocks]);

  const handleDragStart =
    (blockType: string) => (event: DragEvent<HTMLButtonElement>) => {
      event.dataTransfer.effectAllowed = "copy";
      event.dataTransfer.setData(
        BUILDER_DND_MIME,
        serializePaletteDragItem({ kind: "new-block", blockType }),
      );
      event.dataTransfer.setData("text/plain", blockType);
    };

  const handleInsert = (blockType: string) => {
    const block = builder.getBlock(blockType);

    if (!block) {
      return;
    }

    const target = getDefaultInsertTarget(query, selectedId);
    const nodeTree = createBlockNodeTree({ block, query });

    actions.addNodeTree(nodeTree, target.parentId, target.index);
    actions.selectNode(nodeTree.rootNodeId);
  };

  return (
    <aside className="flex h-full w-72 flex-col border-r bg-card text-left">
      <div className="border-b px-4 py-3">
        <h2 className="text-base font-semibold">Blocks</h2>
        <p className="text-sm text-muted-foreground">
          Insert blocks from registered plugins.
        </p>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
        {Object.entries(blocksByCategory).map(([category, blocks]) => (
          <section key={category} className="space-y-2">
            <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {category}
            </div>

            <div className="space-y-2">
              {blocks.map((block) => (
                <button
                  key={block.type}
                  className="w-full cursor-grab rounded-lg border bg-background px-3 py-3 text-left transition-colors hover:bg-muted active:cursor-grabbing"
                  draggable
                  onClick={() => handleInsert(block.type)}
                  onDragStart={handleDragStart(block.type)}
                  type="button"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-medium text-foreground">{block.name}</span>
                    {block.premium ? (
                      <span className="text-xs text-muted-foreground">Pro</span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {block.insert?.description ?? "Insert block"}
                  </p>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="border-t px-4 py-3">
        <Button className="w-full" onClick={() => actions.clearEvents()} type="button" variant="outline">
          Clear Selection
        </Button>
      </div>
    </aside>
  );
}
