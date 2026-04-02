import { useNode } from "@craftjs/core";
import type { BlockComponentProps } from "@/blocks/types";
import { cn } from "@/lib/utils";

export type SectionBlockProps = {
  padding?: "lg" | "md" | "xl";
  title?: string;
  tone?: "accent" | "default" | "muted";
};

const paddingClasses = {
  lg: "p-6",
  md: "p-4",
  xl: "p-8",
} as const;

const toneClasses = {
  accent: "bg-accent/20",
  default: "bg-card",
  muted: "bg-muted/40",
} as const;

export const SectionComponent = ({
  children,
  padding = "lg",
  title = "Section",
  tone = "default",
}: BlockComponentProps<SectionBlockProps>) => {
  const {
    connectors: { connect, drag },
  } = useNode();

  return (
    <section
      ref={(ref) => {
        connect(drag(ref!));
      }}
      className={cn(
        "flex min-h-40 w-full flex-col gap-4 rounded-2xl border border-border",
        paddingClasses[padding],
        toneClasses[tone],
      )}
    >
      <div className="text-sm font-semibold text-foreground">{title}</div>

      {children ? (
        children
      ) : (
        <div className="flex min-h-24 items-center justify-center rounded-xl border border-dashed border-border/80 bg-background/70 text-sm text-muted-foreground">
          Drop blocks into this section
        </div>
      )}
    </section>
  );
};
