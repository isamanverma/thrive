"use client";

import {
  CalendarCheck,
  CheckCircle2,
  Clock3,
  Moon,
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
      label: "Active time",
      value: stats.plannedMinutes,
      unit: "min",
      icon: Clock3,
      colorClass: "text-sky-600 dark:text-sky-400",
    },
    {
      label: "Rest days",
      value: stats.restDays,
      unit: "days",
      icon: Moon,
      colorClass: "text-amber-600 dark:text-amber-400",
    },
  ];

  return (
    <section
      aria-label="Weekly exercise summary"
      className="mb-2 shrink-0 sm:mb-4"
    >
      <div className="grid grid-cols-4 divide-x divide-border/50 border-b border-border/60 py-1.5 sm:py-2">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="flex min-w-0 items-center justify-center gap-1.5 px-1 text-center sm:flex-col sm:gap-1 sm:px-3"
            >
              <Icon
                className={cn(
                  "h-3 w-3 shrink-0 sm:h-4 sm:w-4",
                  item.colorClass,
                )}
                aria-hidden="true"
              />
              <div className="min-w-0 text-left sm:text-center">
                <div className="flex items-baseline justify-start gap-0.5 sm:justify-center sm:gap-1">
                  <NumberTicker
                    value={item.value}
                    className={cn(
                      "text-[13px] font-bold leading-none tracking-tight sm:text-xl",
                      item.colorClass,
                    )}
                  />
                  <span className="text-[8px] font-medium text-muted-foreground sm:text-[10px]">
                    {item.unit}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-start text-[9px] leading-tight text-muted-foreground sm:mt-1 sm:text-center sm:text-[11px]">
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
