"use client";

import {
  CalendarCheck,
  CheckCircle2,
  Clock3,
  Moon,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

import type { ExerciseWeekStats } from "./exerciseWeekStats";

const DAY_INITIALS = ["M", "T", "W", "T", "F", "S", "S"] as const;

function ProgressRing({ value }: { value: number }) {
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.max(0, Math.min(100, value));
  const complete = pct >= 100;
  const inProgress = pct > 0 && !complete;
  const toneClass = complete ? "stroke-emerald-500" : "stroke-primary";
  return (
    <div
      className={cn(
        "relative flex size-16 shrink-0 items-center justify-center rounded-full",
        complete
          ? "bg-emerald-500/10"
          : inProgress
            ? "bg-primary/10"
            : "bg-muted/40",
      )}
      role="img"
      aria-label={`Weekly plan ${pct}% complete`}
    >
      <svg viewBox="0 0 120 120" className="size-full -rotate-90">
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          strokeWidth="9"
          className="stroke-muted/70"
        />
        {pct > 0 && (
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - pct / 100)}
            className={cn(
              "transition-[stroke-dashoffset] duration-700 ease-out motion-reduce:transition-none",
              toneClass,
            )}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={cn(
            "text-[15px] font-bold leading-none tabular-nums",
            complete
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-foreground",
          )}
        >
          {pct}%
        </span>
        <span className="mt-0.5 text-[8px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
          week
        </span>
      </div>
    </div>
  );
}

export interface ExercisePlanSummaryProps {
  stats: ExerciseWeekStats;
  compact?: boolean;
}

export function ExercisePlanSummary({
  stats,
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

  const subline =
    stats.totalExercises === 0
      ? "Add exercises to get started"
      : remaining === 0
        ? "Every exercise done"
        : `${remaining} ${remaining === 1 ? "exercise" : "exercises"} left this week`;

  const statItems: Array<{
    label: string;
    value: string;
    unit?: string;
    icon: LucideIcon;
    iconClass: string;
  }> = [
    {
      label: "Exercises",
      value: `${stats.doneExercises} / ${stats.totalExercises}`,
      icon: CheckCircle2,
      iconClass: "text-emerald-600 dark:text-emerald-400",
    },
    {
      label: "Sessions",
      value: `${stats.sessionsDone} / ${stats.sessionsPlanned}`,
      icon: CalendarCheck,
      iconClass: "text-primary",
    },
    {
      label: "Active time",
      value: `${stats.plannedMinutes}`,
      unit: "min",
      icon: Clock3,
      iconClass: "text-sky-600 dark:text-sky-400",
    },
    {
      label: "Rest days",
      value: `${stats.restDays}`,
      unit: stats.restDays === 1 ? "day" : "days",
      icon: Moon,
      iconClass: "text-amber-600 dark:text-amber-400",
    },
  ];

  return (
    <aside
      className={cn(
        "rounded-2xl border border-border/60 bg-card p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-5",
        !compact && "sticky top-4",
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Weekly progress
          </p>
          <p
            className={cn(
              "mt-1.5 text-base font-semibold tracking-tight",
              headlineClass,
            )}
          >
            {headline}
          </p>
          <p className="mt-1 text-xs tabular-nums text-muted-foreground">
            {subline}
          </p>
        </div>
        <ProgressRing value={stats.progress} />
      </div>

      <div className="mt-5 grid grid-cols-7 gap-1.5">
        {stats.days.map((day) => {
          const hasItems =
            day.required > 0 || day.activities.length > 0;
          const done = day.required > 0 && day.completed === day.required;
          const started = day.completed > 0 && !done;
          const loggedOnly = day.required === 0 && day.activities.length > 0;
          return (
            <div
              key={day.dateKey}
              className={cn(
                "flex flex-col items-center gap-1.5 rounded-xl py-2",
                done || loggedOnly
                  ? "bg-emerald-500/10"
                  : hasItems
                    ? "bg-muted/40"
                    : "bg-transparent",
              )}
              title={
                day.required > 0
                  ? `${day.completed} of ${day.required} done${
                      day.skipped > 0 ? ` · ${day.skipped} skipped` : ""
                    }`
                  : day.activities.length > 0
                    ? `${day.activities.length} ${day.activities.length === 1 ? "activity" : "activities"} logged`
                    : "Rest day"
              }
            >
              <span
                className={cn(
                  "text-[9px] font-semibold uppercase tracking-[0.1em]",
                  done || loggedOnly
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-muted-foreground/80",
                )}
              >
                {DAY_INITIALS[day.dayOfWeek] ?? ""}
              </span>
              <span
                className={cn(
                  "flex h-6 min-w-8 items-center justify-center rounded-full px-1 text-[10px] font-semibold tabular-nums leading-none",
                  done
                    ? "bg-emerald-500 text-white"
                    : started
                      ? "bg-primary/15 text-primary"
                      : loggedOnly
                        ? "bg-emerald-500 text-white"
                        : hasItems
                          ? "bg-background text-foreground ring-1 ring-inset ring-border/70"
                          : "text-muted-foreground/45",
                )}
              >
                {day.required > 0
                  ? `${day.completed}/${day.required}`
                  : day.activities.length > 0
                    ? "✓"
                    : "–"}
              </span>
            </div>
          );
        })}
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-2">
        {statItems.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-xl border border-border/50 bg-muted/20 px-3 py-2.5"
            >
              <dt className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
                <Icon
                  className={cn("size-3.5 shrink-0", item.iconClass)}
                  aria-hidden="true"
                />
                {item.label}
              </dt>
              <dd className="mt-1.5 flex items-baseline gap-1 text-base font-bold leading-none tabular-nums tracking-tight">
                {item.value}
                {item.unit && (
                  <span className="text-[11px] font-medium text-muted-foreground">
                    {item.unit}
                  </span>
                )}
              </dd>
            </div>
          );
        })}
      </dl>
    </aside>
  );
}
