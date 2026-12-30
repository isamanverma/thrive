"use client";

import { Dumbbell, Droplets, Flame, Wheat } from "lucide-react";

import { NumberTicker } from "@/components/magicui/number-ticker";
import { MACRO_COLORS } from "@/lib/macroColors";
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
      colorClass: MACRO_COLORS.calories.text,
    },
    {
      label: "Protein",
      value: stats.avgProtein,
      unit: "g",
      icon: Dumbbell,
      colorClass: MACRO_COLORS.protein.text,
    },
    {
      label: "Carbs",
      value: stats.avgCarbs,
      unit: "g",
      icon: Wheat,
      colorClass: MACRO_COLORS.carbs.text,
    },
    {
      label: "Fat",
      value: stats.avgFat,
      unit: "g",
      icon: Droplets,
      colorClass: MACRO_COLORS.fat.text,
    },
  ];

  return (
    <section
      aria-label="Daily averages for selected range"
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
