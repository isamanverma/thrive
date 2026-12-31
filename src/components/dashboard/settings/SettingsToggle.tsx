"use client";

import { useId } from "react";

import { cn } from "@/lib/utils";

export function ToggleSwitch({
  checked,
  label,
  description,
  disabled,
  onToggle,
}: {
  checked: boolean;
  label: string;
  description: string;
  disabled?: boolean;
  onToggle: () => void;
}) {
  const descriptionId = useId();
  return (
    <div className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p
          id={descriptionId}
          className="mt-0.5 text-xs leading-relaxed text-muted-foreground"
        >
          {description}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        aria-describedby={descriptionId}
        disabled={disabled}
        onClick={onToggle}
        className="relative inline-flex h-10 w-12 shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
      >
        <span
          aria-hidden="true"
          className={cn(
            "flex h-6 w-11 items-center rounded-full p-0.5 ring-1 ring-inset transition-colors",
            checked
              ? "bg-primary ring-primary"
              : "bg-muted ring-muted-foreground/70",
          )}
        >
          <span
            className={cn(
              "block size-5 rounded-full bg-white shadow-sm ring-1 ring-black/10 transition-transform duration-200 dark:ring-white/15",
              checked ? "translate-x-5" : "translate-x-0",
            )}
          />
        </span>
      </button>
    </div>
  );
}
