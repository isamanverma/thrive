"use client";

import { CheckCircle2, Dumbbell, Moon } from "lucide-react";

import { DAY_LABELS, DAY_NAMES } from "@/lib/exercisePlans";
import type { ExercisePlanItemView } from "@/lib/exercisePlans";
import { EXERCISE_MEDIA_ATTRIBUTION, type ExerciseSummary } from "@/lib/exerciseTypes";
import { parseDateKey } from "@/lib/mealDate";
import { cn } from "@/lib/utils";

import { ExerciseItemCard } from "./ExerciseItemCard";
import type { ExerciseWeekStats } from "./exerciseWeekStats";

export interface ExerciseDayViewProps {
  items: ExercisePlanItemView[];
  planNames?: Record<string, string>;
  dateKey: string;
  dayOfWeek: number;
  isToday: boolean;
  todayKey: string;
  weekStats: ExerciseWeekStats;
  busyItemId: string | null;
  onSelectDay: (dateKey: string) => void;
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
  todayKey,
  weekStats,
  busyItemId,
  onSelectDay,
  onToggleItem,
  onOpenExercise,
}: ExerciseDayViewProps) {
  const items = allItems.filter((item) => item.dayOfWeek === dayOfWeek);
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

      <section aria-label="This week" className="space-y-3">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-heading text-sm font-semibold tracking-tight">
            This week
          </h3>
          <p className="text-[11px] text-muted-foreground">
            Tap a day to view its session
          </p>
        </div>
        <div className="grid gap-2 [grid-template-columns:repeat(auto-fill,minmax(120px,1fr))]">
          {weekStats.days.map((day) => {
            const selected = day.dateKey === dateKey;
            const isDayToday = day.dateKey === todayKey;
            const allDayDone = day.count > 0 && day.done === day.count;
            const pct =
              day.count > 0 ? Math.round((day.done / day.count) * 100) : 0;
            return (
              <button
                key={day.dateKey}
                type="button"
                onClick={() => onSelectDay(day.dateKey)}
                aria-pressed={selected}
                aria-label={`${DAY_LABELS[day.dayOfWeek]} ${
                  day.count > 0
                    ? `${day.done} of ${day.count} exercises done`
                    : "rest day"
                }`}
                className={cn(
                  "rounded-xl border border-border/60 bg-card p-3 text-left transition-colors hover:border-primary/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                  selected && "border-primary/50 bg-primary/[0.04]",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "text-xs font-medium",
                      isDayToday && "text-primary",
                    )}
                  >
                    {DAY_NAMES[day.dayOfWeek]}
                  </span>
                  <span className="text-xs tabular-nums text-muted-foreground">
                    {parseDateKey(day.dateKey).getUTCDate()}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between gap-2 text-[11px] tabular-nums text-muted-foreground">
                  <span className="font-medium text-foreground/80">
                    {day.count > 0 ? `${day.done} of ${day.count}` : "Rest"}
                  </span>
                  {allDayDone && (
                    <CheckCircle2
                      className="size-3.5 text-emerald-500"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                  <span
                    className={cn(
                      "block h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none",
                      day.count === 0
                        ? "bg-transparent"
                        : allDayDone
                          ? "bg-emerald-500"
                          : "bg-primary",
                    )}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <p className="text-[10px] leading-relaxed text-muted-foreground">
        Exercise media {EXERCISE_MEDIA_ATTRIBUTION}.
      </p>
    </div>
  );
}
