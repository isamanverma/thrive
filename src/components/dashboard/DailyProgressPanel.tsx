"use client";

import { CalorieRing } from "./CalorieRing";
import { NumberTicker } from "@/components/magicui/number-ticker";
import type { WeeklyDayData } from "@/hooks/useDashboardData";
import { cn } from "@/lib/utils";

interface DailyProgressPanelProps {
  caloriesConsumed: number;
  caloriesTarget: number;
  plannedCalories?: number;
  meals: {
    type: "Breakfast" | "Lunch" | "Snack" | "Dinner";
    completed: boolean;
  }[];
  exerciseDuration: number;
  exerciseCompleted: number;
  exerciseTotal: number;
  weeklyDays: WeeklyDayData[];
  weeklyTargetCalories: number;
  selectedDateKey: string;
}

const mealTypeOrder = ["Breakfast", "Lunch", "Snack", "Dinner"] as const;

export function DailyProgressPanel({
  caloriesConsumed,
  caloriesTarget,
  plannedCalories = 0,
  meals,
  exerciseDuration,
  exerciseCompleted,
  exerciseTotal,
  weeklyDays,
  weeklyTargetCalories,
  selectedDateKey,
}: DailyProgressPanelProps) {
  const completedMeals = meals.filter((m) => m.completed).length;
  const totalMeals = meals.length;
  const exerciseProgress =
    exerciseTotal > 0 ? (exerciseCompleted / exerciseTotal) * 100 : 0;

  const hasTarget = caloriesTarget > 0;
  const calorieDelta = caloriesTarget - caloriesConsumed;
  const isOver = hasTarget && calorieDelta < 0;
  const calorieRemaining = hasTarget ? Math.abs(calorieDelta) : 0;

  const mealsByType = mealTypeOrder.reduce(
    (acc, type) => {
      const typeMeals = meals.filter((m) => m.type === type);
      acc[type] = {
        total: typeMeals.length,
        completed: typeMeals.filter((m) => m.completed).length,
      };
      return acc;
    },
    {} as Record<string, { total: number; completed: number }>,
  );

  const maxWeeklyValue = Math.max(
    weeklyTargetCalories,
    ...weeklyDays.map((day) => day.caloriesConsumed ?? 0),
    1,
  );

  return (
    <section
      aria-label="Daily balance and this week's calories"
      className="rounded-2xl border border-border/70 bg-card p-4 sm:p-5"
    >
      <div className="flex items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Daily balance
          </p>
          <div className="mt-2 flex items-baseline gap-1.5">
            <NumberTicker
              value={calorieRemaining}
              className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl"
            />
            <span className="text-xs font-medium text-muted-foreground">
              kcal
            </span>
          </div>
          <p
            className={cn(
              "mt-1 text-xs",
              isOver
                ? "font-medium text-rose-600 dark:text-rose-400"
                : "text-muted-foreground",
            )}
          >
            {!hasTarget
              ? "No target set"
              : isOver
                ? "over your daily target"
                : "remaining today"}
          </p>
          {plannedCalories > 0 && (
            <p className="mt-0.5 text-[11px] font-medium tabular-nums text-muted-foreground">
              +{plannedCalories.toLocaleString()} kcal planned
            </p>
          )}
        </div>
        <CalorieRing consumed={caloriesConsumed} target={caloriesTarget} />
      </div>

      {/* Compact summary on phones; detailed breakdown from tablet up. */}
      <div className="mt-3 flex items-center gap-3 border-t border-border/60 pt-3 text-[11px] text-muted-foreground sm:hidden">
        <span>
          <span className="font-semibold text-foreground">
            {completedMeals}/{totalMeals}
          </span>{" "}
          meals
        </span>
        <span aria-hidden="true" className="text-border">
          ·
        </span>
        <span>
          <span className="font-semibold text-foreground">
            {exerciseCompleted}/{exerciseTotal}
          </span>{" "}
          exercise
          {exerciseTotal > 0 ? ` · ${exerciseDuration} min` : ""}
        </span>
      </div>

      <div className="mt-4 hidden grid-cols-2 gap-3 border-t border-border/60 pt-3.5 sm:mt-5 sm:grid sm:gap-4 sm:pt-4">
        <div className="min-w-0">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Meals
            </span>
            <span className="text-xs font-medium tabular-nums text-muted-foreground">
              {completedMeals}/{totalMeals}
            </span>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {mealTypeOrder.map((type) => {
              const slot = mealsByType[type];
              const allCompleted = slot.total > 0 && slot.completed === slot.total;
              const hasEntries = slot.total > 0;
              return (
                <span
                  key={type}
                  title={`${type}: ${slot.completed}/${slot.total}`}
                  className={cn(
                    "flex h-5 items-center gap-1 rounded-md px-1.5 text-[10px] font-semibold",
                    allCompleted
                      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : hasEntries
                        ? "bg-amber-500/10 text-amber-700 dark:text-amber-300"
                        : "bg-muted text-muted-foreground/70",
                  )}
                >
                  {type.charAt(0)}
                  <span className="tabular-nums">
                    {slot.total ? `${slot.completed}/${slot.total}` : "–"}
                  </span>
                </span>
              );
            })}
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Exercise
            </span>
            <span className="text-xs font-medium tabular-nums text-muted-foreground">
              {exerciseCompleted}/{exerciseTotal}
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
              style={{ width: `${Math.min(exerciseProgress, 100)}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground">
            {exerciseTotal > 0
              ? `${exerciseDuration} min planned · ${Math.round(exerciseProgress)}%`
              : "No sessions scheduled"}
          </p>
        </div>
      </div>

      {/* Weekly calories — simplified bars on phones, detailed strip on larger screens. */}
      <div className="mt-4 border-t border-border/60 pt-3.5 sm:mt-5 sm:pt-4">
        <div className="flex items-baseline justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground sm:text-[11px]">
              This week
            </p>
            <h2 className="mt-1 hidden font-heading text-lg font-semibold tracking-tight sm:block">
              Daily calories
            </h2>
          </div>
          <span className="shrink-0 text-[10px] tabular-nums text-muted-foreground sm:text-[11px]">
            Target {weeklyTargetCalories.toLocaleString()} kcal
          </span>
        </div>

        <div className="mt-3 grid grid-cols-7 gap-1 sm:mt-4 sm:gap-2">
          {weeklyDays.map((day) => {
            const value = day.caloriesConsumed ?? 0;
            const height =
              value > 0
                ? Math.max(6, Math.round((value / maxWeeklyValue) * 100))
                : 3;
            const isSelected = day.date === selectedDateKey;
            const isOver =
              weeklyTargetCalories > 0 && value > weeklyTargetCalories;
            return (
              <div
                key={day.date}
                className="flex min-w-0 flex-col items-center gap-1"
              >
                <span
                  className={cn(
                    "hidden text-[10px] tabular-nums text-muted-foreground sm:block",
                    isSelected && "font-medium text-foreground",
                  )}
                >
                  {value > 0 ? Math.round(value).toLocaleString() : "–"}
                </span>
                <div
                  className="relative flex h-10 w-full items-end justify-center rounded-md bg-muted/50 sm:h-16"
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
      </div>
    </section>
  );
}
