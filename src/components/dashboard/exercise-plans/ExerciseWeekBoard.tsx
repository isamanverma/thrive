"use client";

import { CheckCircle2, ChevronRight } from "lucide-react";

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
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-4 pr-1 [scrollbar-width:thin]">
        <div className="divide-y divide-border/60">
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
                <div
                  key={day.dateKey}
                  className={cn(
                    "grid gap-4 px-1 py-5 sm:grid-cols-[140px_minmax(0,1fr)] sm:px-2",
                    isToday && "bg-primary/[0.03]",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => onOpenDay(day.dateKey)}
                    title={`Open ${weekday} ${date.getUTCDate()} in day view`}
                    className={cn(
                      "group flex min-w-0 items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:flex-col sm:items-start sm:gap-0.5 sm:px-1 sm:py-0",
                      isToday
                        ? "bg-primary/10 text-primary sm:bg-transparent"
                        : "hover:bg-muted/50 sm:px-1",
                      isSelected && !isToday && "text-primary",
                    )}
                  >
                    <span className="text-[11px] font-medium uppercase tracking-wide opacity-75 sm:text-xs sm:normal-case sm:tracking-normal">
                      {weekday}
                    </span>
                    <span className="text-xl font-bold leading-none tabular-nums sm:text-2xl">
                      {date.getUTCDate()}
                    </span>
                    <span
                      className={cn(
                        "flex items-center gap-1 text-[11px] tabular-nums text-muted-foreground sm:mt-1",
                        allDone && "font-medium text-emerald-600 dark:text-emerald-400",
                      )}
                    >
                      {allDone && (
                        <CheckCircle2 className="size-3" aria-hidden="true" />
                      )}
                      {day.count > 0
                        ? `${day.done} of ${day.count} done`
                        : "Rest day"}
                    </span>
                    <span className="ml-auto flex items-center gap-0.5 text-[11px] font-medium text-primary opacity-100 sm:mt-2 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100">
                      Open day
                      <ChevronRight className="size-3.5" aria-hidden="true" />
                    </span>
                  </button>

                  <div className="min-w-0">
                    {day.items.length === 0 ? (
                      <div className="flex min-h-[76px] items-center rounded-2xl border border-dashed border-border/70 px-4 text-sm text-muted-foreground">
                        Rest day
                      </div>
                    ) : (
                      <div className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(340px,1fr))]">
                        {day.items.map((item, itemIndex) => {
                          const completed = isDone(item, day.dateKey);
                          return (
                            <ExerciseItemCard
                              key={item.id}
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
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      <p className="shrink-0 pt-2 text-[10px] leading-relaxed text-muted-foreground">
        Click a day to open its session. Exercise media{" "}
        {EXERCISE_MEDIA_ATTRIBUTION}.
      </p>
    </div>
  );
}
