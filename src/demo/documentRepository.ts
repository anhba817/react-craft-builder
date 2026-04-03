export type DemoRepositoryMode = "fetch" | "local";

export function resolveDemoRepositoryMode(value?: string): DemoRepositoryMode {
  return value === "fetch" ? "fetch" : "local";
}
