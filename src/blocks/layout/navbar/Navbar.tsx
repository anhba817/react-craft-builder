import type { BlockDefinition } from "@/blocks/types";
import { NavbarComponent, type NavbarBlockProps } from "./NavbarComponent";
import { createNavbarTemplate } from "./navbarTemplate";

export const NavbarBlock: BlockDefinition<NavbarBlockProps> = {
  schema: {
    type: "Navbar",
    name: "Navbar",
    category: "layout",
    version: 1,
    defaultProps: {
      padding: "md",
      tone: "default",
    },
  },
  component: NavbarComponent,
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
        { label: "Medium", value: "md" },
        { label: "Large", value: "lg" },
      ],
      type: "select",
    },
  ],
  createNodeTree: (props) => createNavbarTemplate(props),
  insert: {
    description: "Prebuilt top navigation bar with brand and CTA",
    keywords: ["navbar", "nav", "header"],
  },
  craft: {
    isCanvas: true,
    rules: {
      canDrag: true,
      canMoveIn: () => true,
    },
  },
};
