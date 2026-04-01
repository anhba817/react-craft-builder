import type { BlockDefinition, BlockProps } from "@/blocks/types";
import {
  normalizeBlockDefinition,
  type RegisteredBlock,
} from "./normalizeBlock";
import type { BuilderCommand } from "./types";

export class BuilderRegistry {
  private blocks = new Map<string, RegisteredBlock>();
  private commands = new Map<string, BuilderCommand>();

  registerBlock<Props extends BlockProps>(block: BlockDefinition<Props>) {
    const normalizedBlock = normalizeBlockDefinition(block);
    const blockType = normalizedBlock.type;

    if (this.blocks.has(blockType)) {
      throw new Error(`Block ${blockType} already registered`);
    }

    this.blocks.set(blockType, normalizedBlock);
  }

  registerCommand(command: BuilderCommand) {
    if (this.commands.has(command.id)) {
      throw new Error(`Command ${command.id} already registered`);
    }

    this.commands.set(command.id, command);
  }

  getBlock(type: string) {
    return this.blocks.get(type);
  }

  getBlocks() {
    return Array.from(this.blocks.values());
  }

  getCommand(id: string) {
    return this.commands.get(id);
  }

  getCommands() {
    return Array.from(this.commands.values());
  }
}
