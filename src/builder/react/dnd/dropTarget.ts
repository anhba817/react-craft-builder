import { ROOT_NODE } from "@craftjs/core";
import type { BuilderEditorQuery } from "@/builder/core/types";

type IndicatorRect = {
  height: number;
  left: number;
  top: number;
  width: number;
};

type DropAxis = "horizontal" | "vertical";

export type BuilderInsertTarget = {
  index?: number;
  parentId: string;
};

export type BuilderDropIndicator = {
  axis: DropAxis;
  canvasRect: IndicatorRect;
  lineRect: IndicatorRect;
  slotRect: IndicatorRect;
};

export type ResolvedPaletteDropTarget = BuilderInsertTarget & {
  axis: DropAxis;
  indicator: BuilderDropIndicator | null;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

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
  axis: DropAxis,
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

  const inset = 16;
  const maxInnerWidth = Math.max(canvasRect.width - inset * 2, 0);
  const maxInnerHeight = Math.max(canvasRect.height - inset * 2, 0);

  if (axis === "horizontal") {
    const rawLineLeft = childRect
      ? childRect.left
      : previousRect
        ? previousRect.right
        : canvasRect.left + Math.min(24, canvasRect.width / 2);
    const rawLineTop = childRect?.top ?? previousRect?.top ?? canvasRect.top + inset;
    const lineHeight = Math.max(childRect?.height ?? previousRect?.height ?? maxInnerHeight, 0);
    const lineTop = clamp(rawLineTop, canvasRect.top + inset, canvasRect.bottom - inset - lineHeight);
    const lineLeft = clamp(rawLineLeft, canvasRect.left + inset, canvasRect.right - inset);
    const slotWidth = Math.min(childRect || previousRect ? 40 : 56, maxInnerWidth);
    const slotHeight = Math.max(lineHeight, Math.min(maxInnerHeight, 56));
    const slotLeft = clamp(
      lineLeft - slotWidth / 2,
      canvasRect.left + inset,
      canvasRect.right - inset - slotWidth,
    );
    const slotTop = clamp(
      lineTop,
      canvasRect.top + inset,
      canvasRect.bottom - inset - slotHeight,
    );

    return {
      axis,
      canvasRect: {
        height: canvasRect.height,
        left: canvasRect.left - containerRect.left,
        top: canvasRect.top - containerRect.top,
        width: canvasRect.width,
      },
      lineRect: {
        height: lineHeight,
        left: lineLeft - containerRect.left,
        top: lineTop - containerRect.top,
        width: 2,
      },
      slotRect: {
        height: slotHeight,
        left: slotLeft - containerRect.left,
        top: slotTop - containerRect.top,
        width: slotWidth,
      },
    };
  }

  const rawLineTop = childRect
    ? childRect.top
    : previousRect
      ? previousRect.bottom
      : canvasRect.top + Math.min(24, canvasRect.height / 2);
  const rawLineLeft = childRect?.left ?? previousRect?.left ?? canvasRect.left + inset;
  const lineWidth = Math.max(childRect?.width ?? previousRect?.width ?? maxInnerWidth, 0);
  const lineTop = clamp(rawLineTop, canvasRect.top + inset, canvasRect.bottom - inset);
  const lineLeft = clamp(rawLineLeft, canvasRect.left + inset, canvasRect.right - inset - lineWidth);
  const slotHeight = Math.min(childRect || previousRect ? 36 : 56, maxInnerHeight);
  const slotWidth = Math.max(lineWidth, Math.min(maxInnerWidth, 56));
  const slotTop = clamp(
    lineTop - slotHeight / 2,
    canvasRect.top + inset,
    canvasRect.bottom - inset - slotHeight,
  );
  const slotLeft = clamp(
    lineLeft,
    canvasRect.left + inset,
    canvasRect.right - inset - slotWidth,
  );

  return {
    axis,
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
    slotRect: {
      height: slotHeight,
      left: slotLeft - containerRect.left,
      top: slotTop - containerRect.top,
      width: slotWidth,
    },
  };
}

function getCanvasFlowAxis(query: BuilderEditorQuery, parentId: string): DropAxis {
  const nodes = query.getState().nodes;
  const canvasDom = nodes[parentId]?.dom as HTMLElement | undefined;
  const styles = canvasDom?.ownerDocument?.defaultView?.getComputedStyle?.(canvasDom);

  if (styles) {
    if (styles.display === "flex" || styles.display === "inline-flex") {
      return styles.flexDirection.startsWith("row") ? "horizontal" : "vertical";
    }

    if (styles.display === "grid" || styles.display === "inline-grid") {
      return styles.gridAutoFlow.startsWith("column") ? "horizontal" : "vertical";
    }
  }

  const childRects = query
    .node(parentId)
    .childNodes()
    .map((childId) => nodes[childId]?.dom?.getBoundingClientRect())
    .filter((rect): rect is DOMRect => Boolean(rect));

  if (childRects.length >= 2) {
    const firstRect = childRects[0];
    const lastRect = childRects[childRects.length - 1];
    const horizontalDistance = Math.abs(lastRect.left - firstRect.left);
    const verticalDistance = Math.abs(lastRect.top - firstRect.top);

    return horizontalDistance > verticalDistance ? "horizontal" : "vertical";
  }

  return "vertical";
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
  clientX: number,
  clientY: number,
  axis: DropAxis,
): BuilderInsertTarget {
  const nodes = query.getState().nodes;
  const childIds = query.node(parentId).childNodes();
  const pointer = axis === "horizontal" ? clientX : clientY;

  for (const [index, childId] of childIds.entries()) {
    const childRect = nodes[childId]?.dom?.getBoundingClientRect();

    if (!childRect) {
      continue;
    }

    const midpoint =
      axis === "horizontal"
        ? childRect.left + childRect.width / 2
        : childRect.top + childRect.height / 2;

    if (pointer < midpoint) {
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
  clientX,
  clientY,
  containerRect,
  query,
  selectedId,
  targetElement,
}: {
  clientX: number;
  clientY: number;
  containerRect: DOMRect;
  query: BuilderEditorQuery;
  selectedId: string | null;
  targetElement: HTMLElement | null;
}): ResolvedPaletteDropTarget {
  const hoveredCanvasId = targetElement ? getDeepestCanvasId(query, targetElement) : null;
  const target = hoveredCanvasId
    ? getCanvasInsertTarget(query, hoveredCanvasId, clientX, clientY, getCanvasFlowAxis(query, hoveredCanvasId))
    : getDefaultInsertTarget(query, selectedId);
  const axis = getCanvasFlowAxis(query, target.parentId);

  return {
    ...target,
    axis,
    indicator: getCanvasIndicator(query, target.parentId, target.index ?? 0, containerRect, axis),
  };
}
