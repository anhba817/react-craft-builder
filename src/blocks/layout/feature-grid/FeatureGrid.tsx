import type { BlockDefinition } from "@/blocks/types";
import {
  FeatureGridComponent,
  type FeatureGridBlockProps,
} from "./FeatureGridComponent";
import { createFeatureGridTemplate } from "./featureGridTemplate";

export const FeatureGridBlock: BlockDefinition<FeatureGridBlockProps> = {
  schema: {
    type: "FeatureGrid",
    name: "Feature Grid",
    category: "layout",
    version: 1,
    defaultProps: {
      padding: "xl",
      tone: "default",
    },
  },
  component: FeatureGridComponent,
  controls: [
    {
      key: "tone",
      label: "Tone",
      options: [
        { label: "Default", value: "default" },
        { label: "Muted", value: "muted" },
        { label: "Accent", value: "accent" },
      ],
      type: "select",
    },
    {
      key: "padding",
      label: "Padding",
      options: [
        { label: "Large", value: "lg" },
        { label: "Extra Large", value: "xl" },
      ],
      type: "select",
    },
  ],
  createNodeTree: (props) => createFeatureGridTemplate(props),
  insert: {
    description: "Prebuilt two-column feature layout with editable cards",
    keywords: ["feature", "grid", "template"],
  },
  craft: {
    isCanvas: true,
    rules: {
      canDrag: true,
      canMoveIn: () => true,
    },
  },
};
