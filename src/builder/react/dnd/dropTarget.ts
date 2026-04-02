import { ROOT_NODE } from "@craftjs/core";
import type { BuilderEditorQuery } from "@/builder/core/types";

type IndicatorRect = {
  height: number;
  left: number;
  top: number;
  width: number;
};

export type BuilderInsertTarget = {
  index?: number;
  parentId: string;
};

export type BuilderDropIndicator = {
  canvasRect: IndicatorRect;
  lineRect: IndicatorRect;
};

export type ResolvedPaletteDropTarget = BuilderInsertTarget & {
  indicator: BuilderDropIndicator | null;
};

function getNodeDepth(nodeId: string, nodes: ReturnType<BuilderEditorQuery["getState"]>["nodes"]) {
  let depth = 0;
  let currentId = nodes[nodeId]?.data.parent ?? null;

  while (currentId) {
    depth += 1;
    currentId = nodes[currentId]?.data.parent ?? null;
  }

  return depth;
}

function getCanvasIndicator(
  query: BuilderEditorQuery,
  parentId: string,
  index: number,
  containerRect: DOMRect,
) {
  const nodes = query.getState().nodes;
  const canvasNode = nodes[parentId];
  const canvasDom = canvasNode?.dom;

  if (!canvasDom) {
    return null;
  }

  const canvasRect = canvasDom.getBoundingClientRect();
  const childIds = query.node(parentId).childNodes();
  const childNode = index < childIds.length ? nodes[childIds[index]] : null;
  const previousChildNode = index > 0 ? nodes[childIds[index - 1]] : null;
  const childRect = childNode?.dom?.getBoundingClientRect();
  const previousRect = previousChildNode?.dom?.getBoundingClientRect();

  const lineTop = childRect
    ? childRect.top
    : previousRect
      ? previousRect.bottom
      : canvasRect.top + Math.min(24, canvasRect.height / 2);

  const lineLeft = childRect?.left ?? previousRect?.left ?? canvasRect.left + 16;
  const lineWidth = childRect?.width ?? previousRect?.width ?? Math.max(canvasRect.width - 32, 0);

  return {
    canvasRect: {
      height: canvasRect.height,
      left: canvasRect.left - containerRect.left,
      top: canvasRect.top - containerRect.top,
      width: canvasRect.width,
    },
    lineRect: {
      height: 2,
      left: lineLeft - containerRect.left,
      top: lineTop - containerRect.top,
      width: lineWidth,
    },
  };
}

function getDeepestCanvasId(
  query: BuilderEditorQuery,
  targetElement: HTMLElement,
): string | null {
  const nodes = query.getState().nodes;

  return Object.values(nodes)
    .filter((node) => node.data.isCanvas && node.dom && node.dom.contains(targetElement))
    .sort((left, right) => getNodeDepth(right.id, nodes) - getNodeDepth(left.id, nodes))[0]?.id ?? null;
}

function getCanvasInsertTarget(
  query: BuilderEditorQuery,
  parentId: string,
  clientY: number,
): BuilderInsertTarget {
  const nodes = query.getState().nodes;
  const childIds = query.node(parentId).childNodes();

  for (const [index, childId] of childIds.entries()) {
    const childRect = nodes[childId]?.dom?.getBoundingClientRect();

    if (!childRect) {
      continue;
    }

    if (clientY < childRect.top + childRect.height / 2) {
      return {
        parentId,
        index,
      };
    }
  }

  return {
    parentId,
    index: childIds.length,
  };
}

export function getDefaultInsertTarget(
  query: BuilderEditorQuery,
  selectedId: string | null,
): BuilderInsertTarget {
  if (selectedId) {
    const selectedNode = query.node(selectedId).get();

    if (selectedNode.data.isCanvas) {
      return {
        parentId: selectedId,
        index: query.node(selectedId).childNodes().length,
      };
    }

    const parentId = selectedNode.data.parent;

    if (parentId && query.node(parentId).isCanvas()) {
      const siblingIds = query.node(parentId).childNodes();
      const selectedIndex = siblingIds.indexOf(selectedId);

      return {
        parentId,
        index: selectedIndex >= 0 ? selectedIndex + 1 : siblingIds.length,
      };
    }
  }

  const rootChildren = query.node(ROOT_NODE).childNodes();
  const firstCanvasChild = rootChildren.find((nodeId) => query.node(nodeId).isCanvas());

  if (firstCanvasChild) {
    return {
      parentId: firstCanvasChild,
      index: query.node(firstCanvasChild).childNodes().length,
    };
  }

  return {
    parentId: ROOT_NODE,
    index: rootChildren.length,
  };
}

export function resolvePaletteDropTarget({
  clientY,
  containerRect,
  query,
  selectedId,
  targetElement,
}: {
  clientY: number;
  containerRect: DOMRect;
  query: BuilderEditorQuery;
  selectedId: string | null;
  targetElement: HTMLElement | null;
}): ResolvedPaletteDropTarget {
  const hoveredCanvasId = targetElement ? getDeepestCanvasId(query, targetElement) : null;
  const target = hoveredCanvasId
    ? getCanvasInsertTarget(query, hoveredCanvasId, clientY)
    : getDefaultInsertTarget(query, selectedId);

  return {
    ...target,
    indicator: getCanvasIndicator(query, target.parentId, target.index ?? 0, containerRect),
  };
}
