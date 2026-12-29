"use client";

import { CheckCircle2, Dumbbell, Moon } from "lucide-react";

import { DAY_LABELS } from "@/lib/exercisePlans";
import type { ExercisePlanItemView, ExercisePlanView } from "@/lib/exercisePlans";
import type { ExerciseSummary } from "@/lib/exerciseTypes";
import { parseDateKey } from "@/lib/mealDate";
import { cn } from "@/lib/utils";

import { ExerciseItemCard } from "./ExerciseItemCard";

export interface ExerciseDayViewProps {
  plan: ExercisePlanView;
  dateKey: string;
  dayOfWeek: number;
  isToday: boolean;
  busyItemId: string | null;
  onToggleItem: (
    planId: string,
    itemId: string,
    completed: boolean,
    dateKey: string,
  ) => void;
  onOpenExercise: (exercise: ExerciseSummary) => void;
}

export function ExerciseDayView({
  plan,
  dateKey,
  dayOfWeek,
  isToday,
  busyItemId,
  onToggleItem,
  onOpenExercise,
}: ExerciseDayViewProps) {
  const items = plan.items
    .filter((item) => item.dayOfWeek === dayOfWeek)
    .sort((a, b) => a.order - b.order);
  const isDone = (item: ExercisePlanItemView) =>
    item.completedDates?.includes(dateKey) ?? false;
  const done = items.filter(isDone).length;
  const allDone = items.length > 0 && done === items.length;
  const date = parseDateKey(dateKey);
  const weekdayLabel = isToday
    ? "Today"
    : date.toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });

  return (
    <div className="flex flex-1 flex-col">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[132px_minmax(0,1fr)] sm:gap-4">
        <div className="flex min-w-0 items-center gap-2.5 rounded-2xl border border-border/60 bg-card px-4 py-3 sm:flex-col sm:items-start sm:justify-start sm:rounded-none sm:border-0 sm:border-r sm:border-border/50 sm:bg-transparent sm:px-2.5 sm:py-1">
          <span
            aria-hidden="true"
            className="flex size-8 shrink-0 items-center justify-center rounded-full border border-primary/25 bg-primary/10 text-primary sm:size-7"
          >
            <Dumbbell className="size-4 sm:size-3.5" />
          </span>
          <div className="min-w-0 flex-1 sm:flex-none">
            <h2 className="text-[14px] font-semibold leading-tight tracking-tight sm:text-[13px]">
              Workout
            </h2>
            <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground sm:text-[9px]">
              {weekdayLabel}
            </p>
            <p
              className={cn(
                "mt-1 flex items-center gap-1 text-[11px] tabular-nums text-muted-foreground",
                allDone && "font-medium text-emerald-600 dark:text-emerald-400",
              )}
            >
              {allDone && (
                <CheckCircle2 className="size-3" aria-hidden="true" />
              )}
              {items.length > 0
                ? `${done} of ${items.length} done`
                : "No exercises"}
            </p>
          </div>
        </div>

        <div className="min-w-0 sm:pl-1">
          {items.length === 0 ? (
            <div className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-dashed border-border/70 bg-card/50 px-6 text-center">
              <Moon className="size-5 text-muted-foreground" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium">Rest day</p>
              <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                Nothing scheduled for {DAY_LABELS[dayOfWeek]} in {plan.name}.
                Use Edit plan to change your week.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(280px,1fr))]">
              {items.map((item) => {
                const completed = isDone(item);
                return (
                  <ExerciseItemCard
                    key={item.id}
                    item={item}
                    dateKey={dateKey}
                    completed={completed}
                    busy={busyItemId === item.id}
                    onToggle={() =>
                      onToggleItem(plan.id, item.id, !completed, dateKey)
                    }
                    onOpen={onOpenExercise}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
