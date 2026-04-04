import { useNode } from "@craftjs/core";
import type { BlockComponentProps } from "@/blocks/types";
import { cn } from "@/lib/utils";

export type StackBlockProps = {
  align?: "center" | "end" | "start" | "stretch";
  direction?: "horizontal" | "vertical";
  gap?: "lg" | "md" | "sm";
  justify?: "around" | "between" | "center" | "end" | "evenly" | "start";
  padding?: "lg" | "md" | "sm";
};

const directionClasses = {
  horizontal: "flex-row",
  vertical: "flex-col",
} as const;

const gapClasses = {
  lg: "gap-6",
  md: "gap-4",
  sm: "gap-2",
} as const;

const paddingClasses = {
  lg: "p-6",
  md: "p-4",
  sm: "p-2",
} as const;

const alignClasses = {
  center: "items-center",
  end: "items-end",
  start: "items-start",
  stretch: "items-stretch",
} as const;

const justifyClasses = {
  around: "justify-around",
  between: "justify-between",
  center: "justify-center",
  end: "justify-end",
  evenly: "justify-evenly",
  start: "justify-start",
} as const;

export const StackComponent = ({
  align = "stretch",
  children,
  direction = "vertical",
  gap = "md",
  justify = "start",
  padding = "md",
}: BlockComponentProps<StackBlockProps>) => {
  const {
    connectors: { connect, drag },
  } = useNode();

  return (
    <div
      ref={(ref) => {
        connect(drag(ref!));
      }}
      className={cn(
        "flex min-h-32 w-full rounded-xl border border-dashed border-border bg-card",
        directionClasses[direction],
        gapClasses[gap],
        paddingClasses[padding],
        alignClasses[align],
        justifyClasses[justify],
      )}
    >
      {children ? (
        children
      ) : (
        <div className="flex min-h-20 w-full items-center justify-center rounded-lg border border-dashed border-border/80 bg-background/70 text-sm text-muted-foreground">
          Drop blocks into this stack
        </div>
      )}
    </div>
  );
};
