import { type ReactNode } from "react";
import { type Node as CraftNode } from "@craftjs/core";

export type BlockCategory = "layout" | "content" | "media" | "advanced";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type BlockDefinition<Props = any> = {
  // Identity
  type: string; // unique key (e.g. "Text", "Button")
  name: string; // display name
  category: BlockCategory;

  // Rendering
  component: React.FC<Props>;

  // Editor behavior
  settings?: React.FC; // inspector UI
  defaultProps: Props;

  // Craft.js integration
  craft?: {
    rules?: {
      canDrag?: boolean;
      canDrop?: (target: CraftNode) => boolean;
      canMoveIn?: (incoming: CraftNode[]) => boolean;
    };
  };

  // UI metadata
  preview?: ReactNode; // sidebar preview
  icon?: ReactNode;

  // Business logic
  premium?: boolean;

  // Versioning (important later)
  version?: number;
};
