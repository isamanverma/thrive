"use client";

import type { Assumption } from "@/lib/mealEntry";
import { cn } from "@/lib/utils";

type Confidence = NonNullable<Assumption["confidence"]>;

const OPTIONS: Array<{
  value: Confidence;
  label: string;
  activeClass: string;
}> = [
  {
    value: "low",
    label: "Low",
    activeClass:
      "bg-amber-500/15 text-amber-700 ring-1 ring-amber-500/30 dark:text-amber-300",
  },
  {
    value: "medium",
    label: "Medium",
    activeClass:
      "bg-sky-500/15 text-sky-700 ring-1 ring-sky-500/30 dark:text-sky-300",
  },
  {
    value: "high",
    label: "High",
    activeClass:
      "bg-emerald-500/15 text-emerald-700 ring-1 ring-emerald-500/30 dark:text-emerald-300",
  },
];

interface ConfidenceControlProps {
  value?: Assumption["confidence"];
  label?: string;
  disabled?: boolean;
  onChange: (value: Confidence) => void;
}

export function ConfidenceControl({
  value,
  label,
  disabled = false,
  onChange,
}: ConfidenceControlProps) {
  const current: Confidence = value ?? "medium";
  return (
    <div
      role="group"
      aria-label={label ? `${label} confidence` : "Confidence"}
      className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-muted/60 p-0.5"
    >
      {OPTIONS.map((option) => {
        const active = current === option.value;
        return (
          <button
            key={option.value}
            type="button"
            disabled={disabled}
            aria-pressed={active}
            aria-label={
              label
                ? `Set ${label} confidence to ${option.label}`
                : `Set confidence to ${option.label}`
            }
            onClick={() => onChange(option.value)}
            className={cn(
              "inline-flex min-h-10 items-center justify-center rounded-full px-2 text-[10px] font-semibold leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-40 sm:min-h-7 sm:px-1.5",
              active
                ? option.activeClass
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
