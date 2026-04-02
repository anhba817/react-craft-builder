import type { BuilderPlugin } from "@/builder/core/types";
import { SectionBlock } from "@/blocks/layout/section/Section";

export const sectionPlugin: BuilderPlugin = {
  id: "plugin.section",
  version: "1.0.0",
  register(api) {
    api.registerBlock(SectionBlock);
  },
};
