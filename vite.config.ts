import path from "path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const externalPackages = ["react", "react-dom", "@craftjs/core"];

const libraryEntries = {
  index: path.resolve(__dirname, "src/index.ts"),
  core: path.resolve(__dirname, "src/core.ts"),
  react: path.resolve(__dirname, "src/react.ts"),
  craft: path.resolve(__dirname, "src/craft.ts"),
  plugins: path.resolve(__dirname, "src/plugins.ts"),
  styles: path.resolve(__dirname, "src/styles.ts"),
} as const;

export default defineConfig(({ mode }) => {
  const isLibraryBuild = mode === "library";
  const libraryEntry = process.env.LIB_ENTRY as keyof typeof libraryEntries | undefined;
  const libraryInput = libraryEntry ? libraryEntries[libraryEntry] : libraryEntries.index;
  const emptyOutDir = process.env.LIB_EMPTY_OUT_DIR === "true";

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    server: {
      watch: {
        ignored: [
          "**/.omx/**",
          "**/dist/**",
          "**/node_modules/.tmp/**",
          "**/*.tgz",
        ],
      },
    },
    build: isLibraryBuild
      ? {
          copyPublicDir: false,
          cssCodeSplit: false,
          cssFileName: libraryEntry === "styles" ? "styles" : undefined,
          emptyOutDir,
          lib: {
            entry: libraryInput,
            fileName: () => `${libraryEntry ?? "index"}.js`,
            formats: ["es"],
          },
          outDir: "dist/lib",
          rollupOptions: {
            external: externalPackages,
          },
        }
      : {
          outDir: "dist/demo",
        },
    test: {
      environment: "node",
      include: ["tests/**/*.test.ts"],
    },
  };
});
