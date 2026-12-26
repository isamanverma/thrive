"use client";

import { NumberTicker } from "@/components/magicui/number-ticker";

interface CalorieRingProps {
  consumed: number;
  target: number;
}

const CIRCUMFERENCE = 2 * Math.PI * 48;
const SIZE_CLASSES = "w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24";

export function CalorieRing({ consumed, target }: CalorieRingProps) {
  const clampedConsumed = Math.max(0, consumed);
  const progress = target > 0 ? Math.min(clampedConsumed / target, 1) : 0;
  const isOver = target > 0 && consumed > target;

  if (target === 0) {
    return (
      <div
        className={`${SIZE_CLASSES} relative flex shrink-0 flex-col items-center justify-center rounded-full border-2 border-dashed border-border/80 text-center`}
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

  return (
    <div className={`${SIZE_CLASSES} relative shrink-0`}>
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle
          cx="60"
          cy="60"
          r="48"
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          className="text-muted/80"
        />
        <circle
          cx="60"
          cy="60"
          r="48"
          fill="none"
          stroke={isOver ? "var(--destructive)" : "var(--primary)"}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-sm font-bold leading-none tabular-nums sm:text-base md:text-xl">
          <NumberTicker
            value={clampedConsumed}
            className="text-sm font-bold sm:text-base md:text-xl"
            style={{
              color: isOver ? "var(--destructive)" : "var(--foreground)",
            }}
          />
        </span>
        <span className="mt-0.5 text-[9px] tabular-nums text-muted-foreground sm:text-[10px] md:text-[11px]">
          / {target.toLocaleString()}
        </span>
      </div>
    </div>
  );
}
