import React from "react";
import { Card } from "./Card";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <Card
      className={cn(
        "flex flex-col items-center justify-center p-8 sm:p-12 text-center space-y-4",
        className
      )}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-line-default bg-subtle text-brand">
        {icon}
      </div>
      <div className="max-w-md space-y-1.5">
        <h3 className="text-base sm:text-lg font-semibold text-ink-primary">
          {title}
        </h3>
        <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
          {description}
        </p>
      </div>
      {action && <div className="pt-1">{action}</div>}
    </Card>
  );
}
