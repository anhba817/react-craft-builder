import { useNode } from "@craftjs/core";
import type { BlockComponentProps } from "@/blocks/types";
import { cn } from "@/lib/utils";

export type FeatureGridBlockProps = {
  padding?: "lg" | "xl";
  tone?: "accent" | "default" | "muted";
};

const paddingClasses = {
  lg: "p-6",
  xl: "p-8",
} as const;

const toneClasses = {
  accent: "bg-accent/10",
  default: "bg-card",
  muted: "bg-muted/30",
} as const;

export const FeatureGridComponent = ({
  children,
  padding = "xl",
  tone = "default",
}: BlockComponentProps<FeatureGridBlockProps>) => {
  const {
    connectors: { connect, drag },
  } = useNode();

  return (
    <section
      ref={(ref) => {
        connect(drag(ref!));
      }}
      className={cn(
        "flex min-h-80 w-full flex-col gap-6 rounded-3xl border border-border",
        paddingClasses[padding],
        toneClasses[tone],
      )}
    >
      {children ? (
        children
      ) : (
        <div className="flex min-h-32 items-center justify-center rounded-2xl border border-dashed border-border/80 bg-background/70 text-sm text-muted-foreground">
          Drop feature content here
        </div>
      )}
    </section>
  );
};
