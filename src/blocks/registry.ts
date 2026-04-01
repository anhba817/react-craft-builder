import { ButtonBlock } from "./content/button/Button";
import { TextBlock } from "./content/text/Text";
import type { BlockDefinition } from "./types";

class BlockRegistry {
  private blocks = new Map<string, BlockDefinition>();

  register(block: BlockDefinition) {
    if (this.blocks.has(block.type)) {
      throw new Error(`Block ${block.type} already registered`);
    }
    this.blocks.set(block.type, block);
  }

  get(type: string) {
    return this.blocks.get(type);
  }

  getAll() {
    return Array.from(this.blocks.values());
  }

  getByCategory(category: string) {
    return this.getAll().filter((b) => b.category === category);
  }
}

export const blockRegistry = new BlockRegistry();

blockRegistry.register(TextBlock);
blockRegistry.register(ButtonBlock);

export function createResolver() {
  const resolver: Record<string, React.FC> = {};

  blockRegistry.getAll().forEach(block => {
    resolver[block.type] = block.component;
  });

  return resolver;
}