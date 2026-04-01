import type { BuilderPlugin } from "@/builder/core/types";
import { TextBlock } from "@/blocks/content/text/Text";

export const textPlugin: BuilderPlugin = {
  id: "plugin.text",
  version: "1.0.0",
  register(api) {
    api.registerBlock(TextBlock);
    api.registerCommand({
      description: "Append an exclamation mark to the selected text block.",
      execute(context) {
        if (!context.selectedId) {
          return;
        }

        context.actions.setProp(context.selectedId, (props) => {
          const nextText = typeof props.text === "string" ? `${props.text}!` : "!";
          props.text = nextText;
        });
      },
      id: "text.append-exclamation",
      name: "Add Exclamation",
      scope: "selection",
      targetBlockTypes: ["Text"],
    });
  },
};
