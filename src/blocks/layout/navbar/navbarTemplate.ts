import type { NavbarBlockProps } from "./NavbarComponent";
import { canvasTemplateNode, templateNode } from "@/blocks/templateNodes";

export function createNavbarTemplate(props: NavbarBlockProps) {
  return canvasTemplateNode("Navbar", props, [
    canvasTemplateNode(
      "Stack",
      {
        align: "center",
        direction: "horizontal",
        gap: "md",
        padding: "sm",
      },
      [
        templateNode("Text", {
          text: "CraftBuilder",
        }),
        canvasTemplateNode(
          "Stack",
          {
            align: "center",
            direction: "horizontal",
            gap: "sm",
            padding: "sm",
          },
          [
            templateNode("Text", { text: "Features" }),
            templateNode("Text", { text: "Pricing" }),
            templateNode("Text", { text: "Docs" }),
          ],
        ),
        templateNode("Button", {
          label: "Get Started",
          variant: "default",
        }),
      ],
    ),
  ]);
}
