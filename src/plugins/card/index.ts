import type { BuilderPlugin } from "@/builder/core/types";
import { CardBlock } from "@/blocks/layout/card/Card";

export const cardPlugin: BuilderPlugin = {
  id: "plugin.card",
  version: "1.0.0",
  register(api) {
    api.registerBlock(CardBlock);
  },
};
