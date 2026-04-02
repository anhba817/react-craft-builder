import { useNode } from "@craftjs/core";
import type { BlockComponentProps } from "@/blocks/types";
import { cn } from "@/lib/utils";

export type ImageBlockProps = {
  alt?: string;
  aspect?: "landscape" | "portrait" | "square" | "wide";
  objectFit?: "contain" | "cover";
  src: string;
};

const aspectClasses = {
  landscape: "aspect-[4/3]",
  portrait: "aspect-[3/4]",
  square: "aspect-square",
  wide: "aspect-[16/9]",
} as const;

const objectFitClasses = {
  contain: "object-contain",
  cover: "object-cover",
} as const;

export const ImageComponent = ({
  alt = "",
  aspect = "wide",
  objectFit = "cover",
  src,
}: BlockComponentProps<ImageBlockProps>) => {
  const {
    connectors: { connect, drag },
  } = useNode();

  const hasSource = src.trim().length > 0;

  return (
    <div
      ref={(ref) => {
        connect(drag(ref!));
      }}
      className={cn(
        "w-full overflow-hidden rounded-2xl border border-border bg-muted/30",
        aspectClasses[aspect],
      )}
    >
      {hasSource ? (
        <img
          alt={alt}
          className={cn("h-full w-full", objectFitClasses[objectFit])}
          src={src}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-muted/50 text-sm text-muted-foreground">
          Add an image URL in the inspector
        </div>
      )}
    </div>
  );
};
