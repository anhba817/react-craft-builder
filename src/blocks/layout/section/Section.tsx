import { Element } from "@craftjs/core";
import type { BlockDefinition } from "@/blocks/types";
import { SectionComponent, type SectionBlockProps } from "./SectionComponent";

export const SectionBlock: BlockDefinition<SectionBlockProps> = {
  schema: {
    type: "Section",
    name: "Section",
    category: "layout",
    version: 1,
    defaultProps: {
      padding: "lg",
      title: "Section",
      tone: "default",
    },
  },
  component: SectionComponent,
  controls: [
    {
      key: "title",
      label: "Title",
      placeholder: "Section title",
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
        { label: "Medium", value: "md" },
        { label: "Large", value: "lg" },
        { label: "Extra Large", value: "xl" },
      ],
      type: "select",
    },
  ],
  createElement: (props) => <Element is={SectionComponent} canvas {...props} />,
  insert: {
    description: "Framed canvas section with title and tone",
    keywords: ["section", "layout", "container"],
  },
  craft: {
    isCanvas: true,
    rules: {
      canDrag: true,
      canMoveIn: () => true,
    },
  },
};
