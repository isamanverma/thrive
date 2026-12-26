"use client";

import { AnimatedCircularProgressBar } from "@/components/magicui/animated-circular-progress-bar";
import { NumberTicker } from "@/components/magicui/number-ticker";

interface CircularProgressProps {
  percentage: number;
  color: string;
  label: string;
  size?: number;
}

export function CircularProgress({
  percentage,
  color,
  label,
  size = 128,
}: CircularProgressProps) {
  const clampedPercentage = Math.max(0, Math.min(100, percentage));
  const decimalPlaces = Number.isInteger(percentage) ? 0 : 1;

  return (
    <div className="relative flex flex-col items-center justify-center gap-4">
      <div className="relative" style={{ width: size, height: size }}>
        <AnimatedCircularProgressBar
          min={0}
          max={100}
          value={clampedPercentage}
          gaugePrimaryColor={color}
          gaugeSecondaryColor="color-mix(in oklab, var(--muted-foreground) 16%, transparent)"
          className="size-full! [&>span]:hidden"
        />
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-0.5">
          <span className="text-2xl font-bold tabular-nums" style={{ color }}>
            <NumberTicker
              value={percentage}
              decimalPlaces={decimalPlaces}
              className="text-2xl font-bold"
              style={{ color }}
            />
            <span>%</span>
          </span>
          <span className="px-4 text-center text-xs text-muted-foreground">
            {label}
          </span>
        </div>
      </div>
    </div>
  );
}
