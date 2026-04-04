import type { Node, NodeTree } from "@craftjs/core";
import type { BlockTemplateNode } from "@/blocks/types";
import type { Builder } from "@/builder/core/types";
import type { BuilderEditorQuery } from "@/builder/core/types";
import type { RegisteredBlock } from "@/builder/core/normalizeBlock";

function buildNode(
  builder: Builder,
  query: BuilderEditorQuery,
  template: BlockTemplateNode,
): Node {
  const resolvedType = builder.getBlock(template.type)?.component ?? template.type;

  return query
    .parseFreshNode({
      data: {
        isCanvas: template.isCanvas,
        props: template.props,
        type: resolvedType,
      },
    })
    .toNode();
}

function appendTemplateChildren({
  builder,
  query,
  nodes,
  parentId,
  templates,
}: {
  builder: Builder;
  nodes: NodeTree["nodes"];
  parentId: string;
  query: BuilderEditorQuery;
  templates: BlockTemplateNode[];
}) {
  for (const template of templates) {
    const node = buildNode(builder, query, template);

    node.data.parent = parentId;
    nodes[node.id] = node;
    nodes[parentId].data.nodes.push(node.id);

    if (template.children?.length) {
      appendTemplateChildren({
        builder,
        query,
        nodes,
        parentId: node.id,
        templates: template.children,
      });
    }
  }
}

export function createBlockNodeTree({
  block,
  builder,
  query,
}: {
  block: RegisteredBlock;
  builder: Builder;
  query: BuilderEditorQuery;
}): NodeTree {
  if (!block.createNodeTree) {
    return query.parseReactElement(block.createElement(block.defaultProps)).toNodeTree();
  }

  const rootTemplate = block.createNodeTree(block.defaultProps);
  const rootNode = buildNode(builder, query, rootTemplate);
  const nodes: NodeTree["nodes"] = {
    [rootNode.id]: rootNode,
  };

  if (rootTemplate.children?.length) {
    appendTemplateChildren({
      builder,
      query,
      nodes,
      parentId: rootNode.id,
      templates: rootTemplate.children,
    });
  }

  return {
    rootNodeId: rootNode.id,
    nodes,
  };
}
