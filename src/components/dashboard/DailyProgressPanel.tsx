"use client";

import {
  Check,
  Coffee,
  Cookie,
  Utensils,
  UtensilsCrossed,
} from "lucide-react";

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
  exerciseSkipped?: number;
  exerciseScheduledTotal?: number;
  exerciseActivityCount?: number;
  exerciseExtraActivityCount?: number;
  exerciseDurationLabel?: string;
  weeklyDays: WeeklyDayData[];
  weeklyTargetCalories: number;
  selectedDateKey: string;
}

const mealTypeOrder = ["Breakfast", "Lunch", "Snack", "Dinner"] as const;

const mealIcons = {
  Breakfast: Coffee,
  Lunch: UtensilsCrossed,
  Snack: Cookie,
  Dinner: Utensils,
} as const;

const cellClass = "flex min-w-0 flex-col p-4 sm:p-5 xl:py-5";

export function DailyProgressPanel({
  caloriesConsumed,
  caloriesTarget,
  plannedCalories = 0,
  meals,
  exerciseDuration,
  exerciseCompleted,
  exerciseTotal,
  exerciseSkipped = 0,
  exerciseScheduledTotal,
  exerciseActivityCount = 0,
  exerciseExtraActivityCount = 0,
  exerciseDurationLabel = "planned",
  weeklyDays,
  weeklyTargetCalories,
  selectedDateKey,
}: DailyProgressPanelProps) {
  const completedMeals = meals.filter((m) => m.completed).length;
  const totalMeals = meals.length;
  const allMealsCompleted = totalMeals > 0 && completedMeals === totalMeals;
  const hasEatenMeals = completedMeals > 0;

  const exerciseProgress =
    exerciseTotal > 0 ? (exerciseCompleted / exerciseTotal) * 100 : 0;
  const exercisePercent = Math.round(exerciseProgress);
  const allExerciseComplete =
    exerciseTotal > 0 && exerciseCompleted === exerciseTotal;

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

  const mealsFooter =
    totalMeals === 0
      ? "Nothing logged yet"
      : allMealsCompleted
        ? "All meals eaten"
        : completedMeals === 0
          ? `${totalMeals} ${totalMeals === 1 ? "meal" : "meals"} planned`
          : `${completedMeals} eaten · ${totalMeals - completedMeals} planned`;

  const exerciseFooter =
    exerciseTotal === 0
      ? "No sessions scheduled"
      : allExerciseComplete
        ? "All sessions complete"
        : `${exerciseCompleted} of ${exerciseTotal} sessions done`;
  const scheduledCount = exerciseScheduledTotal ?? exerciseTotal;
  const activityFooter =
    exerciseActivityCount > 0
      ? `${exerciseActivityCount} ${exerciseActivityCount === 1 ? "activity" : "activities"} logged${
          exerciseSkipped > 0
            ? ` · ${exerciseSkipped} skipped`
            : scheduledCount > 0 && exerciseExtraActivityCount > 0
              ? " · extra"
              : ""
        }`
      : null;
  const resolvedExerciseFooter =
    scheduledCount === 0 && activityFooter
      ? activityFooter
      : exerciseSkipped > 0 && activityFooter
        ? `${activityFooter}`
        : exerciseActivityCount > 0 && exerciseExtraActivityCount > 0
          ? `${exerciseFooter} · ${activityFooter}`
          : exerciseTotal > 0
            ? exerciseFooter
            : (activityFooter ?? exerciseFooter);

  return (
    <section
      aria-label="Daily balance, meals, exercise and this week's calories"
      className="rounded-2xl border border-border/70 bg-card"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,0.95fr)_minmax(0,0.95fr)_minmax(0,1.3fr)]">
        {/* Daily balance */}
        <div className={cn(cellClass, "xl:pr-5")}>
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Daily balance
              </p>
              <div className="mt-2 flex items-baseline gap-1.5">
                <NumberTicker
                  value={calorieRemaining}
                  className="font-heading text-3xl font-semibold tracking-tight xl:text-4xl"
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
        </div>

        {/* Meals: per-slot checklist */}
        <div
          className={cn(
            cellClass,
            "border-t border-border/60 sm:border-l sm:border-t-0 xl:pr-5",
          )}
        >
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Meals
            </span>
            <span
              className={cn(
                "inline-flex h-5 items-center rounded-md px-1.5 text-[10px] font-semibold tabular-nums",
                allMealsCompleted
                  ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                  : hasEatenMeals
                    ? "bg-amber-500/10 text-amber-700 dark:text-amber-300"
                    : "bg-muted text-muted-foreground",
              )}
            >
              {completedMeals}/{totalMeals}
            </span>
          </div>

          <div className="mt-3 grid grid-cols-4 gap-1.5">
            {mealTypeOrder.map((type) => {
              const slot = mealsByType[type];
              const allCompleted =
                slot.total > 0 && slot.completed === slot.total;
              const hasEntries = slot.total > 0;
              const SlotIcon = mealIcons[type];
              return (
                <div
                  key={type}
                  title={`${type}: ${slot.total ? `${slot.completed}/${slot.total} eaten` : "not logged"}`}
                  aria-label={`${type}: ${slot.total ? `${slot.completed} of ${slot.total} eaten` : "not logged"}`}
                  className={cn(
                    "flex flex-col items-center rounded-xl border px-0.5 pb-2 pt-2.5 transition-colors",
                    allCompleted
                      ? "border-emerald-500/25 bg-emerald-500/[0.07]"
                      : hasEntries
                        ? "border-amber-500/30 bg-amber-500/[0.07]"
                        : "border-dashed border-border/70 bg-muted/20",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-full border",
                      allCompleted
                        ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        : hasEntries
                          ? "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                          : "border-border/70 bg-background text-muted-foreground/70",
                    )}
                  >
                    {allCompleted ? (
                      <Check className="size-3.5" strokeWidth={2.5} />
                    ) : (
                      <SlotIcon className="size-3.5" />
                    )}
                  </span>
                  <span
                    className={cn(
                      "mt-1.5 text-[9px] font-semibold uppercase leading-none tracking-[0.12em] text-muted-foreground",
                      allCompleted && "text-emerald-700 dark:text-emerald-300",
                    )}
                  >
                    {type.charAt(0)}
                  </span>
                  <span
                    className={cn(
                      "mt-1 text-[11px] font-semibold leading-none tabular-nums",
                      allCompleted
                        ? "text-emerald-700 dark:text-emerald-300"
                        : hasEntries
                          ? "text-amber-700 dark:text-amber-300"
                          : "text-muted-foreground/70",
                    )}
                  >
                    {slot.total ? `${slot.completed}/${slot.total}` : "–"}
                  </span>
                </div>
              );
            })}
          </div>

          <p className="mt-auto pt-3 text-[10px] text-muted-foreground">
            {mealsFooter}
          </p>
        </div>

        {/* Exercise: completion meter */}
        <div
          className={cn(
            cellClass,
            "border-t border-border/60 sm:p-5 xl:border-l xl:border-t-0 xl:pr-5",
          )}
        >
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Exercise
            </span>
            <span
              className={cn(
                "inline-flex h-5 items-center rounded-md px-1.5 text-[10px] font-semibold tabular-nums",
                allExerciseComplete
                  ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                  : exerciseCompleted > 0
                    ? "bg-primary/10 text-primary"
                    : "bg-muted text-muted-foreground",
              )}
            >
              {exerciseCompleted}/{exerciseTotal}
            </span>
          </div>

          <div className="mt-3 flex items-end justify-between gap-2">
            <div>
              <p className="font-heading text-2xl font-semibold leading-none tracking-tight tabular-nums xl:text-[28px]">
                {exercisePercent}
                <span className="text-sm font-medium text-muted-foreground">
                  %
                </span>
              </p>
              <p className="mt-1.5 text-[10px] text-muted-foreground">
                complete
              </p>
            </div>
            <div className="text-right">
              <p className="text-base font-semibold leading-none tabular-nums">
                {exerciseDuration}
                <span className="ml-0.5 text-[11px] font-medium text-muted-foreground">
                  min
                </span>
              </p>
              <p className="mt-1.5 text-[10px] text-muted-foreground">
                {exerciseDurationLabel}
              </p>
            </div>
          </div>

          <div className="mt-auto pt-3">
            {exerciseTotal > 0 && exerciseTotal <= 8 ? (
              <div
                className="flex gap-1"
                role="img"
                aria-label={`${exerciseCompleted} of ${exerciseTotal} sessions complete`}
              >
                {Array.from({ length: exerciseTotal }).map((_, index) => (
                  <span
                    key={index}
                    className={cn(
                      "h-2 flex-1 rounded-full transition-colors",
                      index < exerciseCompleted ? "bg-primary" : "bg-muted",
                    )}
                  />
                ))}
              </div>
            ) : (
              <div
                className="h-2 w-full overflow-hidden rounded-full bg-muted"
                role="img"
                aria-label={`${exerciseCompleted} of ${exerciseTotal} sessions complete`}
              >
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
                  style={{ width: `${Math.min(exerciseProgress, 100)}%` }}
                />
              </div>
            )}
            <p className="mt-2 text-[10px] text-muted-foreground">
              {resolvedExerciseFooter}
            </p>
          </div>
        </div>

        {/* Weekly calories */}
        <div
          className={cn(
            cellClass,
            "border-t border-border/60 sm:border-l sm:p-5 xl:border-t-0 xl:pl-5",
          )}
        >
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              This week
            </p>
            <span className="shrink-0 text-[10px] tabular-nums text-muted-foreground sm:text-[11px]">
              Target {weeklyTargetCalories.toLocaleString()} kcal
            </span>
          </div>
          <h2 className="mt-1 font-heading text-sm font-semibold tracking-tight sm:text-base">
            Daily calories
          </h2>

          <div className="mt-2.5 grid grid-cols-7 gap-1 sm:mt-3 sm:gap-1.5">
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
                      "text-[9px] tabular-nums leading-none text-muted-foreground sm:text-[10px]",
                      isSelected && "font-medium text-foreground",
                    )}
                  >
                    {value > 0 ? Math.round(value).toLocaleString() : "–"}
                  </span>
                  <div
                    className="relative flex h-11 w-full items-end justify-center rounded-md bg-muted/50 sm:h-14 xl:h-12"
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
                      "text-[9px] font-medium leading-none sm:text-[10px]",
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
      </div>
    </section>
  );
}
