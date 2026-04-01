import type { BlockDefinition } from "@/blocks/types";
import {
  ButtonComponent,
  type ButtonBlockProps,
} from "./ButtonComponent";

export const ButtonBlock: BlockDefinition<ButtonBlockProps> = {
  schema: {
    type: "Button",
    name: "Button",
    category: "content",
    version: 1,
    defaultProps: {
      label: "Edit me",
      variant: "default",
      size: "default",
      type: "button",
      disabled: false,
      isLoading: false,
    },
  },

  component: ButtonComponent,
  controls: [
    {
      key: "label",
      label: "Label",
      placeholder: "Button label",
      type: "text",
    },
    {
      key: "variant",
      label: "Variant",
      options: [
        { label: "Default", value: "default" },
        { label: "Outline", value: "outline" },
        { label: "Secondary", value: "secondary" },
        { label: "Ghost", value: "ghost" },
        { label: "Destructive", value: "destructive" },
        { label: "Link", value: "link" },
      ],
      type: "select",
    },
    {
      key: "size",
      label: "Size",
      options: [
        { label: "Default", value: "default" },
        { label: "Extra Small", value: "xs" },
        { label: "Small", value: "sm" },
        { label: "Large", value: "lg" },
        { label: "Icon", value: "icon" },
        { label: "Icon XS", value: "icon-xs" },
        { label: "Icon SM", value: "icon-sm" },
        { label: "Icon LG", value: "icon-lg" },
      ],
      type: "select",
    },
    {
      key: "type",
      label: "HTML Type",
      options: [
        { label: "Button", value: "button" },
        { label: "Submit", value: "submit" },
        { label: "Reset", value: "reset" },
      ],
      type: "select",
    },
    {
      key: "disabled",
      label: "Disabled",
      type: "boolean",
    },
    {
      key: "isLoading",
      label: "Loading",
      type: "boolean",
    },
  ],
  insert: {
    description: "Clickable call-to-action button",
    keywords: ["button", "cta", "action"],
  },

  craft: {
    rules: {
      canDrag: true,
    },
  },
};
