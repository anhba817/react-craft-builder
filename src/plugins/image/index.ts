import type { BuilderPlugin } from "@/builder/core/types";
import { ImageBlock } from "@/blocks/content/image/Image";
import { migrateLegacyImageNodes } from "@/blocks/content/image/imageMigration";

export const imagePlugin: BuilderPlugin = {
  id: "plugin.image",
  version: "1.0.0",
  register(api) {
    api.registerBlock(ImageBlock);
    api.registerMigration({
      fromVersion: 0,
      migrate(nodes) {
        return migrateLegacyImageNodes(nodes);
      },
      toVersion: 1,
    });
  },
};
