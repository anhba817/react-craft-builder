import type { BlockDefinition } from "@/blocks/types";
import { TextComponent, TextSettings, type TextProps } from "./TextComponent";

export const TextBlock: BlockDefinition<TextProps> = {
  type: "Text",
  name: "Text",
  category: "content",

  component: TextComponent,
  settings: TextSettings,

  defaultProps: {
    text: "Edit me",
  },

  craft: {
    rules: {
      canDrag: true,
    },
  },
};
