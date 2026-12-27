"use client";

import { NumberTicker } from "@/components/magicui/number-ticker";
import { cn } from "@/lib/utils";

interface CalorieRingProps {
  consumed: number;
  target: number;
  /** `fraction` shows consumed/target; `percent` shows a rounded percentage. */
  variant?: "fraction" | "percent";
  size?: "sm" | "md" | "lg";
  /** Semantic tone for the progress stroke in percent mode. */
  tone?: "default" | "good" | "warning" | "over";
  className?: string;
}

const CIRCUMFERENCE = 2 * Math.PI * 48;

const sizeClasses = {
  sm: "w-[68px] h-[68px]",
  md: "w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24",
  lg: "w-28 h-28 sm:w-32 sm:h-32",
} as const;

const toneClasses = {
  default: "text-primary",
  good: "text-emerald-600 dark:text-emerald-400",
  warning: "text-amber-500 dark:text-amber-400",
  over: "text-rose-600 dark:text-rose-400",
} as const;

export function CalorieRing({
  consumed,
  target,
  variant = "fraction",
  size = "md",
  tone = "default",
  className,
}: CalorieRingProps) {
  const clampedConsumed = Math.max(0, consumed);
  const ratio = target > 0 ? Math.min(clampedConsumed / target, 1) : 0;
  const percent = target > 0 ? Math.round((clampedConsumed / target) * 100) : 0;
  const isOver = target > 0 && consumed > target;
  const progress = ratio;

  if (target === 0 && variant === "fraction") {
    return (
      <div
        className={cn(
          sizeClasses[size],
          "relative flex shrink-0 flex-col items-center justify-center rounded-full border-2 border-dashed border-border/80 text-center",
          className,
        )}
        role="img"
        aria-label="No calorie target set"
      >
        <span className="text-sm font-bold text-muted-foreground sm:text-lg md:text-2xl">
          —
        </span>
        <span className="mt-0.5 px-2 text-[10px] leading-tight text-muted-foreground md:text-xs">
          No target set
        </span>
      </div>
    );
  }

  const fraction = variant === "fraction";
  const centerValue = fraction
    ? Math.round(clampedConsumed)
    : Math.min(100, Math.max(0, percent));

  return (
    <div
      className={cn(sizeClasses[size], "relative shrink-0", className)}
      role="img"
      aria-label={
        target > 0
          ? `${Math.round(clampedConsumed)} of ${Math.round(target)} calories, ${percent}%`
          : `${Math.round(percent)}%`
      }
    >
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle
          cx="60"
          cy="60"
          r="48"
          fill="none"
          stroke="currentColor"
          strokeWidth={size === "sm" ? "8" : "8"}
          className="text-muted/80"
        />
        <circle
          cx="60"
          cy="60"
          r="48"
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
          className={cn(
            "transition-[stroke-dashoffset] duration-700 ease-out motion-reduce:transition-none",
            fraction
              ? isOver
                ? "stroke-destructive"
                : "stroke-primary"
              : tone === "default"
                ? isOver
                  ? "stroke-destructive"
                  : "stroke-primary"
                : cn("stroke-current", toneClasses[tone]),
          )}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {fraction ? (
          <>
            <span
              className={cn(
                "text-sm font-bold leading-none tabular-nums sm:text-base md:text-xl",
                isOver ? "text-destructive" : "text-foreground",
              )}
            >
              <NumberTicker
                value={centerValue}
                className={cn(
                  "text-sm font-bold sm:text-base md:text-xl",
                  isOver ? "text-destructive" : "text-foreground",
                )}
              />
            </span>
            <span className="mt-0.5 text-[9px] tabular-nums text-muted-foreground sm:text-[10px] md:text-[11px]">
              / {Math.round(target).toLocaleString()}
            </span>
          </>
        ) : (
          <>
            <span className="text-sm font-bold tabular-nums text-foreground">
              {centerValue}
              <span className="text-[8px] font-medium text-muted-foreground">
                %
              </span>
            </span>
          </>
        )}
      </div>
    </div>
  );
}
