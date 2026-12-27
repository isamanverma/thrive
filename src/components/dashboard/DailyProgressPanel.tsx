"use client";

import { CalorieRing } from "./CalorieRing";
import { NumberTicker } from "@/components/magicui/number-ticker";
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

  return (
    <section className="rounded-2xl border border-border/70 bg-card p-4 sm:p-5">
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

      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border/60 pt-3.5 sm:mt-5 sm:gap-4 sm:pt-4">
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
    </section>
  );
}
