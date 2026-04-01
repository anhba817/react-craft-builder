import { Editor } from "@craftjs/core";
import type { ComponentProps } from "react";
import { useMemo } from "react";
import { createCraftResolver } from "@/builder/craft/createCraftResolver";
import { useBuilder } from "./BuilderContext";

export type BuilderEditorProps = Omit<ComponentProps<typeof Editor>, "resolver">;

export function BuilderEditor({ children, ...props }: BuilderEditorProps) {
  const builder = useBuilder();
  const resolver = useMemo(() => createCraftResolver(builder), [builder]);

  return (
    <Editor resolver={resolver} {...props}>
      {children}
    </Editor>
  );
}
