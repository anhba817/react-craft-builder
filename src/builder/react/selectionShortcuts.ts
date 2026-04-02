export type SelectionCommand =
  | "clearSelection"
  | "copy"
  | "delete"
  | "duplicate"
  | "paste"
  | "selectFirstChild"
  | "selectNextSibling"
  | "selectParent"
  | "selectPreviousSibling";

export type SelectionShortcutEvent = {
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

export function getSelectionCommand(event: SelectionShortcutEvent): SelectionCommand | null {
  if (isEditableTarget(event.target)) {
    return null;
  }

  const key = event.key;
  const lowerKey = key.toLowerCase();
  const hasModifier = event.metaKey || event.ctrlKey;

  if (hasModifier && !event.shiftKey && lowerKey === "c") return "copy";
  if (hasModifier && !event.shiftKey && lowerKey === "v") return "paste";
  if (hasModifier && !event.shiftKey && lowerKey === "d") return "duplicate";
  if (!hasModifier && !event.shiftKey && (key === "Backspace" || key === "Delete")) return "delete";
  if (!hasModifier && !event.shiftKey && key === "Escape") return "clearSelection";
  if (!hasModifier && !event.shiftKey && key === "ArrowUp") return "selectPreviousSibling";
  if (!hasModifier && !event.shiftKey && key === "ArrowDown") return "selectNextSibling";
  if (!hasModifier && !event.shiftKey && key === "ArrowLeft") return "selectParent";
  if (!hasModifier && !event.shiftKey && key === "ArrowRight") return "selectFirstChild";

  return null;
}
