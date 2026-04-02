import type { SerializedNode, SerializedNodes } from "@craftjs/core";

function isButtonNode(node: SerializedNode) {
  return typeof node.type === "string"
    ? node.type === "Button"
    : node.type.resolvedName === "Button";
}

export function migrateLegacyButtonNodes(nodes: SerializedNodes): SerializedNodes {
  return Object.fromEntries(
    Object.entries(nodes).map(([nodeId, node]) => {
      if (!isButtonNode(node)) {
        return [nodeId, node];
      }

      const legacyChildren = node.props.children;
      const nextLabel =
        typeof node.props.label === "string"
          ? node.props.label
          : typeof legacyChildren === "string"
            ? legacyChildren
            : "Edit me";

      const restProps = { ...node.props };

      delete restProps.children;

      return [
        nodeId,
        {
          ...node,
          props: {
            ...restProps,
            disabled: typeof restProps.disabled === "boolean" ? restProps.disabled : false,
            isLoading:
              typeof restProps.isLoading === "boolean" ? restProps.isLoading : false,
            label: nextLabel,
            size: typeof restProps.size === "string" ? restProps.size : "default",
            type: typeof restProps.type === "string" ? restProps.type : "button",
            variant:
              typeof restProps.variant === "string" ? restProps.variant : "default",
          },
        },
      ];
    }),
  );
}
