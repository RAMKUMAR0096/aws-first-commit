import React from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "surface" | "glass" | "subtle";
}

export function Card({
  className,
  variant = "surface",
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl transition-colors duration-150",
        variant === "glass" && "glass-panel",
        variant === "surface" &&
          "border border-line-default bg-surface shadow-[var(--shadow-card)]",
        variant === "subtle" && "border border-line-default bg-subtle/60",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
