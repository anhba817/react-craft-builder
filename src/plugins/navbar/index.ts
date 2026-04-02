import type { BuilderPlugin } from "@/builder/core/types";
import { NavbarBlock } from "@/blocks/layout/navbar/Navbar";

export const navbarPlugin: BuilderPlugin = {
  id: "plugin.navbar",
  version: "1.0.0",
  register(api) {
    api.registerBlock(NavbarBlock);
  },
};
