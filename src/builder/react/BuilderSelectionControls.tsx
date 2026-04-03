import { useCallback, useEffect } from "react";
import { useEditor } from "@craftjs/core";
import {
  Clipboard,
  ClipboardPaste,
  CopyPlus,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  createClipboardTreeSnapshot,
  restoreClipboardTreeSnapshot,
} from "@/builder/craft/clipboardTree";
import { useBuilderClipboard } from "./BuilderClipboardContext";
import { getDefaultInsertTarget } from "./dnd/dropTarget";
import { getSelectionCommand } from "./selectionShortcuts";

function getSiblingSelection(query: ReturnType<typeof useEditor>["query"], selectedId: string, direction: -1 | 1) {
  const selectedNode = query.node(selectedId).get();
  const parentId = selectedNode.data.parent;

  if (!parentId) return null;

  const siblings = query.node(parentId).childNodes();
  const currentIndex = siblings.indexOf(selectedId);
  return siblings[currentIndex + direction] ?? null;
}

export function BuilderSelectionControls() {
  const { clearCopiedTree, copiedTree, setCopiedTree } = useBuilderClipboard();
  const { actions, query, selectedId } = useEditor((state) => ({
    selectedId: Array.from(state.events.selected).at(-1) ?? null,
  }));

  const canCopy = selectedId !== null;
  const canDelete = selectedId ? query.node(selectedId).isDeletable() : false;
  const canPaste = copiedTree !== null;

  const handleCopy = useCallback(() => {
    if (!selectedId) return;
    setCopiedTree(createClipboardTreeSnapshot(query.node(selectedId).toNodeTree()));
  }, [query, selectedId, setCopiedTree]);

  const handlePaste = useCallback(() => {
    if (!copiedTree) return;
    const target = getDefaultInsertTarget(query, selectedId);
    const restoredTree = restoreClipboardTreeSnapshot(query, copiedTree);
    actions.addNodeTree(restoredTree, target.parentId, target.index);
    actions.selectNode(restoredTree.rootNodeId);
  }, [actions, copiedTree, query, selectedId]);

  const handleDuplicate = useCallback(() => {
    if (!selectedId) return;
    const duplicatedTree = restoreClipboardTreeSnapshot(
      query,
      createClipboardTreeSnapshot(query.node(selectedId).toNodeTree()),
    );
    const target = getDefaultInsertTarget(query, selectedId);
    actions.addNodeTree(duplicatedTree, target.parentId, target.index);
    actions.selectNode(duplicatedTree.rootNodeId);
  }, [actions, query, selectedId]);

  const handleDelete = useCallback(() => {
    if (!selectedId || !canDelete) return;
    actions.delete(selectedId);
  }, [actions, canDelete, selectedId]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const command = getSelectionCommand(event);
      if (!command) return;

      if (command === "copy" && canCopy) {
        event.preventDefault();
        handleCopy();
      }
      if (command === "paste" && canPaste) {
        event.preventDefault();
        handlePaste();
      }
      if (command === "duplicate" && canCopy) {
        event.preventDefault();
        handleDuplicate();
      }
      if (command === "delete" && canDelete) {
        event.preventDefault();
        handleDelete();
      }
      if (command === "clearSelection") {
        event.preventDefault();
        actions.selectNode();
      }
      if (selectedId && command === "selectPreviousSibling") {
        const nextId = getSiblingSelection(query, selectedId, -1);
        if (nextId) {
          event.preventDefault();
          actions.selectNode(nextId);
        }
      }
      if (selectedId && command === "selectNextSibling") {
        const nextId = getSiblingSelection(query, selectedId, 1);
        if (nextId) {
          event.preventDefault();
          actions.selectNode(nextId);
        }
      }
      if (selectedId && command === "selectParent") {
        const parentId = query.node(selectedId).get().data.parent;
        if (parentId) {
          event.preventDefault();
          actions.selectNode(parentId);
        }
      }
      if (selectedId && command === "selectFirstChild") {
        const childId = query.node(selectedId).childNodes()[0];
        if (childId) {
          event.preventDefault();
          actions.selectNode(childId);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [actions, canCopy, canDelete, canPaste, copiedTree, handleCopy, handleDelete, handleDuplicate, handlePaste, query, selectedId]);

  return (
    <div className="flex items-center gap-1">
      <Button className="rounded-2xl border-0 bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-950" disabled={!canCopy} onClick={handleCopy} size="sm" title="Copy" type="button" variant="ghost">
        <Clipboard className="size-4" />
        Copy
      </Button>
      <Button className="rounded-2xl border-0 bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-950" disabled={!canPaste} onClick={handlePaste} size="sm" title="Paste" type="button" variant="ghost">
        <ClipboardPaste className="size-4" />
        Paste
      </Button>
      <Button className="rounded-2xl border-0 bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-950" disabled={!canCopy} onClick={handleDuplicate} size="sm" title="Duplicate" type="button" variant="ghost">
        <CopyPlus className="size-4" />
        Duplicate
      </Button>
      <Button className="rounded-2xl border-0 bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-950" disabled={!canDelete} onClick={handleDelete} size="sm" title="Delete" type="button" variant="ghost">
        <Trash2 className="size-4" />
        Delete
      </Button>
      <Button className="rounded-2xl border-0 bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-950" disabled={copiedTree === null} onClick={clearCopiedTree} size="sm" title="Clear clipboard" type="button" variant="ghost">
        <X className="size-4" />
        Clear
      </Button>
    </div>
  );
}
