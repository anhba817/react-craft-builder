import { useNode } from "@craftjs/core";
import type { BlockComponentProps } from "@/blocks/types";
import { hasRenderableChildren } from "@/lib/hasRenderableChildren";
import { cn } from "@/lib/utils";

export type NavbarBlockProps = {
  padding?: "lg" | "md";
  tone?: "accent" | "default" | "muted";
};

const paddingClasses = {
  lg: "px-6 py-4",
  md: "px-4 py-3",
} as const;

const toneClasses = {
  accent: "bg-accent/15",
  default: "bg-card",
  muted: "bg-muted/35",
} as const;

export const NavbarComponent = ({
  children,
  padding = "md",
  tone = "default",
}: BlockComponentProps<NavbarBlockProps>) => {
  const {
    connectors: { connect, drag },
  } = useNode();
  const hasChildren = hasRenderableChildren(children);

  return (
    <header
      ref={(ref) => {
        connect(drag(ref!));
      }}
      className={cn(
        "flex min-h-16 w-full items-center justify-between gap-4 rounded-2xl border border-border",
        paddingClasses[padding],
        toneClasses[tone],
      )}
    >
      {hasChildren ? (
        children
      ) : (
        <div className="flex min-h-12 w-full items-center justify-center rounded-xl border border-dashed border-border/80 bg-background/70 text-sm text-muted-foreground">
          Drop navigation content here
        </div>
      )}
    </header>
  );
};
