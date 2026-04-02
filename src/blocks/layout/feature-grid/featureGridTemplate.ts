import type { FeatureGridBlockProps } from "./FeatureGridComponent";
import { canvasTemplateNode, templateNode } from "@/blocks/templateNodes";

export function createFeatureGridTemplate(props: FeatureGridBlockProps) {
  return canvasTemplateNode("FeatureGrid", props, [
    canvasTemplateNode(
      "Stack",
      {
        align: "start",
        direction: "vertical",
        gap: "lg",
        padding: "sm",
      },
      [
        templateNode("Text", {
          text: "Launch polished product sections quickly",
        }),
        templateNode("Text", {
          text: "Use prebuilt feature cards and editable content to assemble landing-page sections in minutes.",
        }),
        canvasTemplateNode(
          "Stack",
          {
            align: "stretch",
            direction: "horizontal",
            gap: "md",
            padding: "sm",
          },
          [
            canvasTemplateNode(
              "Section",
              {
                padding: "md",
                title: "Compose visually",
                tone: "default",
              },
              [
                canvasTemplateNode(
                  "Stack",
                  {
                    align: "start",
                    direction: "vertical",
                    gap: "sm",
                    padding: "sm",
                  },
                  [
                    templateNode("Text", {
                      text: "Drag blocks into nested layout containers and shape sections without touching editor internals.",
                    }),
                    templateNode("Button", {
                      label: "Explore Blocks",
                      variant: "outline",
                    }),
                  ],
                ),
              ],
            ),
            canvasTemplateNode(
              "Section",
              {
                padding: "md",
                title: "Keep control",
                tone: "muted",
              },
              [
                canvasTemplateNode(
                  "Stack",
                  {
                    align: "start",
                    direction: "vertical",
                    gap: "sm",
                    padding: "sm",
                  },
                  [
                    templateNode("Text", {
                      text: "Combine generated controls, plugin commands, and explicit template trees for repeatable page sections.",
                    }),
                    templateNode("Button", {
                      label: "Review API",
                      variant: "default",
                    }),
                  ],
                ),
              ],
            ),
          ],
        ),
      ],
    ),
  ]);
}
