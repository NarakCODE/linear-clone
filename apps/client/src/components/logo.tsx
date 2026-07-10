import type { ComponentPropsWithoutRef } from "react";

import { LatitudeIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { cn } from "@/lib/utils";

export type LogoVariant = "iconOnly" | "labelOnly" | "iconWithLabel";
export type LogoSize = "sm" | "md" | "lg";

export interface LogoProps extends ComponentPropsWithoutRef<"div"> {
  iconClassName?: string;
  label?: string;
  labelClassName?: string;
  size?: LogoSize;
  variant?: LogoVariant;
}

const logoSizeClasses: Record<LogoSize, string> = {
  sm: "h-7 text-sm",
  md: "h-8 text-base",
  lg: "h-10 text-lg",
};

const iconWrapSizeClasses: Record<LogoSize, string> = {
  sm: "size-7 rounded-lg",
  md: "size-8 rounded-lg",
  lg: "size-10 rounded-xl",
};

const iconSizeClasses: Record<LogoSize, string> = {
  sm: "size-4",
  md: "size-5",
  lg: "size-6",
};

export function Logo({
  className,
  iconClassName,
  label = "Tempo",
  labelClassName,
  size = "md",
  variant = "iconWithLabel",
  ...props
}: LogoProps) {
  const showIcon = variant !== "labelOnly";
  const showLabel = variant !== "iconOnly";

  return (
    <div
      aria-label={variant === "iconOnly" ? label : undefined}
      className={cn(
        "inline-flex min-w-0 items-center gap-2 font-semibold text-foreground",
        logoSizeClasses[size],
        className,
      )}
      {...props}
    >
      {showIcon ? (
        <span
          aria-hidden={variant !== "iconOnly"}
          className={cn(
            "inline-flex shrink-0 items-center justify-center bg-primary text-primary-foreground",
            iconWrapSizeClasses[size],
          )}
        >
          <HugeiconsIcon
            icon={LatitudeIcon}
            className={cn(iconSizeClasses[size], iconClassName)}
            strokeWidth={2}
          />
        </span>
      ) : null}
      {showLabel ? (
        <span className={cn("truncate leading-none", labelClassName)}>
          {label}
        </span>
      ) : null}
    </div>
  );
}
