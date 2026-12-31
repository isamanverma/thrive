"use client";

import { useId } from "react";

import { cn } from "@/lib/utils";

export const INTENSITY_LEVEL_LABELS = [
  "None",
  "Light",
  "Moderate",
  "Vigorous",
] as const;

const LEVEL_TEXT_CLASS = [
  "text-muted-foreground",
  "text-emerald-700 dark:text-emerald-400",
  "text-amber-700 dark:text-amber-400",
  "text-rose-700 dark:text-rose-400",
] as const;

const LEVEL_CORE_CLASS = [
  "bg-muted-foreground/40",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-rose-500",
] as const;

// Funnel silhouette: narrow on the left (low), wide on the right (high).
const FUNNEL_PATH =
  "M5 9 L114 1 Q120 1 120 7 L120 21 Q120 27 114 27 L5 19 Q0 19 0 14 Q0 9 5 9 Z";

const TICKS = [0, 1, 2, 3] as const;

export interface IntensityFunnelSliderProps {
  /** 0 = none, 1 = light, 2 = moderate, 3 = vigorous */
  level: number;
  onLevelChange: (level: number) => void;
  disabled?: boolean;
  className?: string;
}

export function IntensityFunnelSlider({
  level,
  onLevelChange,
  disabled = false,
  className,
}: IntensityFunnelSliderProps) {
  const gradientId = `intensity-funnel-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const safeLevel = Math.min(3, Math.max(0, Math.round(level)));
  const fraction = safeLevel / 3;
  const label = INTENSITY_LEVEL_LABELS[safeLevel] ?? "None";

  return (
    <div
      className={cn(
        "group relative flex h-12 min-w-[132px] flex-1 flex-col justify-center gap-1 rounded-2xl border border-border/70 bg-background transition-colors focus-within:border-primary focus-within:ring-[3px] focus-within:ring-primary/40",
        disabled && "opacity-60",
        className,
      )}
    >
      <input
        type="range"
        min={0}
        max={3}
        step={1}
        value={safeLevel}
        disabled={disabled}
        aria-label="Intensity"
        aria-valuetext={label}
        onChange={(event) => onLevelChange(Number(event.target.value))}
        className="peer absolute inset-0 z-20 h-full w-full cursor-pointer appearance-none rounded-2xl bg-transparent opacity-0 outline-none disabled:cursor-not-allowed [&::-moz-range-thumb]:size-6 [&::-moz-range-thumb]:border-0 [&::-moz-range-track]:bg-transparent [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:size-6 [&::-webkit-slider-thumb]:appearance-none"
      />

      <div className="pointer-events-none flex items-center justify-between gap-2 px-3 leading-none">
        <span className="text-xs font-medium text-muted-foreground">
          Intensity
        </span>
        <span
          className={cn(
            "text-xs font-semibold transition-colors duration-150",
            LEVEL_TEXT_CLASS[safeLevel],
          )}
        >
          {label}
        </span>
      </div>

      <div className="pointer-events-none relative h-6">
        <div className="absolute inset-x-3 inset-y-0">
          {TICKS.map((step) => (
            <span
              key={step}
              aria-hidden="true"
              className="absolute top-1/2 size-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-muted-foreground/35"
              style={{ left: `${(step / 3) * 100}%` }}
            />
          ))}

          <svg
            viewBox="0 0 120 28"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-0 h-full w-full overflow-visible"
          >
            <path
              d={FUNNEL_PATH}
              className="fill-muted stroke-border/70"
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          <svg
            viewBox="0 0 120 28"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-0 h-full w-full overflow-visible transition-[clip-path] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
            style={{
              clipPath: `inset(0 ${(1 - fraction) * 100}% 0 0)`,
            }}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="30%" stopColor="#10b981" />
                <stop offset="52%" stopColor="#f59e0b" />
                <stop offset="72%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#f43f5e" />
              </linearGradient>
            </defs>
            <path d={FUNNEL_PATH} fill={`url(#${gradientId})`} />
          </svg>

          <span
            aria-hidden="true"
            className="absolute top-1/2 flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-background shadow-[0_1px_4px_rgba(0,0,0,0.2)] ring-1 ring-black/5 transition-[left,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-has-[:active]:scale-105 motion-reduce:transition-none dark:ring-white/10"
            style={{ left: `${fraction * 100}%` }}
          >
            <span
              className={cn(
                "size-3 rounded-full transition-colors duration-150",
                LEVEL_CORE_CLASS[safeLevel],
              )}
            />
          </span>
        </div>
      </div>
    </div>
  );
}
