import type { BlockDefinition } from "@/blocks/types";
import {
  HeroSectionComponent,
  type HeroSectionBlockProps,
} from "./HeroSectionComponent";
import { createHeroSectionTemplate } from "./heroTemplate";

export const HeroSectionBlock: BlockDefinition<HeroSectionBlockProps> = {
  schema: {
    type: "HeroSection",
    name: "Hero Section",
    category: "layout",
    version: 1,
    defaultProps: {
      align: "center",
      padding: "xl",
      tone: "accent",
    },
  },
  component: HeroSectionComponent,
  controls: [
    {
      key: "align",
      label: "Align",
      options: [
        { label: "Center", value: "center" },
        { label: "Start", value: "start" },
      ],
      type: "select",
    },
    {
      key: "tone",
      label: "Tone",
      options: [
        { label: "Accent", value: "accent" },
        { label: "Default", value: "default" },
        { label: "Muted", value: "muted" },
      ],
      type: "select",
    },
    {
      key: "padding",
      label: "Padding",
      options: [
        { label: "Large", value: "lg" },
        { label: "Extra Large", value: "xl" },
        { label: "2X Large", value: "2xl" },
      ],
      type: "select",
    },
  ],
  createNodeTree: (props) => createHeroSectionTemplate(props),
  insert: {
    description: "Prebuilt hero layout with text and CTA actions",
    keywords: ["hero", "template", "landing"],
  },
  craft: {
    isCanvas: true,
    rules: {
      canDrag: true,
      canMoveIn: () => true,
    },
  },
};
