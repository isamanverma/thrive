"use client";

import { Check } from "lucide-react";

import {
  DAY_LABELS,
  DAY_NAMES,
  exerciseWeekKeys,
  type ExercisePlanItemView,
  type ExercisePlanView,
} from "@/lib/exercisePlans";
import { parseDateKey } from "@/lib/mealDate";
import { cn } from "@/lib/utils";

function normalizeDay(dayOfWeek: number): number {
  if (!Number.isInteger(dayOfWeek)) return 0;
  return ((dayOfWeek % 7) + 7) % 7;
}

export interface ExerciseWeekNavProps {
  plan: ExercisePlanView;
  todayKey: string;
  selectedDay: number;
  onSelectDay: (dayOfWeek: number) => void;
}

/** Single place for week navigation: day, date, and a compact status marker. */
export function ExerciseWeekNav({
  plan,
  todayKey,
  selectedDay,
  onSelectDay,
}: ExerciseWeekNavProps) {
  const week = exerciseWeekKeys(todayKey);

  const dayStatus = week.dateKeys.map((dateKey, index) => {
    const items = plan.items.filter(
      (item) => normalizeDay(item.dayOfWeek) === index,
    );
    const done = items.filter((item: ExercisePlanItemView) =>
      item.completedDates?.includes(dateKey),
    ).length;
    return { count: items.length, done };
  });

  return (
    <aside className="min-w-0 rounded-2xl border border-border/70 bg-card p-2 lg:sticky lg:top-2">
      <p className="hidden px-2 pb-1 pt-1.5 text-xs font-medium text-muted-foreground lg:block">
        This week
      </p>
      <div
        role="group"
        aria-label="Choose a day in this week"
        className="grid grid-cols-7 gap-1 lg:flex lg:flex-col lg:gap-0.5"
      >
        {week.dateKeys.map((dateKey, index) => {
          const selected = index === selectedDay;
          const isToday = dateKey === todayKey;
          const date = parseDateKey(dateKey);
          const status = dayStatus[index];
          const allDone = status.count > 0 && status.done === status.count;
          const someDone = status.count > 0 && status.done > 0 && !allDone;
          return (
            <button
              key={dateKey}
              type="button"
              onClick={() => onSelectDay(index)}
              aria-pressed={selected}
              aria-current={isToday ? "date" : undefined}
              aria-label={`${DAY_LABELS[index]} ${date.getUTCDate()}${
                status.count > 0
                  ? `, ${status.done} of ${status.count} exercises done`
                  : ", rest day"
              }`}
              className={cn(
                "flex flex-col items-center gap-0.5 rounded-lg px-1 py-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 lg:flex-row lg:gap-2 lg:px-2.5 lg:py-2.5 lg:text-left",
                selected
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
              )}
            >
              <span
                className={cn(
                  "text-[10px] font-semibold uppercase tracking-wide lg:w-8 lg:text-xs lg:normal-case lg:tracking-normal",
                  !selected && isToday && "text-primary",
                )}
              >
                {DAY_NAMES[index]}
              </span>
              <span className="text-sm font-semibold tabular-nums lg:font-medium lg:opacity-70">
                {date.getUTCDate()}
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "mt-0.5 flex size-3 items-center justify-center rounded-full lg:ml-auto lg:mt-0",
                  allDone
                    ? selected
                      ? "bg-primary-foreground text-primary"
                      : "bg-emerald-500 text-white"
                    : someDone
                      ? selected
                        ? "bg-primary-foreground/80"
                        : "bg-primary/60"
                      : "bg-transparent",
                )}
              >
                {allDone ? (
                  <Check className="size-2" strokeWidth={3} />
                ) : someDone ? (
                  <span className="size-1.5 rounded-full bg-current" />
                ) : null}
              </span>
              {isToday && (
                <span className="sr-only">Today</span>
              )}
            </button>
          );
        })}
      </div>
    </aside>
  );
}
