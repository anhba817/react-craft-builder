import { Element } from "@craftjs/core";
import type { BlockDefinition } from "@/blocks/types";
import { CardComponent, type CardBlockProps } from "./CardComponent";

export const CardBlock: BlockDefinition<CardBlockProps> = {
  schema: {
    type: "Card",
    name: "Card",
    category: "layout",
    version: 1,
    defaultProps: {
      padding: "md",
      title: "Card",
      tone: "default",
    },
  },
  component: CardComponent,
  controls: [
    {
      key: "title",
      label: "Title",
      placeholder: "Card title",
      type: "text",
    },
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
        { label: "Small", value: "sm" },
        { label: "Medium", value: "md" },
        { label: "Large", value: "lg" },
      ],
      type: "select",
    },
  ],
  createElement: (props) => <Element is={CardComponent} canvas {...props} />,
  insert: {
    description: "Reusable card container for nested content",
    keywords: ["card", "container", "panel"],
  },
  craft: {
    isCanvas: true,
    rules: {
      canDrag: true,
      canMoveIn: () => true,
    },
  },
};
