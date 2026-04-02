import type { SerializedNode, SerializedNodes } from "@craftjs/core";

function isImageNode(node: SerializedNode) {
  return typeof node.type === "string"
    ? node.type === "Image"
    : node.type.resolvedName === "Image";
}

export function migrateLegacyImageNodes(nodes: SerializedNodes): SerializedNodes {
  return Object.fromEntries(
    Object.entries(nodes).map(([nodeId, node]) => {
      if (!isImageNode(node)) {
        return [nodeId, node];
      }

      const legacyUrl = node.props.url;
      const restProps = { ...node.props };

      delete restProps.url;

      return [
        nodeId,
        {
          ...node,
          props: {
            ...restProps,
            alt: typeof restProps.alt === "string" ? restProps.alt : "Placeholder image",
            aspect: typeof restProps.aspect === "string" ? restProps.aspect : "wide",
            objectFit:
              typeof restProps.objectFit === "string" ? restProps.objectFit : "cover",
            src:
              typeof restProps.src === "string"
                ? restProps.src
                : typeof legacyUrl === "string"
                  ? legacyUrl
                  : "",
          },
        },
      ];
    }),
  );
}
