import { useMemo, useState } from "react";
import type { PropsWithChildren } from "react";
import type { BuilderClipboardTree } from "@/builder/craft/clipboardTree";
import { BuilderClipboardContext } from "./BuilderClipboardContext";

export function BuilderClipboardProvider({ children }: PropsWithChildren) {
  const [copiedTree, setCopiedTreeState] = useState<BuilderClipboardTree | null>(null);

  const value = useMemo(
    () => ({
      clearCopiedTree() {
        setCopiedTreeState(null);
      },
      copiedTree,
      setCopiedTree(tree: BuilderClipboardTree) {
        setCopiedTreeState(tree);
      },
    }),
    [copiedTree],
  );

  return (
    <BuilderClipboardContext.Provider value={value}>
      {children}
    </BuilderClipboardContext.Provider>
  );
}
