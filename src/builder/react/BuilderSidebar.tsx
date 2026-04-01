import { ROOT_NODE, useEditor } from "@craftjs/core";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { useBuilder } from "./BuilderContext";

type InsertTarget = {
  index?: number;
  parentId: string;
};

function getInsertTarget(selectedId: string | null, query: ReturnType<typeof useEditor>["query"]): InsertTarget {
  if (selectedId) {
    const selectedNode = query.node(selectedId).get();

    if (selectedNode.data.isCanvas) {
      return {
        parentId: selectedId,
        index: query.node(selectedId).childNodes().length,
      };
    }

    const parentId = selectedNode.data.parent;

    if (parentId && query.node(parentId).isCanvas()) {
      const siblingIds = query.node(parentId).childNodes();
      const selectedIndex = siblingIds.indexOf(selectedId);

      return {
        parentId,
        index: selectedIndex >= 0 ? selectedIndex + 1 : siblingIds.length,
      };
    }
  }

  const rootChildren = query.node(ROOT_NODE).childNodes();
  const firstCanvasChild = rootChildren.find((nodeId) => query.node(nodeId).isCanvas());

  if (firstCanvasChild) {
    return {
      parentId: firstCanvasChild,
      index: query.node(firstCanvasChild).childNodes().length,
    };
  }

  return {
    parentId: ROOT_NODE,
    index: rootChildren.length,
  };
}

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

  const handleInsert = (blockType: string) => {
    const block = builder.getBlock(blockType);

    if (!block) {
      return;
    }

    const target = getInsertTarget(selectedId, query);
    const nodeTree = query.parseReactElement(block.createElement(block.defaultProps)).toNodeTree();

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
                  className="w-full rounded-lg border bg-background px-3 py-3 text-left transition-colors hover:bg-muted"
                  onClick={() => handleInsert(block.type)}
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
