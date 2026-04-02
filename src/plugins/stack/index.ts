import type { BuilderPlugin } from "@/builder/core/types";
import { StackBlock } from "@/blocks/layout/stack/Stack";

export const stackPlugin: BuilderPlugin = {
  id: "plugin.stack",
  version: "1.0.0",
  register(api) {
    api.registerBlock(StackBlock);
  },
};
