import { useNode } from "@craftjs/core";
import type { BlockComponentProps } from "@/blocks/types";
import { cn } from "@/lib/utils";

export type CardBlockProps = {
  padding?: "lg" | "md" | "sm";
  title?: string;
  tone?: "accent" | "default" | "muted";
};

const paddingClasses = {
  lg: "p-6",
  md: "p-4",
  sm: "p-3",
} as const;

const toneClasses = {
  accent: "bg-accent/15",
  default: "bg-card",
  muted: "bg-muted/35",
} as const;

export const CardComponent = ({
  children,
  padding = "md",
  title = "Card",
  tone = "default",
}: BlockComponentProps<CardBlockProps>) => {
  const {
    connectors: { connect, drag },
  } = useNode();

  return (
    <article
      ref={(ref) => {
        connect(drag(ref!));
      }}
      className={cn(
        "flex w-full flex-col gap-4 rounded-2xl border border-border shadow-sm",
        paddingClasses[padding],
        toneClasses[tone],
      )}
    >
      <div className="text-base font-semibold text-foreground">{title}</div>

      {children ? (
        children
      ) : (
        <div className="flex min-h-20 items-center justify-center rounded-xl border border-dashed border-border/80 bg-background/70 text-sm text-muted-foreground">
          Drop content into this card
        </div>
      )}
    </article>
  );
};
