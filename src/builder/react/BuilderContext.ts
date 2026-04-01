import { createContext, useContext } from "react";
import type { Builder } from "@/builder/core/types";

export const BuilderContext = createContext<Builder | null>(null);

export function useBuilder() {
  const builder = useContext(BuilderContext);

  if (!builder) {
    throw new Error("useBuilder must be used within a BuilderProvider");
  }

  return builder;
}
