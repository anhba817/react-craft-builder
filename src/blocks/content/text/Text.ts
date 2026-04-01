import type { BlockDefinition } from "@/blocks/types";
import {
  TextComponent,
  type TextBlockProps,
} from "./TextComponent";

export const TextBlock: BlockDefinition<TextBlockProps> = {
  schema: {
    type: "Text",
    name: "Text",
    category: "content",
    version: 1,
    defaultProps: {
      text: "Edit me",
    },
  },

  component: TextComponent,
  controls: [
    {
      key: "text",
      label: "Text",
      placeholder: "Enter text",
      type: "text",
    },
  ],
  insert: {
    description: "Editable paragraph text",
    keywords: ["text", "paragraph", "copy"],
  },

  craft: {
    rules: {
      canDrag: true,
    },
  },
};
