import { useNode } from "@craftjs/core";
import type { BlockComponentProps } from "@/blocks/types";
import { cn } from "@/lib/utils";

export type HeroSectionBlockProps = {
  align?: "center" | "start";
  padding?: "lg" | "xl" | "2xl";
  tone?: "accent" | "default" | "muted";
};

const alignClasses = {
  center: "items-center text-center",
  start: "items-start text-left",
} as const;

const paddingClasses = {
  "2xl": "p-12",
  lg: "p-6",
  xl: "p-8",
} as const;

const toneClasses = {
  accent: "bg-accent/20",
  default: "bg-card",
  muted: "bg-muted/40",
} as const;

export const HeroSectionComponent = ({
  align = "center",
  children,
  padding = "xl",
  tone = "accent",
}: BlockComponentProps<HeroSectionBlockProps>) => {
  const {
    connectors: { connect, drag },
  } = useNode();

  return (
    <section
      ref={(ref) => {
        connect(drag(ref!));
      }}
      className={cn(
        "flex min-h-72 w-full flex-col justify-center gap-6 rounded-3xl border border-border",
        alignClasses[align],
        paddingClasses[padding],
        toneClasses[tone],
      )}
    >
      {children ? (
        children
      ) : (
        <div className="flex min-h-32 w-full items-center justify-center rounded-2xl border border-dashed border-border/80 bg-background/70 text-sm text-muted-foreground">
          Drop hero content here
        </div>
      )}
    </section>
  );
};
