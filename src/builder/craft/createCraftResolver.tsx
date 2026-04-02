import type {
  Node as CraftNode,
  NodeHelpersType,
  NodeRules,
  Resolver,
  UserComponent,
} from "@craftjs/core";
import type { Builder } from "@/builder/core/types";
import type { RegisteredBlock } from "@/builder/core/normalizeBlock";

type BlockRuleMap = {
  canDrag?: boolean | ((node: CraftNode, helpers: NodeHelpersType) => boolean);
  canDrop?: (...args: unknown[]) => boolean;
  canMoveIn?: (...args: unknown[]) => boolean;
};

function createCraftRules(block: RegisteredBlock): Partial<NodeRules> | undefined {
  const rules = block.craft?.rules as BlockRuleMap | undefined;

  if (!rules) {
    return undefined;
  }

  const craftRules: Partial<NodeRules> = {};

  if (typeof rules.canDrag === "boolean") {
    craftRules.canDrag = () => rules.canDrag as boolean;
  } else if (typeof rules.canDrag === "function") {
    craftRules.canDrag = rules.canDrag;
  }

  if (typeof rules.canDrop === "function") {
    craftRules.canDrop = (target, self, helpers) =>
      rules.canDrop?.(target, self, helpers) ?? false;
  }

  if (typeof rules.canMoveIn === "function") {
    craftRules.canMoveIn = (incoming, self, helpers) =>
      rules.canMoveIn?.(incoming, self, helpers) ?? false;
  }

  return craftRules;
}

function createCraftComponent(block: RegisteredBlock): UserComponent {
  const CraftComponent = block.component as UserComponent;
  const { defaultProps, name, type } = block;

  CraftComponent.displayName = name;
  CraftComponent.craft = {
    displayName: name,
    isCanvas: Boolean(block.craft?.isCanvas),
    name: type,
    props: defaultProps,
    defaultProps,
    related: block.settings ? { settings: block.settings } : {},
    rules: createCraftRules(block),
  };

  return CraftComponent;
}

export function createCraftResolver(builder: Builder): Resolver {
  return builder.getBlocks().reduce<Resolver>((resolver, block) => {
    resolver[block.type] = createCraftComponent(block);
    return resolver;
  }, {});
}
