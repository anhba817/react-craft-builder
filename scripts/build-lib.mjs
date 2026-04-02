import { existsSync, mkdirSync, renameSync, rmSync } from "node:fs";
import { build } from "vite";

const entries = ["index", "core", "react", "craft", "plugins", "styles", "testing"];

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

  if (entry === "testing") {
    mkdirSync("dist/test", { recursive: true });

    if (existsSync("dist/lib/testing.js")) {
      renameSync("dist/lib/testing.js", "dist/test/testing.js");
    }

    rmSync("dist/types/testing.d.ts", { force: true });
  }
}
