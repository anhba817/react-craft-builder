import type { HeroSectionBlockProps } from "./HeroSectionComponent";
import { canvasTemplateNode, templateNode } from "@/blocks/templateNodes";

export function createHeroSectionTemplate(props: HeroSectionBlockProps) {
  return canvasTemplateNode("HeroSection", props, [
    canvasTemplateNode(
      "Stack",
      {
        align: "center",
        direction: "vertical",
        gap: "lg",
        padding: "sm",
      },
      [
        templateNode("Text", {
          text: "Build drag-and-drop experiences faster",
        }),
        templateNode("Text", {
          text: "Compose blocks, layout containers, generated controls, and plugin commands without rebuilding the editor shell.",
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
            templateNode("Button", {
              label: "Get Started",
              size: "lg",
              variant: "default",
            }),
            templateNode("Button", {
              label: "Read Docs",
              size: "lg",
              variant: "outline",
            }),
          ],
        ),
      ],
    ),
  ]);
}
