import { createElement as createReactElement, type ComponentType, type ReactElement, type ReactNode } from "react";
import type {
  AnyBlockDefinition,
  BlockCategory,
  BlockDefinition,
  BlockProps,
} from "@/blocks/types";

export type RegisteredBlock = {
  type: string;
  name: string;
  category: BlockCategory;
  version: number;
  defaultProps: BlockProps;
  component: ComponentType<BlockProps>;
  createElement: (props?: BlockProps) => ReactElement;
  settings?: AnyBlockDefinition["settings"];
  controls?: AnyBlockDefinition["controls"];
  craft?: AnyBlockDefinition["craft"];
  preview?: ReactNode;
  icon?: ReactNode;
  premium?: boolean;
  insert?: AnyBlockDefinition["insert"];
};

export function normalizeBlockDefinition<Props extends BlockProps>(
  block: BlockDefinition<Props>,
): RegisteredBlock {
  return {
    type: block.schema.type,
    name: block.schema.name,
    category: block.schema.category,
    version: block.schema.version,
    defaultProps: block.schema.defaultProps,
    component: block.component as unknown as ComponentType<BlockProps>,
    createElement: (props = block.schema.defaultProps) => {
      if (block.createElement) {
        return block.createElement(props as Props);
      }

      return createReactElement(block.component, props as Props);
    },
    settings: block.settings,
    controls: block.controls,
    craft: block.craft,
    preview: block.preview,
    icon: block.icon,
    premium: block.premium,
    insert: block.insert,
  };
}
