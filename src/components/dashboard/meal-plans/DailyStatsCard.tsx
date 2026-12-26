"use client";

import { Dumbbell, Droplets, Flame, Target, Wheat } from "lucide-react";

import { NumberTicker } from "@/components/magicui/number-ticker";
import { cn } from "@/lib/utils";
import type { DailyStats } from "./types";

interface DailyStatsCardProps {
  stats: DailyStats;
}

export function DailyStatsCard({ stats }: DailyStatsCardProps) {
  const leftIsPositive = stats.caloriesLeft >= 0;
  const items = [
    {
      label: "Total",
      value: stats.totalCalories,
      unit: "kcal",
      icon: Flame,
      colorClass: "text-orange-600 dark:text-orange-400",
    },
    {
      label: "Left",
      value: stats.caloriesLeft,
      unit: "kcal",
      icon: Target,
      colorClass: leftIsPositive
        ? "text-emerald-600 dark:text-emerald-400"
        : "text-rose-600 dark:text-rose-400",
    },
    {
      label: "Protein",
      value: stats.protein,
      unit: "g",
      icon: Dumbbell,
      colorClass: "text-sky-600 dark:text-sky-400",
    },
    {
      label: "Carbs",
      value: stats.carbs,
      unit: "g",
      icon: Wheat,
      colorClass: "text-amber-600 dark:text-amber-400",
    },
    {
      label: "Fat",
      value: stats.fat,
      unit: "g",
      icon: Droplets,
      colorClass: "text-rose-600 dark:text-rose-400",
    },
  ];

  return (
    <section
      aria-label="Daily nutrition summary"
      className="-mx-1 flex gap-0 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-5"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className="flex min-w-[124px] shrink-0 items-center gap-2.5 px-3 first:pl-0 sm:min-w-0 sm:border-l sm:border-border/60 sm:first:border-l-0 sm:first:pl-0"
          >
            <Icon className={cn("h-4 w-4 shrink-0", item.colorClass)} />
            <div className="min-w-0">
              <div className="flex items-baseline gap-1">
                <NumberTicker
                  value={item.value}
                  className={cn(
                    "text-base font-bold leading-none tracking-tight",
                    item.colorClass,
                  )}
                />
                <span className="text-[9px] font-medium text-muted-foreground">
                  {item.unit}
                </span>
              </div>
              <p className="mt-1 truncate text-[11px] text-muted-foreground">
                {item.label}
              </p>
            </div>
          </div>
        );
      })}
    </section>
  );
}
