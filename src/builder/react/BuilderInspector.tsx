import { NodeElement, useEditor } from "@craftjs/core";
import { Braces, Command, Layers3, ScanSearch, Sparkles } from "lucide-react";
import { useMemo } from "react";
import type { BlockProps } from "@/blocks/types";
import type { BuilderCommand } from "@/builder/core/types";
import { cn } from "@/lib/utils";
import { useBuilder } from "./BuilderContext";
import { GeneratedBlockSettings } from "./GeneratedBlockSettings";

function getSelectedBlockType(type: string | React.ElementType, fallbackName: string) {
  if (typeof type === "string") {
    return type;
  }

  return fallbackName;
}

export function BuilderInspector({ className }: { className?: string }) {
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
    <aside
      className={cn(
        "flex h-full w-full flex-col border-t border-slate-800 bg-[#111827] text-left text-slate-50 xl:w-[19rem] xl:border-l xl:border-t-0",
        className,
      )}
    >
      <div className="border-b border-slate-800 px-4 py-4">
        <div className="text-[11px] font-medium uppercase tracking-[0.28em] text-slate-500">
          Inspector
        </div>
        <div className="mt-2 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-white">Design Panel</h2>
            <p className="mt-1 text-sm text-slate-400">
              Review selection details, settings, and actions.
            </p>
          </div>

          <div className="rounded-full border border-slate-700 bg-slate-900/70 px-2.5 py-1 text-xs font-medium text-slate-300">
            {selectedNode ? "Selected" : "Idle"}
          </div>
        </div>
      </div>

      {!selectedNode ? (
        <div className="flex flex-1 items-center px-4 py-4">
          <div className="w-full rounded-[28px] border border-dashed border-slate-700 bg-slate-900/50 px-5 py-10 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-slate-700 bg-slate-900 text-slate-300">
              <ScanSearch className="size-5" />
            </div>
            <div className="mt-4 text-sm font-medium text-white">Nothing selected</div>
            <p className="mt-2 text-sm leading-5 text-slate-500">
              Select a layer on the canvas to inspect its metadata, settings, and quick actions.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
          <section className="rounded-[26px] border border-slate-800 bg-linear-to-br from-slate-900 via-slate-900 to-slate-950 p-3.5 shadow-inner shadow-black/20">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-medium uppercase tracking-[0.28em] text-slate-500">
                  Selection
                </div>
                <div className="mt-2 text-lg font-semibold text-white">{selectedNode.data.displayName}</div>
                <p className="mt-1 text-sm text-slate-400">
                  {selectedBlock?.insert?.description ?? "Inspect the selected layer and adjust its configuration."}
                </p>
              </div>

              <div className="flex size-10 items-center justify-center rounded-2xl border border-slate-700 bg-slate-800 text-slate-200">
                <Layers3 className="size-4" />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full border border-blue-400/30 bg-blue-500/15 px-2.5 py-1 text-xs font-medium text-blue-100">
                {selectedNode.data.isCanvas ? "Canvas" : "Element"}
              </span>
              {selectedBlock ? (
                <span className="rounded-full border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium capitalize text-slate-300">
                  {selectedBlock.category}
                </span>
              ) : null}
            </div>
          </section>

          <section className="space-y-2.5 rounded-[26px] border border-slate-800 bg-slate-900/80 p-3.5">
            <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.28em] text-slate-500">
              <Braces className="size-3.5" />
              Details
            </div>

            <div className="grid gap-2">
              <div className="rounded-2xl border border-slate-800 bg-slate-950/60 px-3 py-2">
                <div className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Name</div>
                <div className="mt-1 text-sm font-medium text-white">{selectedNode.data.displayName}</div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-950/60 px-3 py-2">
                <div className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Node ID</div>
                <code className="mt-1 block overflow-hidden text-ellipsis whitespace-nowrap text-sm text-slate-300">
                  {selectedNode.id}
                </code>
              </div>

              {selectedBlock ? (
                <>
                  <div className="rounded-2xl border border-slate-800 bg-slate-950/60 px-3 py-2">
                    <div className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Block Type</div>
                    <div className="mt-1 text-sm font-medium text-white">{selectedBlock.type}</div>
                  </div>

                  <div className="rounded-2xl border border-slate-800 bg-slate-950/60 px-3 py-2">
                    <div className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Version</div>
                    <div className="mt-1 text-sm font-medium text-white">v{selectedBlock.version}</div>
                  </div>
                </>
              ) : null}
            </div>
          </section>

          {selectedBlock ? (
            <section className="space-y-2.5 rounded-[26px] border border-slate-800 bg-slate-900/80 p-3.5">
              <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.28em] text-slate-500">
                <Sparkles className="size-3.5" />
                Plugin Block
              </div>
              <div className="rounded-3xl border border-slate-800 bg-slate-950/60 p-3 text-sm text-slate-300">
                {selectedBlock.insert?.description ?? "No block description available."}
              </div>
            </section>
          ) : (
            <section className="rounded-[26px] border border-slate-800 bg-slate-900/80 p-3.5 text-sm text-slate-400">
              This node is not provided by a registered builder plugin.
            </section>
          )}

          <section className="space-y-2.5 rounded-[26px] border border-slate-800 bg-slate-900/80 p-3.5">
            <div className="text-[11px] font-medium uppercase tracking-[0.28em] text-slate-500">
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
              <div className="rounded-3xl border border-slate-800 bg-slate-950/60 p-3">
                <NodeElement id={selectedId} render={<Settings />} />
              </div>
            ) : null}

            {!selectedBlock?.controls?.length && !Settings ? (
              <p className="rounded-3xl border border-dashed border-slate-700 bg-slate-950/40 px-3 py-4 text-sm text-slate-500">
                No plugin settings are available for the selected node.
              </p>
            ) : null}
          </section>

          <section className="space-y-2.5 rounded-[26px] border border-slate-800 bg-slate-900/80 p-3.5">
            <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.28em] text-slate-500">
              <Command className="size-3.5" />
              Commands
            </div>

            {selectedCommands.length ? (
              <div className="space-y-2">
                {selectedCommands.map((command) => (
                  <button
                    key={command.id}
                    className="w-full rounded-3xl border border-slate-800 bg-slate-950/60 px-3 py-3 text-left text-sm transition hover:border-slate-700 hover:bg-slate-950"
                    onClick={() => handleRunCommand(command)}
                    type="button"
                  >
                    <div className="font-medium text-white">{command.name}</div>
                    {command.description ? (
                      <p className="mt-1 text-slate-400">{command.description}</p>
                    ) : null}
                  </button>
                ))}
              </div>
            ) : (
              <p className="rounded-3xl border border-dashed border-slate-700 bg-slate-950/40 px-3 py-4 text-sm text-slate-500">
                No plugin commands are available for the current selection.
              </p>
            )}
          </section>
        </div>
      )}
    </aside>
  );
}
