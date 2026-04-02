import { BuilderRegistry } from "./registry";
import type {
  Builder,
  BuilderCommand,
  BuilderInsertItem,
  BuilderPlugin,
  BuilderPluginApi,
} from "./types";

export type CreateBuilderOptions = {
  plugins?: BuilderPlugin[];
};

export function createBuilder({ plugins = [] }: CreateBuilderOptions = {}): Builder {
  const registry = new BuilderRegistry();
  const registeredPlugins = new Set<string>();

  const api: BuilderPluginApi = {
    registerBlock: (block) => {
      registry.registerBlock(block);
    },
    registerCommand: (command) => {
      registry.registerCommand(command);
    },
    registerMigration: (migration) => {
      registry.registerMigration(migration);
    },
  };

  plugins.forEach((plugin) => {
    if (registeredPlugins.has(plugin.id)) {
      throw new Error(`Plugin ${plugin.id} already registered`);
    }

    registeredPlugins.add(plugin.id);
    plugin.register(api);
  });

  const getInsertableBlocks = (): BuilderInsertItem[] =>
    registry.getBlocks().map((block) => ({
      type: block.type,
      name: block.name,
      category: block.category,
      defaultProps: block.defaultProps,
      preview: block.preview,
      icon: block.icon,
      premium: block.premium,
      insert: block.insert,
    }));

  const getCommands = (): BuilderCommand[] => registry.getCommands();

  return {
    getBlock: (type) => registry.getBlock(type),
    getBlocks: () => registry.getBlocks(),
    getCommand: (id) => registry.getCommand(id),
    getCommands,
    getInsertableBlocks,
    getMigrations: () => registry.getMigrations(),
  };
}
