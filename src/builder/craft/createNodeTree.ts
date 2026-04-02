import type { Node, NodeTree } from "@craftjs/core";
import type { BlockTemplateNode } from "@/blocks/types";
import type { BuilderEditorQuery } from "@/builder/core/types";
import type { RegisteredBlock } from "@/builder/core/normalizeBlock";

function buildNode(query: BuilderEditorQuery, template: BlockTemplateNode): Node {
  return query
    .parseFreshNode({
      data: {
        isCanvas: template.isCanvas,
        props: template.props,
        type: template.type,
      },
    })
    .toNode();
}

function appendTemplateChildren({
  query,
  nodes,
  parentId,
  templates,
}: {
  nodes: NodeTree["nodes"];
  parentId: string;
  query: BuilderEditorQuery;
  templates: BlockTemplateNode[];
}) {
  for (const template of templates) {
    const node = buildNode(query, template);

    node.data.parent = parentId;
    nodes[node.id] = node;
    nodes[parentId].data.nodes.push(node.id);

    if (template.children?.length) {
      appendTemplateChildren({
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
  query,
}: {
  block: RegisteredBlock;
  query: BuilderEditorQuery;
}): NodeTree {
  if (!block.createNodeTree) {
    return query.parseReactElement(block.createElement(block.defaultProps)).toNodeTree();
  }

  const rootTemplate = block.createNodeTree(block.defaultProps);
  const rootNode = buildNode(query, rootTemplate);
  const nodes: NodeTree["nodes"] = {
    [rootNode.id]: rootNode,
  };

  if (rootTemplate.children?.length) {
    appendTemplateChildren({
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
