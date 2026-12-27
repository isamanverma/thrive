"use client";

import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function SegmentedControl<T extends string | number>({
  labelId,
  value,
  options,
  disabled,
  onChange,
  className,
}: {
  labelId: string;
  value: T;
  options: {
    value: T;
    label: string;
    title?: string;
    icon?: ReactNode;
  }[];
  disabled?: boolean;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-labelledby={labelId}
      className={cn(
        "grid gap-1 rounded-xl border border-border/70 bg-muted/40 p-1",
        className,
      )}
    >
      {options.map((option) => {
        const isActive = value === option.value;
        return (
          <button
            key={String(option.value)}
            type="button"
            disabled={disabled}
            aria-pressed={isActive}
            title={option.title ?? option.label}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative flex h-10 items-center justify-center rounded-lg px-2 text-[13px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 sm:h-8",
              isActive
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-background/70 hover:text-foreground",
            )}
          >
            <span className="relative z-10 flex items-center justify-center gap-1.5">
              {option.icon}
              {option.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
