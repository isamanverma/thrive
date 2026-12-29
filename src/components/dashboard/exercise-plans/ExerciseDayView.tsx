"use client";

import { CheckCircle2, Dumbbell, Moon } from "lucide-react";

import { DAY_LABELS } from "@/lib/exercisePlans";
import type { ExercisePlanItemView } from "@/lib/exercisePlans";
import type { ExerciseSummary } from "@/lib/exerciseTypes";
import { parseDateKey } from "@/lib/mealDate";
import { cn } from "@/lib/utils";

import { ExerciseItemCard } from "./ExerciseItemCard";

export interface ExerciseDayViewProps {
  items: ExercisePlanItemView[];
  planNames?: Record<string, string>;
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
  items: allItems,
  planNames,
  dateKey,
  dayOfWeek,
  isToday,
  busyItemId,
  onToggleItem,
  onOpenExercise,
}: ExerciseDayViewProps) {
  const items = allItems
    .filter((item) => item.dayOfWeek === dayOfWeek)
    .sort((a, b) => a.order - b.order);
  const rows: ExercisePlanItemView[][] = [];
  for (let index = 0; index < items.length; index += 2) {
    rows.push(items.slice(index, index + 2));
  }
  const isDone = (item: ExercisePlanItemView) =>
    item.completedDates?.includes(dateKey) ?? false;
  const done = items.filter(isDone).length;
  const allDone = items.length > 0 && done === items.length;
  const date = parseDateKey(dateKey);
  const weekdayLabel = isToday
    ? "Today"
    : date.toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-5">
      <section aria-label="Selected day workout" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-full border border-primary/25 bg-primary/10 text-primary"
            >
              <Dumbbell className="size-4" />
            </span>
            <div className="min-w-0">
              <h2 className="font-heading text-lg font-semibold tracking-tight">
                Workout
              </h2>
              <p
                className={cn(
                  "mt-0.5 flex items-center gap-1.5 text-xs tabular-nums text-muted-foreground",
                  allDone && "font-medium text-emerald-600 dark:text-emerald-400",
                )}
              >
                <span className="font-medium uppercase tracking-[0.12em]">
                  {weekdayLabel}
                </span>
                <span aria-hidden="true">·</span>
                {allDone && (
                  <CheckCircle2 className="size-3.5" aria-hidden="true" />
                )}
                {items.length > 0
                  ? `${done} of ${items.length} done`
                  : "No exercises"}
              </p>
            </div>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-dashed border-border/70 bg-card/50 px-6 text-center">
            <Moon className="size-5 text-muted-foreground" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium">Rest day</p>
            <p className="mt-1 max-w-xs text-xs text-muted-foreground">
              Nothing scheduled for {DAY_LABELS[dayOfWeek]}. Manage plans to
              change your week.
            </p>
          </div>
        ) : (
          <div className="@container">
            <div className="flex flex-col gap-4">
              {rows.map((row, rowIndex) => (
                <div
                  key={`row-${rowIndex}`}
                  className={cn(
                    "flex flex-col gap-4 @3xl:flex-row",
                    rowIndex % 2 === 1 && "@3xl:flex-row-reverse",
                  )}
                >
                  {row.map((item, itemIndex) => {
                    const completed = isDone(item);
                    return (
                      <div
                        key={item.id}
                        className={cn(
                          "min-w-0 @3xl:flex-1",
                          row.length === 1 && "@3xl:max-w-[calc(50%-0.5rem)]",
                        )}
                      >
                        <ExerciseItemCard
                          item={item}
                          dateKey={dateKey}
                          completed={completed}
                          planName={planNames?.[item.planId]}
                          step={rowIndex * 2 + itemIndex + 1}
                          busy={busyItemId === item.id}
                          onToggle={() =>
                            onToggleItem(
                              item.planId,
                              item.id,
                              !completed,
                              dateKey,
                            )
                          }
                          onOpen={onOpenExercise}
                        />
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

    </div>
  );
}
