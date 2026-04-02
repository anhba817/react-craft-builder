import type { NodeTree } from "@craftjs/core";
import type { BlockProps } from "@/blocks/types";
import type { BuilderEditorQuery } from "@/builder/core/types";

export type BuilderClipboardTreeNode = {
  custom?: unknown;
  hidden: boolean;
  isCanvas: boolean;
  linkedNodes: Record<string, string>;
  nodes: string[];
  props: BlockProps;
  type: string | React.ElementType;
};

export type BuilderClipboardTree = {
  nodes: Record<string, BuilderClipboardTreeNode>;
  rootNodeId: string;
};

function cloneProps<T>(value: T): T {
  return JSON.parse(JSON.stringify(value ?? {})) as T;
}

export function createClipboardTreeSnapshot(tree: NodeTree): BuilderClipboardTree {
  return {
    nodes: Object.fromEntries(
      Object.entries(tree.nodes).map(([nodeId, node]) => [
        nodeId,
        {
          custom: cloneProps(node.data.custom ?? {}),
          hidden: node.data.hidden,
          isCanvas: node.data.isCanvas,
          linkedNodes: { ...node.data.linkedNodes },
          nodes: [...node.data.nodes],
          props: cloneProps(node.data.props ?? {}),
          type: node.data.type,
        },
      ]),
    ),
    rootNodeId: tree.rootNodeId,
  };
}

function restoreNode({
  nodes,
  parentId,
  query,
  snapshot,
  snapshotNodeId,
}: {
  nodes: NodeTree["nodes"];
  parentId: string | null;
  query: BuilderEditorQuery;
  snapshot: BuilderClipboardTree;
  snapshotNodeId: string;
}): string {
  const snapshotNode = snapshot.nodes[snapshotNodeId];
  const nextNode = query
    .parseFreshNode({
      data: {
        custom: cloneProps(snapshotNode.custom ?? {}) as Record<string, unknown>,
        hidden: snapshotNode.hidden,
        isCanvas: snapshotNode.isCanvas,
        props: cloneProps(snapshotNode.props),
        type: snapshotNode.type,
      },
    })
    .toNode();

  nextNode.data.parent = parentId;
  nextNode.data.nodes = [];
  nextNode.data.linkedNodes = {};
  nodes[nextNode.id] = nextNode;

  for (const childSnapshotId of snapshotNode.nodes) {
    const childId = restoreNode({
      nodes,
      parentId: nextNode.id,
      query,
      snapshot,
      snapshotNodeId: childSnapshotId,
    });

    nextNode.data.nodes.push(childId);
  }

  for (const [slot, linkedSnapshotId] of Object.entries(snapshotNode.linkedNodes)) {
    const linkedId = restoreNode({
      nodes,
      parentId: nextNode.id,
      query,
      snapshot,
      snapshotNodeId: linkedSnapshotId,
    });

    nextNode.data.linkedNodes[slot] = linkedId;
  }

  return nextNode.id;
}

export function restoreClipboardTreeSnapshot(
  query: BuilderEditorQuery,
  snapshot: BuilderClipboardTree,
): NodeTree {
  const nodes: NodeTree["nodes"] = {};
  const rootNodeId = restoreNode({
    nodes,
    parentId: null,
    query,
    snapshot,
    snapshotNodeId: snapshot.rootNodeId,
  });

  return {
    nodes,
    rootNodeId,
  };
}
