"use client";

import React, { useRef } from "react";
import { cn } from "@/lib/utils";

export interface TabItem<T extends string = string> {
  id: T;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
  badgeTone?: "neutral" | "danger" | "brand";
}

interface TabsProps<T extends string> {
  items: TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  variant?: "bar" | "segmented";
  className?: string;
}

export function Tabs<T extends string>({
  items,
  value,
  onChange,
  ariaLabel,
  variant = "bar",
  className,
}: TabsProps<T>) {
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    let nextIndex = -1;
    if (e.key === "ArrowRight") {
      nextIndex = (index + 1) % items.length;
    } else if (e.key === "ArrowLeft") {
      nextIndex = (index - 1 + items.length) % items.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = items.length - 1;
    }
    if (nextIndex !== -1) {
      e.preventDefault();
      onChange(items[nextIndex].id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "flex w-full max-w-full items-center gap-1 overflow-x-auto no-scrollbar",
        variant === "bar"
          ? "rounded-2xl border border-line-default bg-surface p-1.5 shadow-[var(--shadow-card)]"
          : "rounded-xl border border-line-default bg-subtle p-1",
        className
      )}
    >
      {items.map((item, idx) => {
        const isSelected = item.id === value;
        return (
          <button
            key={item.id}
            ref={(el) => {
              tabRefs.current[idx] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isSelected}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => onChange(item.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={cn(
              "inline-flex items-center gap-2 whitespace-nowrap font-semibold transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
              variant === "bar"
                ? "rounded-xl px-3.5 py-2.5 text-xs sm:text-sm"
                : "rounded-lg px-3 py-1.5 text-xs",
              isSelected
                ? "bg-brand text-white shadow-sm"
                : "text-ink-secondary hover:bg-subtle hover:text-ink-primary"
            )}
          >
            {item.icon && (
              <span
                className={cn(
                  "shrink-0",
                  isSelected ? "text-white" : "text-ink-muted"
                )}
                aria-hidden="true"
              >
                {item.icon}
              </span>
            )}
            <span>{item.label}</span>
            {item.badge !== undefined && (
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-xs font-semibold leading-none",
                  isSelected
                    ? "bg-white/20 text-white"
                    : item.badgeTone === "danger"
                    ? "bg-danger-bg text-danger-fg border border-danger-border"
                    : "bg-subtle text-ink-secondary border border-line-default"
                )}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
