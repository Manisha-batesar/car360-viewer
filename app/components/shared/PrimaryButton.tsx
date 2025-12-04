import { ReactNode } from "react";
import { Button, type buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { VariantProps } from "class-variance-authority";

/**
 * Extended button props following Liskov Substitution Principle
 * Can be used anywhere shadcn Button is expected
 */
type PrimaryButtonProps = {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  variant?: VariantProps<typeof buttonVariants>["variant"];
  size?: VariantProps<typeof buttonVariants>["size"];
};

/**
 * Primary button with gradient styling
 * Extends shadcn Button with custom styling
 */
export function PrimaryButton({
  children,
  onClick,
  className,
  type = "button",
  disabled,
  variant,
  size,
}: PrimaryButtonProps) {
  return (
    <Button
      type={type}
      onClick={onClick}
      disabled={disabled}
      variant={variant}
      size={size}
      className={cn(
        // Default gradient styling when no variant specified
        !variant &&
          "rounded-full bg-linear-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-200/50 hover:shadow-xl hover:shadow-indigo-300/50",
        className
      )}
    >
      {children}
    </Button>
  );
}

/**
 * Secondary button variant for alternative actions
 */
export function SecondaryButton({
  children,
  onClick,
  className,
  type = "button",
  disabled,
}: Omit<PrimaryButtonProps, "variant" | "size">) {
  return (
    <Button
      type={type}
      onClick={onClick}
      disabled={disabled}
      variant="secondary"
      className={cn("rounded-full", className)}
    >
      {children}
    </Button>
  );
}

/**
 * Outline button variant
 */
export function OutlineButton({
  children,
  onClick,
  className,
  type = "button",
  disabled,
}: Omit<PrimaryButtonProps, "variant" | "size">) {
  return (
    <Button
      type={type}
      onClick={onClick}
      disabled={disabled}
      variant="outline"
      className={cn("rounded-full", className)}
    >
      {children}
    </Button>
  );
}
