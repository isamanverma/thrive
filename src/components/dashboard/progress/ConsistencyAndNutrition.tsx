"use client";

import Link from "next/link";
import { Activity, Dumbbell, Flame } from "lucide-react";

import { ExerciseActivityCard } from "@/components/dashboard/ExerciseActivityCard";
import { formatNumber, formatShortDate } from "@/lib/format";
import { MACRO_COLORS, STATUS_COLORS } from "@/lib/macroColors";
import type { ExerciseActivityView } from "@/lib/exerciseActivities";
import type {
  ProgressConsistencySummary,
  ProgressNutritionSummary,
  ProgressWorkoutSummary,
} from "@/lib/progress";
import { cn } from "@/lib/utils";

interface ConsistencyAndNutritionProps {
  todayKey: string;
  consistency: ProgressConsistencySummary;
  nutrition: ProgressNutritionSummary;
  workouts: ProgressWorkoutSummary;
  activities?: ExerciseActivityView[];
}

function clampPercent(value: number): number {
  return Math.max(0, Math.min(100, value));
}

/** Consistency calendar + today's nutrition cards. */
export function ConsistencyAndNutrition({
  todayKey,
  consistency,
  nutrition,
  workouts,
  activities = [],
}: ConsistencyAndNutritionProps) {
  const caloriePct =
    nutrition.caloriesTarget > 0
      ? Math.round(
          (nutrition.caloriesConsumed / nutrition.caloriesTarget) * 100,
        )
      : 0;

  const macroRows = [
    {
      label: "Protein",
      value: nutrition.macros.protein,
      target: nutrition.targets.protein,
      unit: "g",
      barClass: MACRO_COLORS.protein.bg,
    },
    {
      label: "Carbs",
      value: nutrition.macros.carbs,
      target: nutrition.targets.carbs,
      unit: "g",
      barClass: MACRO_COLORS.carbs.bg,
    },
    {
      label: "Fat",
      value: nutrition.macros.fat,
      target: nutrition.targets.fat,
      unit: "g",
      barClass: MACRO_COLORS.fat.bg,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-12">
      <section className="h-full rounded-2xl border border-border/70 bg-card p-4 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-baseline gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Consistency
            </span>
            <h2 className="truncate font-heading text-lg font-semibold tracking-tight">
              {consistency.activeDays} active{" "}
              {consistency.activeDays === 1 ? "day" : "days"}
            </h2>
            <span className="hidden text-[11px] text-muted-foreground sm:inline">
              last {consistency.totalDays} days
            </span>
          </div>
          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium",
              STATUS_COLORS.good.softBg,
              STATUS_COLORS.good.text,
            )}
          >
            <Flame className="size-3.5" />
            {consistency.streakDays}-day streak
          </span>
        </div>

        <div className="mt-3 grid gap-4 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
          <div
            className="grid w-fit grid-cols-10 gap-1.5"
            role="img"
            aria-label={`Activity over the last ${consistency.totalDays} days: ${consistency.activeDays} active days and ${consistency.totalDays - consistency.activeDays} rest days`}
          >
            {consistency.days.map((day) => (
              <span
                key={day.date}
                title={`${formatShortDate(day.date)}: ${day.active ? "active" : "rest day"}`}
                className={cn(
                  "size-3 rounded-full",
                  day.active ? "bg-primary/80" : "bg-muted",
                  day.date === todayKey &&
                    "ring-1 ring-primary/40 ring-offset-1 ring-offset-card",
                )}
              />
            ))}
          </div>

          <div className="border-t border-border/60 pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
            <div className="flex items-baseline justify-between gap-3">
              <span className="flex min-w-0 items-center gap-2 text-sm font-medium">
                <Dumbbell
                  className={cn("size-4 shrink-0", MACRO_COLORS.protein.text)}
                />
                <span className="truncate">
                  {workouts.planName ?? "No active plan"}
                </span>
              </span>
              <span className="shrink-0 text-xs font-medium tabular-nums text-muted-foreground">
                {workouts.total > 0
                  ? `${workouts.completed} of ${workouts.total}`
                  : "—"}
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-500 ease-out",
                  MACRO_COLORS.protein.bg,
                )}
                style={{
                  width: `${clampPercent(workouts.progress)}%`,
                }}
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
              <span>
                {!workouts.planId && workouts.activitiesLogged === 0
                  ? "Set up a plan to track workouts."
                  : workouts.total === 0 && workouts.activitiesLogged === 0
                    ? "No exercises in this plan yet."
                    : workouts.remaining === 0
                      ? workouts.activitiesLogged > 0
                        ? `All sessions complete · ${workouts.activitiesLogged} ${workouts.activitiesLogged === 1 ? "activity" : "activities"} logged`
                        : "All sessions complete."
                      : `${workouts.remaining} session${workouts.remaining === 1 ? "" : "s"} left${
                          workouts.activitiesLogged > 0
                            ? ` · ${workouts.activitiesLogged} ${workouts.activitiesLogged === 1 ? "activity" : "activities"} logged`
                            : ""
                        }`}
              </span>
              <Link
                href="/dashboard/exercise-plans"
                className="shrink-0 font-semibold text-primary underline-offset-4 hover:underline"
              >
                {workouts.planId ? "View plan" : "Set up plan"}
              </Link>
            </div>
            {activities.length > 0 && (
              <div className="mt-3 space-y-1.5 border-t border-border/60 pt-2.5">
                <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  <Activity className="size-3" aria-hidden="true" />
                  Logged activity
                </p>
                {activities.slice(0, 3).map((activity) => (
                  <ExerciseActivityCard
                    key={activity.id}
                    activity={activity}
                    compact
                    showDate
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="h-full rounded-2xl border border-border/70 bg-card p-4 lg:col-span-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-baseline gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Nutrition
            </span>
            <h2 className="truncate font-heading text-lg font-semibold tracking-tight">
              Today&apos;s fuel
            </h2>
          </div>
          <span
            className={cn(
              "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium tabular-nums",
              MACRO_COLORS.calories.softBg,
              MACRO_COLORS.calories.text,
            )}
          >
            {caloriePct}% of goal
          </span>
        </div>

        <div className="mt-3 flex items-baseline gap-1.5">
          <span className="font-heading text-2xl font-semibold tracking-tight">
            {formatNumber(nutrition.caloriesConsumed)}
          </span>
          <span className="text-xs font-medium text-muted-foreground">
            / {formatNumber(nutrition.caloriesTarget)} kcal
          </span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-500 ease-out",
              MACRO_COLORS.calories.bg,
            )}
            style={{ width: `${clampPercent(caloriePct)}%` }}
          />
        </div>

        <div className="mt-3 grid grid-cols-3 gap-3 border-t border-border/60 pt-3">
          {macroRows.map((macro) => (
            <div key={macro.label} className="min-w-0">
              <span className="text-[11px] font-medium text-muted-foreground">
                {macro.label}
              </span>
              <p className="mt-0.5 text-sm font-semibold tabular-nums">
                {macro.value}
                <span className="text-[11px] font-normal text-muted-foreground">
                  /{macro.target}
                  {macro.unit}
                </span>
              </p>
              <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className={cn("h-full rounded-full", macro.barClass)}
                  style={{
                    width: `${clampPercent(
                      macro.target > 0
                        ? Math.round((macro.value / macro.target) * 100)
                        : 0,
                    )}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-muted-foreground">
          {nutrition.mealCount === 0
            ? "Nothing logged today yet."
            : `${nutrition.completedMealCount} of ${nutrition.mealCount} meal ${nutrition.mealCount === 1 ? "entry" : "entries"} eaten today.`}
          {nutrition.plannedCalories > 0 &&
            ` +${formatNumber(nutrition.plannedCalories)} kcal planned (not counted).`}
        </p>
      </section>
    </div>
  );
}
