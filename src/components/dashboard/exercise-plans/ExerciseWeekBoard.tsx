"use client";

import { CheckCircle2 } from "lucide-react";

import type { ExercisePlanItemView } from "@/lib/exercisePlans";
import { EXERCISE_MEDIA_ATTRIBUTION, type ExerciseSummary } from "@/lib/exerciseTypes";
import { parseDateKey } from "@/lib/mealDate";
import { cn } from "@/lib/utils";

import type { ExerciseWeekStats } from "./exerciseWeekStats";
import { ExerciseItemCard } from "./ExerciseItemCard";

export interface ExerciseWeekBoardProps {
  stats: ExerciseWeekStats;
  planNames?: Record<string, string>;
  todayKey: string;
  selectedDateKey: string;
  busyItemId: string | null;
  onToggleItem: (
    planId: string,
    itemId: string,
    completed: boolean,
    dateKey: string,
  ) => void;
  onOpenExercise: (exercise: ExerciseSummary) => void;
  onOpenDay: (dateKey: string) => void;
}

export function ExerciseWeekBoard({
  stats,
  planNames,
  todayKey,
  selectedDateKey,
  busyItemId,
  onToggleItem,
  onOpenExercise,
  onOpenDay,
}: ExerciseWeekBoardProps) {
  const isDone = (item: ExercisePlanItemView, dateKey: string) =>
    item.completedDates?.includes(dateKey) ?? false;

  return (
    <div className="flex h-full min-h-0 w-full flex-col">
      <div className="min-h-0 flex-1 overflow-auto overscroll-contain pb-4 [scrollbar-width:thin]">
        <div
          className="grid items-start gap-3"
          style={{
            gridTemplateColumns: `repeat(${stats.days.length}, minmax(156px, 1fr))`,
            minWidth: `${stats.days.length * 156 + (stats.days.length - 1) * 12}px`,
          }}
        >
          {stats.days.map((day) => {
            const date = parseDateKey(day.dateKey);
            const isToday = day.dateKey === todayKey;
            const isSelected = day.dateKey === selectedDateKey;
            const weekday = date.toLocaleDateString("en-US", {
              weekday: "short",
              timeZone: "UTC",
            });
            const allDone = day.count > 0 && day.done === day.count;
            return (
              <section key={day.dateKey} className="min-w-0">
                <button
                  type="button"
                  onClick={() => onOpenDay(day.dateKey)}
                  title={`Open ${weekday} ${date.getUTCDate()} in day view`}
                  className={cn(
                    "mb-2 w-full rounded-xl px-2 py-2 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                    isToday
                      ? "bg-primary/10 text-primary"
                      : isSelected
                        ? "bg-muted/60 text-primary"
                        : "text-foreground hover:bg-muted/50",
                  )}
                >
                  <div className="text-[11px] font-medium opacity-75">
                    {weekday}
                  </div>
                  <div className="mt-0.5 text-lg font-bold leading-none tabular-nums">
                    {date.getUTCDate()}
                  </div>
                  <div
                    className={cn(
                      "mt-1 flex items-center justify-center gap-1 text-[10px] tabular-nums text-muted-foreground",
                      isToday && "text-primary/80",
                      allDone && "font-medium text-emerald-600 dark:text-emerald-400",
                    )}
                  >
                    {allDone && (
                      <CheckCircle2 className="size-3" aria-hidden="true" />
                    )}
                    {day.count > 0
                      ? `${day.done} of ${day.count} done`
                      : "Rest day"}
                  </div>
                </button>

                <div className="flex flex-col gap-2">
                  {day.items.length === 0 ? (
                    <div className="flex min-h-[96px] items-center justify-center rounded-2xl border border-dashed border-border/70 text-xs text-muted-foreground">
                      Rest day
                    </div>
                  ) : (
                    day.items.map((item, itemIndex) => {
                      const completed = isDone(item, day.dateKey);
                      return (
                        <ExerciseItemCard
                          key={item.id}
                          variant="week"
                          item={item}
                          dateKey={day.dateKey}
                          completed={completed}
                          planName={planNames?.[item.planId]}
                          step={itemIndex + 1}
                          busy={busyItemId === item.id}
                          onToggle={() =>
                            onToggleItem(
                              item.planId,
                              item.id,
                              !completed,
                              day.dateKey,
                            )
                          }
                          onOpen={onOpenExercise}
                        />
                      );
                    })
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>

      <p className="shrink-0 pt-2 text-[10px] leading-relaxed text-muted-foreground">
        Click a date to open its day. Exercise media{" "}
        {EXERCISE_MEDIA_ATTRIBUTION}.
      </p>
    </div>
  );
}
