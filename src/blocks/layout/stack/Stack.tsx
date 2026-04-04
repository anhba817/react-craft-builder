import { Element } from "@craftjs/core";
import type { BlockDefinition } from "@/blocks/types";
import { StackComponent, type StackBlockProps } from "./StackComponent";

export const StackBlock: BlockDefinition<StackBlockProps> = {
  schema: {
    type: "Stack",
    name: "Stack",
    category: "layout",
    version: 1,
    defaultProps: {
      align: "stretch",
      direction: "vertical",
      gap: "md",
      justify: "start",
      padding: "md",
    },
  },
  component: StackComponent,
  controls: [
    {
      key: "direction",
      label: "Direction",
      options: [
        { label: "Vertical", value: "vertical" },
        { label: "Horizontal", value: "horizontal" },
      ],
      type: "select",
    },
    {
      key: "gap",
      label: "Gap",
      options: [
        { label: "Small", value: "sm" },
        { label: "Medium", value: "md" },
        { label: "Large", value: "lg" },
      ],
      type: "select",
    },
    {
      key: "padding",
      label: "Padding",
      options: [
        { label: "Small", value: "sm" },
        { label: "Medium", value: "md" },
        { label: "Large", value: "lg" },
      ],
      type: "select",
    },
    {
      key: "align",
      label: "Align",
      options: [
        { label: "Start", value: "start" },
        { label: "Center", value: "center" },
        { label: "End", value: "end" },
        { label: "Stretch", value: "stretch" },
      ],
      type: "select",
    },
    {
      key: "justify",
      label: "Justify",
      options: [
        { label: "Start", value: "start" },
        { label: "Center", value: "center" },
        { label: "End", value: "end" },
        { label: "Between", value: "between" },
        { label: "Around", value: "around" },
        { label: "Evenly", value: "evenly" },
      ],
      type: "select",
    },
  ],
  createElement: (props) => <Element is={StackComponent} canvas {...props} />,
  insert: {
    description: "Flexible canvas container for stacking child blocks",
    keywords: ["layout", "stack", "container"],
  },
  craft: {
    isCanvas: true,
    rules: {
      canDrag: true,
      canMoveIn: () => true,
    },
  },
};
