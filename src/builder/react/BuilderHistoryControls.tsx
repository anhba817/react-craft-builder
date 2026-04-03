import { useEffect } from "react";
import { useEditor } from "@craftjs/core";
import { Redo2, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getHistoryCommand } from "./historyShortcuts";

export function BuilderHistoryControls() {
  const { actions, canRedo, canUndo } = useEditor((_, query) => ({
    canRedo: query.history.canRedo(),
    canUndo: query.history.canUndo(),
  }));

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const command = getHistoryCommand(event);

      if (command === "undo" && canUndo) {
        event.preventDefault();
        actions.history.undo();
      }

      if (command === "redo" && canRedo) {
        event.preventDefault();
        actions.history.redo();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [actions.history, canRedo, canUndo]);

  return (
    <div className="flex items-center gap-1">
      <Button
        className="rounded-2xl border-0 bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-950"
        disabled={!canUndo}
        onClick={() => actions.history.undo()}
        size="sm"
        title="Undo"
        type="button"
        variant="ghost"
      >
        <Undo2 className="size-4" />
        Undo
      </Button>
      <Button
        className="rounded-2xl border-0 bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-950"
        disabled={!canRedo}
        onClick={() => actions.history.redo()}
        size="sm"
        title="Redo"
        type="button"
        variant="ghost"
      >
        <Redo2 className="size-4" />
        Redo
      </Button>
    </div>
  );
}
