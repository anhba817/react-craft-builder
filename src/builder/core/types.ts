import type { Node, NodeTree } from "@craftjs/core";
import type { ReactElement } from "react";
import type {
  BlockDefinition,
  BlockProps,
} from "@/blocks/types";
import type { StoredDocumentMigration } from "./persistence";
import type { RegisteredBlock } from "./normalizeBlock";

export type BuilderPlugin = {
  id: string;
  version: string;
  register(api: BuilderPluginApi): void;
};

export type BuilderPluginApi = {
  registerBlock<Props extends BlockProps>(block: BlockDefinition<Props>): void;
  registerCommand(command: BuilderCommand): void;
  registerMigration(migration: StoredDocumentMigration): void;
};

export type Builder = {
  getBlock(type: string): RegisteredBlock | undefined;
  getBlocks(): RegisteredBlock[];
  getInsertableBlocks(): BuilderInsertItem[];
  getCommand(id: string): BuilderCommand | undefined;
  getCommands(): BuilderCommand[];
  getMigrations(): StoredDocumentMigration[];
};

export type BuilderInsertItem = Pick<
  RegisteredBlock,
  | "type"
  | "name"
  | "category"
  | "defaultProps"
  | "preview"
  | "icon"
  | "premium"
  | "insert"
>;

export type BuilderEditorActions = {
  addNodeTree(tree: NodeTree, parentId?: string, index?: number): void;
  clearEvents(): void;
  selectNode(nodeIdSelector?: string | string[]): void;
  setProp(selector: string | string[], cb: (props: BlockProps) => void): void;
};

export type BuilderEditorQuery = {
  getState(): {
    nodes: Record<string, Node>;
  };
  node(id: string): {
    childNodes(): string[];
    get(): Node;
    isCanvas(): boolean;
  };
  parseReactElement(reactElement: ReactElement): {
    toNodeTree(normalize?: (node: Node, jsx: ReactElement) => void): NodeTree;
  };
  parseFreshNode(freshNode: {
    id?: string;
    data: {
      custom?: Record<string, unknown>;
      hidden?: boolean;
      isCanvas?: boolean;
      props?: BlockProps;
      type: string | React.ElementType;
    };
  }): {
    toNode(normalize?: (node: Node) => void): Node;
  };
};

export type BuilderCommandContext = {
  actions: BuilderEditorActions;
  builder: Builder;
  query: BuilderEditorQuery;
  selectedBlock: RegisteredBlock | null;
  selectedId: string | null;
};

export type BuilderCommand = {
  description?: string;
  execute(context: BuilderCommandContext): void;
  id: string;
  name: string;
  scope?: "global" | "selection";
  targetBlockTypes?: string[];
};
