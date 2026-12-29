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
      <div className="grid min-h-0 flex-1 grid-cols-[88px_minmax(0,1fr)] sm:grid-cols-[112px_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-1.5 border-r border-border/50 px-2 py-1 sm:px-2.5">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="flex size-7 shrink-0 items-center justify-center rounded-full border border-primary/25 bg-primary/10 text-primary"
            >
              <Dumbbell className="size-3.5" />
            </span>
            <h2 className="truncate text-[13px] font-semibold leading-tight tracking-tight">
              Workout
            </h2>
          </div>
          <div className="min-w-0 pl-0.5">
            <p className="text-[9px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              {weekdayLabel}
            </p>
            <p
              className={cn(
                "mt-0.5 flex items-center gap-1 text-[11px] tabular-nums text-muted-foreground",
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

        <div className="min-w-0 py-1 pl-3 sm:pl-4">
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
            <div className="grid gap-2.5 sm:grid-cols-2">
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
