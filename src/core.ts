export { createBuilder } from "./builder/core/createBuilder";
export type {
  Builder,
  BuilderCommand,
  BuilderCommandContext,
  BuilderEditorActions,
  BuilderEditorQuery,
  BuilderInsertItem,
  BuilderPlugin,
  BuilderPluginApi,
} from "./builder/core/types";
export type { RegisteredBlock } from "./builder/core/normalizeBlock";

export type {
  AnyBlockDefinition,
  BlockCategory,
  BlockDefinition,
  BlockInspectorControl,
  BlockInspectorControlOption,
  BlockInsertMetadata,
  BlockProps,
  BlockSchema,
  JsonValue,
} from "./blocks/types";

export { TextBlock } from "./blocks/content/text/Text";
export type { TextBlockProps } from "./blocks/content/text/TextComponent";
export { ButtonBlock } from "./blocks/content/button/Button";
export type { ButtonBlockProps } from "./blocks/content/button/ButtonComponent";
