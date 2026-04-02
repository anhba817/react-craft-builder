import type { BlockProps, BlockTemplateNode } from "./types";

export function templateNode<Props extends BlockProps = BlockProps>(
  type: string,
  props?: Props,
  children?: BlockTemplateNode[],
): BlockTemplateNode {
  return {
    type,
    ...(props ? { props } : {}),
    ...(children?.length ? { children } : {}),
  };
}

export function canvasTemplateNode<Props extends BlockProps = BlockProps>(
  type: string,
  props?: Props,
  children?: BlockTemplateNode[],
): BlockTemplateNode {
  return {
    isCanvas: true,
    type,
    ...(props ? { props } : {}),
    ...(children?.length ? { children } : {}),
  };
}
