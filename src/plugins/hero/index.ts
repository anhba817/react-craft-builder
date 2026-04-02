import type { BuilderPlugin } from "@/builder/core/types";
import { HeroSectionBlock } from "@/blocks/layout/hero/HeroSection";

export const heroPlugin: BuilderPlugin = {
  id: "plugin.hero",
  version: "1.0.0",
  register(api) {
    api.registerBlock(HeroSectionBlock);
  },
};
