import type { BuilderPlugin } from "@/builder/core/types";
import { FeatureGridBlock } from "@/blocks/layout/feature-grid/FeatureGrid";

export const featureGridPlugin: BuilderPlugin = {
  id: "plugin.feature-grid",
  version: "1.0.0",
  register(api) {
    api.registerBlock(FeatureGridBlock);
  },
};
