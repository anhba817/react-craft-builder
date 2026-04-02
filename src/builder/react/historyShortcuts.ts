export type HistoryCommand = "redo" | "undo";

export type HistoryShortcutEvent = {
  ctrlKey: boolean;
  key: string;
  metaKey: boolean;
  shiftKey: boolean;
  target?: EventTarget | null;
};

function isEditableTarget(target: EventTarget | null | undefined) {
  if (!target || typeof target !== "object") {
    return false;
  }

  const candidate = target as {
    isContentEditable?: boolean;
    tagName?: string;
  };

  if (typeof candidate.tagName !== "string") {
    return false;
  }

  const tagName = candidate.tagName.toLowerCase();

  return (
    candidate.isContentEditable === true ||
    tagName === "input" ||
    tagName === "textarea" ||
    tagName === "select"
  );
}

export function getHistoryCommand(event: HistoryShortcutEvent): HistoryCommand | null {
  if (isEditableTarget(event.target)) {
    return null;
  }

  const hasModifier = event.metaKey || event.ctrlKey;

  if (!hasModifier || event.key.toLowerCase() !== "z") {
    return null;
  }

  return event.shiftKey ? "redo" : "undo";
}
