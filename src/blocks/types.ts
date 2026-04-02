import { type ReactElement, type ReactNode } from "react";
import { type Node as CraftNode } from "@craftjs/core";

export type BlockCategory = "layout" | "content" | "media" | "advanced";

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

export type BlockProps = Record<string, JsonValue>;

export type BlockComponentProps<Props extends BlockProps = BlockProps> = Props & {
  children?: ReactNode;
};

export type BlockTemplateNode = {
  children?: BlockTemplateNode[];
  isCanvas?: boolean;
  props?: BlockProps;
  type: string;
};

export type BlockTemplateFactoryContext = {
  createTemplateNode(node: BlockTemplateNode): BlockTemplateNode;
};

export type BlockSchema<Props extends BlockProps = BlockProps> = {
  type: string;
  name: string;
  category: BlockCategory;
  version: number;
  defaultProps: Props;
};

export type BlockInsertMetadata = {
  description?: string;
  keywords?: string[];
};

export type BlockInspectorControlOption = {
  label: string;
  value: string;
};

export type BlockInspectorControl<Props extends BlockProps = BlockProps> =
  | {
      key: Extract<keyof Props, string>;
      label: string;
      placeholder?: string;
      type: "text";
    }
  | {
      key: Extract<keyof Props, string>;
      label: string;
      type: "boolean";
    }
  | {
      key: Extract<keyof Props, string>;
      label: string;
      options: BlockInspectorControlOption[];
      type: "select";
    };

export type BlockDefinition<Props extends BlockProps = BlockProps> = {
  schema: BlockSchema<Props>;

  // Rendering
  component: React.ComponentType<BlockComponentProps<Props>>;
  createElement?: (props: Props) => ReactElement;
  createNodeTree?: (props: Props, context: BlockTemplateFactoryContext) => BlockTemplateNode;

  // Editor behavior
  settings?: React.FC; // inspector UI
  controls?: BlockInspectorControl<Props>[];

  // Craft.js integration
  craft?: {
    isCanvas?: boolean;
    rules?: {
      canDrag?: boolean;
      canDrop?: (target: CraftNode) => boolean;
      canMoveIn?: (incoming: CraftNode[]) => boolean;
    };
  };

  // UI metadata
  preview?: ReactNode; // sidebar preview
  icon?: ReactNode;
  insert?: BlockInsertMetadata;

  // Business logic
  premium?: boolean;

  // Versioning (important later)
  version?: number;
};

export type AnyBlockDefinition = BlockDefinition<BlockProps>;
