"use client";

import { Dumbbell, Droplets, Flame, Wheat } from "lucide-react";

import { NumberTicker } from "@/components/magicui/number-ticker";
import { cn } from "@/lib/utils";
import type { WeeklyStats } from "./types";

interface WeeklyStatsCardProps {
  stats: WeeklyStats;
}

export function WeeklyStatsCard({ stats }: WeeklyStatsCardProps) {
  const items = [
    {
      label: "Avg calories",
      value: stats.avgCalories,
      unit: "kcal",
      icon: Flame,
      colorClass: "text-orange-600 dark:text-orange-400",
    },
    {
      label: "Protein",
      value: stats.avgProtein,
      unit: "g",
      icon: Dumbbell,
      colorClass: "text-sky-600 dark:text-sky-400",
    },
    {
      label: "Carbs",
      value: stats.avgCarbs,
      unit: "g",
      icon: Wheat,
      colorClass: "text-amber-600 dark:text-amber-400",
    },
    {
      label: "Fat",
      value: stats.avgFat,
      unit: "g",
      icon: Droplets,
      colorClass: "text-rose-600 dark:text-rose-400",
    },
  ];

  return (
    <section
      aria-label="Daily averages for selected range"
      className="mb-3 shrink-0 sm:mb-4"
    >
      <div className="grid grid-cols-4 divide-x divide-border/50 rounded-xl border border-border/60 bg-card px-0.5 py-2 sm:divide-x-0 sm:rounded-none sm:border-0 sm:bg-transparent sm:px-0 sm:py-0">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="flex min-w-0 flex-col items-center gap-1 px-1.5 text-center sm:flex-row sm:items-center sm:gap-3 sm:border-l sm:border-border/60 sm:px-4 sm:text-left sm:first:border-l-0 sm:first:pl-0"
            >
              <Icon
                className={cn(
                  "h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4",
                  item.colorClass,
                )}
              />
              <div className="min-w-0">
                <div className="flex items-baseline justify-center gap-1 sm:justify-start">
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
                <p className="mt-0.5 truncate text-[10px] leading-tight text-muted-foreground sm:mt-1 sm:text-[11px]">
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
