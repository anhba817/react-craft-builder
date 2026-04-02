import { createContext, useContext } from "react";
import type { BuilderClipboardTree } from "@/builder/craft/clipboardTree";

export type BuilderClipboardValue = {
  clearCopiedTree(): void;
  copiedTree: BuilderClipboardTree | null;
  setCopiedTree(tree: BuilderClipboardTree): void;
};

export const BuilderClipboardContext = createContext<BuilderClipboardValue | null>(null);

export function useBuilderClipboard() {
  const clipboard = useContext(BuilderClipboardContext);

  if (!clipboard) {
    throw new Error("useBuilderClipboard must be used within a BuilderClipboardProvider");
  }

  return clipboard;
}
