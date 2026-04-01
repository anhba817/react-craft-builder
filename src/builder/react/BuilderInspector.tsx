import { NodeElement, useEditor } from "@craftjs/core";
import { useMemo } from "react";
import type { BlockProps } from "@/blocks/types";
import type { BuilderCommand } from "@/builder/core/types";
import { useBuilder } from "./BuilderContext";
import { GeneratedBlockSettings } from "./GeneratedBlockSettings";

function getSelectedBlockType(type: string | React.ElementType, fallbackName: string) {
  if (typeof type === "string") {
    return type;
  }

  return fallbackName;
}

export function BuilderInspector() {
  const builder = useBuilder();
  const { actions, query, selectedId, selectedNode } = useEditor((state) => {
    const currentSelectedId = Array.from(state.events.selected).at(-1) ?? null;

    return {
      selectedId: currentSelectedId,
      selectedNode: currentSelectedId ? state.nodes[currentSelectedId] : null,
    };
  });

  const selectedBlock = useMemo(() => {
    if (!selectedNode) {
      return null;
    }

    const blockType = getSelectedBlockType(selectedNode.data.type, selectedNode.data.name);
    return builder.getBlock(blockType);
  }, [builder, selectedNode]);

  const Settings = selectedNode?.related?.settings;
  const selectedNodeProps = (selectedNode?.data.props ?? null) as BlockProps | null;
  const selectedCommands = useMemo(() => {
    return builder.getCommands().filter((command) => {
      if (command.scope === "selection" && !selectedId) {
        return false;
      }

      if (!command.targetBlockTypes?.length) {
        return true;
      }

      return selectedBlock ? command.targetBlockTypes.includes(selectedBlock.type) : false;
    });
  }, [builder, selectedBlock, selectedId]);

  const handleRunCommand = (command: BuilderCommand) => {
    command.execute({
      actions,
      builder,
      query,
      selectedBlock: selectedBlock ?? null,
      selectedId,
    });
  };

  return (
    <aside className="flex h-full w-80 flex-col border-l bg-card text-left">
      <div className="border-b px-4 py-3">
        <h2 className="text-base font-semibold">Inspector</h2>
        <p className="text-sm text-muted-foreground">
          Review the selected node and plugin settings.
        </p>
      </div>

      {!selectedNode ? (
        <div className="px-4 py-4 text-sm text-muted-foreground">
          Select a node to inspect its plugin metadata and settings.
        </div>
      ) : (
        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
          <section className="space-y-2 rounded-lg border bg-background p-4">
            <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Selection
            </div>
            <div className="space-y-1 text-sm">
              <p>
                <span className="font-medium text-foreground">Name:</span>{" "}
                {selectedNode.data.displayName}
              </p>
              <p>
                <span className="font-medium text-foreground">Node ID:</span>{" "}
                <code>{selectedNode.id}</code>
              </p>
              <p>
                <span className="font-medium text-foreground">Canvas:</span>{" "}
                {selectedNode.data.isCanvas ? "Yes" : "No"}
              </p>
            </div>
          </section>

          {selectedBlock ? (
            <section className="space-y-2 rounded-lg border bg-background p-4">
              <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Plugin Block
              </div>
              <div className="space-y-1 text-sm">
                <p>
                  <span className="font-medium text-foreground">Type:</span>{" "}
                  {selectedBlock.type}
                </p>
                <p>
                  <span className="font-medium text-foreground">Category:</span>{" "}
                  {selectedBlock.category}
                </p>
                <p>
                  <span className="font-medium text-foreground">Version:</span>{" "}
                  {selectedBlock.version}
                </p>
                <p className="text-muted-foreground">
                  {selectedBlock.insert?.description ?? "No block description available."}
                </p>
              </div>
            </section>
          ) : (
            <section className="rounded-lg border bg-background p-4 text-sm text-muted-foreground">
              This node is not provided by a registered builder plugin.
            </section>
          )}

          <section className="space-y-2 rounded-lg border bg-background p-4">
            <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Settings
            </div>

            {selectedId && selectedBlock?.controls?.length && selectedNodeProps ? (
              <GeneratedBlockSettings
                controls={selectedBlock.controls}
                nodeId={selectedId}
                values={selectedNodeProps}
              />
            ) : null}

            {selectedId && !selectedBlock?.controls?.length && Settings ? (
              <NodeElement id={selectedId} render={<Settings />} />
            ) : null}

            {!selectedBlock?.controls?.length && !Settings ? (
              <p className="text-sm text-muted-foreground">
                No plugin settings are available for the selected node.
              </p>
            ) : null}
          </section>

          <section className="space-y-2 rounded-lg border bg-background p-4">
            <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Commands
            </div>

            {selectedCommands.length ? (
              <div className="space-y-2">
                {selectedCommands.map((command) => (
                  <button
                    key={command.id}
                    className="w-full rounded-md border bg-background px-3 py-2 text-left text-sm transition-colors hover:bg-muted"
                    onClick={() => handleRunCommand(command)}
                    type="button"
                  >
                    <div className="font-medium text-foreground">{command.name}</div>
                    {command.description ? (
                      <p className="mt-1 text-muted-foreground">{command.description}</p>
                    ) : null}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No plugin commands are available for the current selection.
              </p>
            )}
          </section>
        </div>
      )}
    </aside>
  );
}
