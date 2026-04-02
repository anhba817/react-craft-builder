import { useEffect } from "react";
import { useEditor } from "@craftjs/core";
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
    <div className="flex items-center gap-2">
      <Button
        disabled={!canUndo}
        onClick={() => actions.history.undo()}
        size="sm"
        type="button"
        variant="outline"
      >
        Undo
      </Button>
      <Button
        disabled={!canRedo}
        onClick={() => actions.history.redo()}
        size="sm"
        type="button"
        variant="outline"
      >
        Redo
      </Button>
    </div>
  );
}
