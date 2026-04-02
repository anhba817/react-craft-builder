import type { PropsWithChildren } from "react";
import type { Builder } from "@/builder/core/types";
import { BuilderClipboardProvider } from "./BuilderClipboardProvider";
import { BuilderContext } from "./BuilderContext";

export type BuilderProviderProps = PropsWithChildren<{
  builder: Builder;
}>;

export function BuilderProvider({
  builder,
  children,
}: BuilderProviderProps) {
  return (
    <BuilderContext.Provider value={builder}>
      <BuilderClipboardProvider>{children}</BuilderClipboardProvider>
    </BuilderContext.Provider>
  );
}
