import { Children, type ReactNode } from "react";

export function hasRenderableChildren(children: ReactNode) {
  return Children.toArray(children).length > 0;
}
