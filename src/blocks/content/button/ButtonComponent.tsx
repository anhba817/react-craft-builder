import {
  Button as UiButton,
  type ButtonProps as UiButtonProps,
} from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useNode } from "@craftjs/core";
import { Loader2 } from "lucide-react";
import type { ReactNode } from "react";

export type ButtonProps = Omit<UiButtonProps, "prefix"> & {
  prefix?: ReactNode;
  suffix?: ReactNode;
  isLoading?: boolean;
};

export const ButtonComponent = (props: ButtonProps) => {
  const {
    isLoading = false,
    disabled,
    prefix,
    suffix,
    children,
    size = "default",
    type = "button",
    className,
    ...restProps
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();

  return (
    <UiButton
      ref={(ref) => {
        connect(drag(ref!));
      }}
      type={type}
      size={size}
      disabled={isLoading || disabled}
      className={cn(
        "whitespace-nowrap",
        (isLoading || prefix || suffix) &&
          ["lg", "default"].some((x) => x === size) &&
          "px-4",
        className,
      )}
      {...restProps}
    >
      {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : prefix}
      {children}
      {suffix}
    </UiButton>
  );
};

export const ButtonSettings = () => {
  const { actions, children } = useNode((node) => ({
    children: node.data.props.children,
  }));

  return (
    <input
      value={children}
      onChange={(e) =>
        actions.setProp((props: ButtonProps) => {
          props.children = e.target.value;
        })
      }
    />
  );
};
