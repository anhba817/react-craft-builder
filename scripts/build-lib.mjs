import { existsSync, renameSync, rmSync } from "node:fs";
import { build } from "vite";

const entries = ["index", "core", "react", "craft", "plugins", "styles"];

for (const [index, entry] of entries.entries()) {
  process.env.LIB_ENTRY = entry;
  process.env.LIB_EMPTY_OUT_DIR = index === 0 ? "true" : "false";

  await build({
    configFile: "./vite.config.ts",
    mode: "library",
  });

  if (entry === "styles") {
    if (existsSync("dist/lib/react-craft-builder.css")) {
      renameSync("dist/lib/react-craft-builder.css", "dist/lib/styles.css");
    }

    rmSync("dist/lib/styles.js", { force: true });
  }
}
