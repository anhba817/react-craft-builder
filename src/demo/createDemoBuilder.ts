import { buttonPlugin, createBuilder, textPlugin } from "@/index";

export function createDemoBuilder() {
  return createBuilder({
    plugins: [textPlugin, buttonPlugin],
  });
}
