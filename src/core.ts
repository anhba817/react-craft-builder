export { createBuilder } from "./builder/core/createBuilder";
export {
  createFetchDocumentRepository,
  createLocalDocumentRepository,
} from "./builder/core/documentRepository";
export type {
  DocumentRepository,
  StorageLike,
} from "./builder/core/documentRepository";
export {
  BUILDER_DOCUMENT_KIND,
  BUILDER_DOCUMENT_VERSION,
  DEFAULT_DOCUMENT_TITLE,
  createStoredDocumentMetadata,
  createStoredDocumentFileName,
  parseSerializedDocument,
  parseStoredDocument,
  serializeDocument,
  serializeStoredDocument,
} from "./builder/core/persistence";
export type {
  ParseStoredDocumentOptions,
  StoredDocumentEnvelope,
  StoredDocumentMetadata,
  StoredDocumentMigration,
} from "./builder/core/persistence";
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
  BlockTemplateFactoryContext,
  BlockTemplateNode,
  BlockSchema,
  JsonValue,
} from "./blocks/types";
export { canvasTemplateNode, templateNode } from "./blocks/templateNodes";

export { TextBlock } from "./blocks/content/text/Text";
export type { TextBlockProps } from "./blocks/content/text/TextComponent";
export { ButtonBlock } from "./blocks/content/button/Button";
export type { ButtonBlockProps } from "./blocks/content/button/ButtonComponent";
export { ImageBlock } from "./blocks/content/image/Image";
export type { ImageBlockProps } from "./blocks/content/image/ImageComponent";
export { CardBlock } from "./blocks/layout/card/Card";
export type { CardBlockProps } from "./blocks/layout/card/CardComponent";
export { StackBlock } from "./blocks/layout/stack/Stack";
export type { StackBlockProps } from "./blocks/layout/stack/StackComponent";
export { SectionBlock } from "./blocks/layout/section/Section";
export type { SectionBlockProps } from "./blocks/layout/section/SectionComponent";
export { NavbarBlock } from "./blocks/layout/navbar/Navbar";
export type { NavbarBlockProps } from "./blocks/layout/navbar/NavbarComponent";
export { HeroSectionBlock } from "./blocks/layout/hero/HeroSection";
export type { HeroSectionBlockProps } from "./blocks/layout/hero/HeroSectionComponent";
export { FeatureGridBlock } from "./blocks/layout/feature-grid/FeatureGrid";
export type { FeatureGridBlockProps } from "./blocks/layout/feature-grid/FeatureGridComponent";
