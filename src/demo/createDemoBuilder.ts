import { createBuilder } from "@/builder/core/createBuilder";
import { buttonPlugin } from "@/plugins/button";
import { cardPlugin } from "@/plugins/card";
import { featureGridPlugin } from "@/plugins/feature-grid";
import { heroPlugin } from "@/plugins/hero";
import { imagePlugin } from "@/plugins/image";
import { navbarPlugin } from "@/plugins/navbar";
import { sectionPlugin } from "@/plugins/section";
import { stackPlugin } from "@/plugins/stack";
import { textPlugin } from "@/plugins/text";

export function createDemoBuilder() {
  return createBuilder({
    plugins: [
      navbarPlugin,
      featureGridPlugin,
      heroPlugin,
      cardPlugin,
      sectionPlugin,
      stackPlugin,
      imagePlugin,
      textPlugin,
      buttonPlugin,
    ],
  });
}
