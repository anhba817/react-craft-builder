import {
  Button as UiButton,
  type ButtonProps as UiButtonProps,
} from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useNode } from "@craftjs/core";
import { Loader2 } from "lucide-react";

type ButtonType = "button" | "submit" | "reset";

export type ButtonBlockProps = {
  label: string;
  variant?: UiButtonProps["variant"];
  size?: UiButtonProps["size"];
  type?: ButtonType;
  disabled?: boolean;
  isLoading?: boolean;
};

export const ButtonComponent = ({
  label,
  variant = "default",
  size = "default",
  type = "button",
  disabled = false,
  isLoading = false,
}: ButtonBlockProps) => {
  const {
    connectors: { connect, drag },
  } = useNode();

  return (
    <UiButton
      ref={(ref) => {
        connect(drag(ref!));
      }}
      type={type}
      variant={variant}
      size={size}
      disabled={isLoading || disabled}
      className={cn(
        "whitespace-nowrap",
        isLoading && ["lg", "default"].some((value) => value === size) && "px-4",
      )}
    >
      {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      {label}
    </UiButton>
  );
};
