import type { BuilderPlugin } from "@/builder/core/types";
import { ButtonBlock } from "@/blocks/content/button/Button";
import { migrateLegacyButtonNodes } from "@/blocks/content/button/buttonMigration";

export const buttonPlugin: BuilderPlugin = {
  id: "plugin.button",
  version: "1.0.0",
  register(api) {
    api.registerBlock(ButtonBlock);
    api.registerMigration({
      fromVersion: 0,
      migrate(nodes) {
        return migrateLegacyButtonNodes(nodes);
      },
      toVersion: 1,
    });
    api.registerCommand({
      description: "Toggle the loading state of the selected button block.",
      execute(context) {
        if (!context.selectedId) {
          return;
        }

        context.actions.setProp(context.selectedId, (props) => {
          props.isLoading = !(props.isLoading === true);
        });
      },
      id: "button.toggle-loading",
      name: "Toggle Loading",
      scope: "selection",
      targetBlockTypes: ["Button"],
    });
  },
};
