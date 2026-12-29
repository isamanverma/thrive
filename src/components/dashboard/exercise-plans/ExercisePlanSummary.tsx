"use client";

import { DAY_NAMES } from "@/lib/exercisePlans";
import { EXERCISE_MEDIA_ATTRIBUTION } from "@/lib/exerciseTypes";
import { cn } from "@/lib/utils";

import type { ExerciseWeekStats } from "./exerciseWeekStats";

function ProgressRing({ value }: { value: number }) {
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.max(0, Math.min(100, value));
  const toneClass =
    pct >= 100
      ? "stroke-emerald-500 text-emerald-600 dark:text-emerald-400"
      : pct > 0
        ? "stroke-primary text-primary"
        : "stroke-muted text-muted-foreground";
  return (
    <div
      className="relative size-[68px] shrink-0"
      role="img"
      aria-label={`Weekly plan ${pct}% complete`}
    >
      <svg viewBox="0 0 120 120" className="size-full -rotate-90">
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          strokeWidth="8"
          className="stroke-muted/80"
        />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - pct / 100)}
          className={cn(
            "transition-[stroke-dashoffset] duration-700 ease-out motion-reduce:transition-none",
            toneClass,
          )}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={cn(
            "text-base font-bold leading-none tabular-nums",
            pct >= 100
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-foreground",
          )}
        >
          {pct}%
        </span>
        <span className="mt-0.5 text-[9px] text-muted-foreground">week</span>
      </div>
    </div>
  );
}

export interface ExercisePlanSummaryProps {
  stats: ExerciseWeekStats;
  selectedDateKey: string;
  todayKey: string;
  onSelectDay: (dateKey: string) => void;
  compact?: boolean;
}

export function ExercisePlanSummary({
  stats,
  selectedDateKey,
  todayKey,
  onSelectDay,
  compact = false,
}: ExercisePlanSummaryProps) {
  const remaining = Math.max(0, stats.totalExercises - stats.doneExercises);
  const weekComplete =
    stats.totalExercises > 0 && stats.doneExercises === stats.totalExercises;

  const headline =
    stats.totalExercises === 0
      ? "No exercises planned"
      : weekComplete
        ? "Week complete"
        : stats.doneExercises > 0
          ? "In progress this week"
          : "Ready for this week";
  const headlineClass =
    stats.totalExercises === 0
      ? "text-muted-foreground"
      : weekComplete
        ? "text-emerald-600 dark:text-emerald-400"
        : stats.doneExercises > 0
          ? "text-primary"
          : "text-foreground";

  const statItems = [
    { label: "Exercises", value: `${stats.doneExercises} / ${stats.totalExercises}` },
    { label: "Sessions", value: `${stats.sessionsDone} / ${stats.sessionsPlanned}` },
    { label: "Planned time", value: `${stats.plannedMinutes} min` },
    {
      label: "Rest days",
      value: `${stats.restDays} ${stats.restDays === 1 ? "day" : "days"}`,
    },
  ];

  return (
    <aside
      className={cn(
        "rounded-2xl border border-border/60 bg-card p-4 sm:p-5",
        !compact && "sticky top-4",
      )}
    >
      <div className="mb-4 flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className={cn("text-sm font-semibold tracking-tight", headlineClass)}>
            {headline}
          </p>
          <p className="mt-1 text-[11px] tabular-nums text-muted-foreground">
            {stats.totalExercises === 0 ? (
              "Add exercises in Edit plan"
            ) : remaining === 0 ? (
              "Every exercise done"
            ) : (
              <>
                <span className="font-medium text-foreground/80">
                  {remaining}
                </span>{" "}
                {remaining === 1 ? "exercise" : "exercises"} left this week
              </>
            )}
          </p>
        </div>
        <ProgressRing value={stats.progress} />
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-y border-border/40 py-3">
        {statItems.map((item) => (
          <div key={item.label} className="min-w-0">
            <dt className="text-[11px] text-muted-foreground">{item.label}</dt>
            <dd className="mt-0.5 text-sm font-semibold tabular-nums tracking-tight">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>

      {!compact && (
        <div className="mt-4">
          <div className="mb-1 text-xs font-medium text-muted-foreground">
            This week
          </div>
          <div className="space-y-0.5">
            {stats.days.map((day) => {
              const pct =
                day.count > 0 ? Math.round((day.done / day.count) * 100) : 0;
              const selected = day.dateKey === selectedDateKey;
              const isToday = day.dateKey === todayKey;
              return (
                <button
                  key={day.dateKey}
                  type="button"
                  onClick={() => onSelectDay(day.dateKey)}
                  aria-pressed={selected}
                  aria-label={`${DAY_NAMES[day.dayOfWeek]}${isToday ? " (today)" : ""}: ${
                    day.count > 0
                      ? `${day.done} of ${day.count} exercises done`
                      : "rest day"
                  }`}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-md px-1 py-1.5 text-left transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                    selected && "bg-muted/50",
                  )}
                >
                  <span
                    className={cn(
                      "w-8 shrink-0 text-[11px] font-medium",
                      isToday ? "text-primary" : "text-muted-foreground",
                    )}
                  >
                    {DAY_NAMES[day.dayOfWeek]}
                  </span>
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted/80">
                    <span
                      className={cn(
                        "block h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none",
                        day.count === 0
                          ? "bg-transparent"
                          : day.done === day.count
                            ? "bg-emerald-500"
                            : "bg-primary",
                      )}
                      style={{ width: `${pct}%` }}
                    />
                  </span>
                  <span className="w-9 shrink-0 text-right text-[10px] font-medium tabular-nums text-muted-foreground">
                    {day.count > 0 ? `${day.done}/${day.count}` : "Rest"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <p className="mt-4 border-t border-border/40 pt-3 text-[10px] leading-relaxed text-muted-foreground">
        Exercise media {EXERCISE_MEDIA_ATTRIBUTION}.
      </p>
    </aside>
  );
}
