import type { BlockDefinition } from "@/blocks/types";
import {
  ButtonComponent,
  ButtonSettings,
  type ButtonProps,
} from "./ButtonComponent";

export const ButtonBlock: BlockDefinition<ButtonProps> = {
  type: "Button",
  name: "Button",
  category: "content",

  component: ButtonComponent,
  settings: ButtonSettings,

  defaultProps: {
    children: "Edit me",
  },

  craft: {
    rules: {
      canDrag: true,
    },
  },
};
