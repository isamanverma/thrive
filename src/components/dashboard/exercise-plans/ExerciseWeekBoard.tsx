"use client";

import type { ExercisePlanItemView, ExercisePlanView } from "@/lib/exercisePlans";
import { EXERCISE_MEDIA_ATTRIBUTION, type ExerciseSummary } from "@/lib/exerciseTypes";
import { parseDateKey } from "@/lib/mealDate";
import { cn } from "@/lib/utils";

import type { ExerciseWeekStats } from "./exerciseWeekStats";
import { ExerciseItemCard } from "./ExerciseItemCard";

export interface ExerciseWeekBoardProps {
  plan: ExercisePlanView;
  stats: ExerciseWeekStats;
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
  plan,
  stats,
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
      <div className="min-h-0 flex-1 overflow-auto overscroll-contain pb-1 [scrollbar-width:thin]">
        <div
          className="flex h-full min-h-[420px] flex-col"
          style={{
            minWidth: `${Math.max(720, stats.days.length * 140)}px`,
          }}
        >
          <div
            className="grid gap-x-1.5"
            style={{
              gridTemplateColumns: `repeat(${stats.days.length}, minmax(0, 1fr))`,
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
              return (
                <button
                  key={day.dateKey}
                  type="button"
                  onClick={() => onOpenDay(day.dateKey)}
                  title={`Open ${weekday} ${date.getUTCDate()} in day view`}
                  className={cn(
                    "group/day rounded-xl px-1 py-1.5 text-center transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 motion-reduce:transition-none",
                    isToday
                      ? "bg-primary/10 text-primary"
                      : isSelected
                        ? "text-primary"
                        : "text-foreground hover:bg-muted/50",
                  )}
                >
                  <div className="text-[11px] font-medium opacity-75">
                    {weekday}
                  </div>
                  <div className="mt-0.5 text-base font-bold leading-none tabular-nums sm:text-lg">
                    {date.getUTCDate()}
                  </div>
                  <div className="mt-1 text-[10px] tabular-nums opacity-70">
                    {day.count > 0 ? `${day.done}/${day.count}` : "Rest"}
                  </div>
                </button>
              );
            })}
          </div>

          <div
            className="mt-1.5 grid min-h-0 flex-1 gap-1.5"
            style={{
              gridTemplateColumns: `repeat(${stats.days.length}, minmax(0, 1fr))`,
            }}
          >
            {stats.days.map((day) => {
              const isToday = day.dateKey === todayKey;
              return (
                <div
                  key={day.dateKey}
                  className={cn(
                    "flex min-h-0 min-w-0 flex-col gap-1.5 rounded-xl border border-border/50 bg-muted/[0.12] p-1.5",
                    isToday && "border-primary/25 bg-primary/[0.04]",
                  )}
                >
                  {day.items.length === 0 ? (
                    <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-border/70 text-[11px] text-muted-foreground">
                      Rest day
                    </div>
                  ) : (
                    day.items.map((item) => {
                      const completed = isDone(item, day.dateKey);
                      return (
                        <ExerciseItemCard
                          key={item.id}
                          compact
                          item={item}
                          dateKey={day.dateKey}
                          completed={completed}
                          busy={busyItemId === item.id}
                          onToggle={() =>
                            onToggleItem(
                              plan.id,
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
              );
            })}
          </div>
        </div>
      </div>

      <p className="shrink-0 pt-2 text-[10px] leading-relaxed text-muted-foreground">
        Click a day header to open its session. Exercise media{" "}
        {EXERCISE_MEDIA_ATTRIBUTION}.
      </p>
    </div>
  );
}
