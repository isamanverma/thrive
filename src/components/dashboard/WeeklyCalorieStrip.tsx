"use client";

import type { WeeklyDayData } from "@/hooks/useDashboardData";
import { cn } from "@/lib/utils";

interface WeeklyCalorieStripProps {
  days: WeeklyDayData[];
  targetCalories: number;
  selectedDateKey: string;
}

export function WeeklyCalorieStrip({
  days,
  targetCalories,
  selectedDateKey,
}: WeeklyCalorieStripProps) {
  const maxValue = Math.max(
    targetCalories,
    ...days.map((day) => day.caloriesConsumed ?? 0),
    1,
  );

  return (
    <section
      aria-label="Calories this week"
      className="rounded-2xl border border-border/70 bg-card p-4 sm:p-5"
    >
      <div className="flex items-baseline justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            This week
          </p>
          <h2 className="mt-1 font-heading text-lg font-semibold tracking-tight">
            Daily calories
          </h2>
        </div>
        <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
          Target {targetCalories.toLocaleString()} kcal
        </span>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1.5 sm:gap-2">
        {days.map((day) => {
          const value = day.caloriesConsumed ?? 0;
          const height =
            value > 0 ? Math.max(6, Math.round((value / maxValue) * 100)) : 3;
          const isSelected = day.date === selectedDateKey;
          const isOver = targetCalories > 0 && value > targetCalories;
          return (
            <div
              key={day.date}
              className="flex min-w-0 flex-col items-center gap-1"
            >
              <span className="text-[10px] tabular-nums text-muted-foreground">
                {value > 0 ? Math.round(value).toLocaleString() : "–"}
              </span>
              <div
                className="relative flex h-16 w-full items-end justify-center rounded-md bg-muted/50"
                title={`${day.day}: ${Math.round(value).toLocaleString()} kcal`}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "w-full rounded-md transition-[height] duration-500 ease-out motion-reduce:transition-none",
                    isOver
                      ? "bg-amber-500/70"
                      : isSelected
                        ? "bg-primary"
                        : "bg-primary/45",
                  )}
                  style={{ height: `${height}%` }}
                />
              </div>
              <span
                className={cn(
                  "text-[10px] font-medium",
                  isSelected ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {day.day}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
