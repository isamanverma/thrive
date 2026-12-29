"use client";

import {
  CalendarCheck,
  CheckCircle2,
  Clock3,
  Flame,
  type LucideIcon,
} from "lucide-react";

import { NumberTicker } from "@/components/magicui/number-ticker";
import { cn } from "@/lib/utils";

import type { ExerciseWeekStats } from "./exerciseWeekStats";

export function ExerciseStatsStrip({ stats }: { stats: ExerciseWeekStats }) {
  const items: Array<{
    label: string;
    value: number;
    unit: string;
    icon: LucideIcon;
    colorClass: string;
  }> = [
    {
      label: "Exercises done",
      value: stats.doneExercises,
      unit: `/ ${stats.totalExercises}`,
      icon: CheckCircle2,
      colorClass: "text-emerald-600 dark:text-emerald-400",
    },
    {
      label: "Sessions done",
      value: stats.sessionsDone,
      unit: `/ ${stats.sessionsPlanned}`,
      icon: CalendarCheck,
      colorClass: "text-primary",
    },
    {
      label: "Planned time",
      value: stats.plannedMinutes,
      unit: "min",
      icon: Clock3,
      colorClass: "text-sky-600 dark:text-sky-400",
    },
    {
      label: "Est. burn",
      value: stats.plannedCalories,
      unit: "kcal",
      icon: Flame,
      colorClass: "text-orange-600 dark:text-orange-400",
    },
  ];

  return (
    <section
      aria-label="Weekly exercise summary"
      className="mb-3 shrink-0 sm:mb-4"
    >
      <div className="grid grid-cols-4 divide-x divide-border/50 border-b border-border/60 py-2">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="flex min-w-0 flex-col items-center gap-1 px-1.5 text-center sm:px-3"
            >
              <Icon
                className={cn(
                  "h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4",
                  item.colorClass,
                )}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <div className="flex items-baseline justify-center gap-1">
                  <NumberTicker
                    value={item.value}
                    className={cn(
                      "text-[15px] font-bold leading-none tracking-tight sm:text-xl",
                      item.colorClass,
                    )}
                  />
                  <span className="text-[9px] font-medium text-muted-foreground sm:text-[10px]">
                    {item.unit}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-center text-[10px] leading-tight text-muted-foreground sm:mt-1 sm:text-[11px]">
                  {item.label}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
