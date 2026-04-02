import type { BlockDefinition } from "@/blocks/types";
import { ImageComponent, type ImageBlockProps } from "./ImageComponent";

export const ImageBlock: BlockDefinition<ImageBlockProps> = {
  schema: {
    type: "Image",
    name: "Image",
    category: "media",
    version: 1,
    defaultProps: {
      alt: "Placeholder image",
      aspect: "wide",
      objectFit: "cover",
      src: "",
    },
  },
  component: ImageComponent,
  controls: [
    {
      key: "src",
      label: "Image URL",
      placeholder: "https://example.com/image.jpg",
      type: "text",
    },
    {
      key: "alt",
      label: "Alt text",
      placeholder: "Describe the image",
      type: "text",
    },
    {
      key: "aspect",
      label: "Aspect",
      options: [
        { label: "Wide", value: "wide" },
        { label: "Landscape", value: "landscape" },
        { label: "Square", value: "square" },
        { label: "Portrait", value: "portrait" },
      ],
      type: "select",
    },
    {
      key: "objectFit",
      label: "Fit",
      options: [
        { label: "Cover", value: "cover" },
        { label: "Contain", value: "contain" },
      ],
      type: "select",
    },
  ],
  insert: {
    description: "Responsive image block with aspect and fit controls",
    keywords: ["image", "media", "photo"],
  },
  craft: {
    rules: {
      canDrag: true,
    },
  },
};
