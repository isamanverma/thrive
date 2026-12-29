"use client";

import { Check, CheckCircle2, Loader2, Moon } from "lucide-react";

import {
  DAY_LABELS,
  type ExercisePlanItemView,
  type ExercisePlanView,
} from "@/lib/exercisePlans";
import { formatExerciseLabel } from "@/lib/exerciseLabels";
import type { ExerciseSummary } from "@/lib/exerciseTypes";
import { parseDateKey } from "@/lib/mealDate";
import { cn } from "@/lib/utils";

import { ExerciseThumbnail } from "./ExerciseThumbnail";

export interface ExerciseDaySessionProps {
  plan: ExercisePlanView;
  selectedDay: number;
  dateKey: string;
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

function normalizeDay(dayOfWeek: number): number {
  if (!Number.isInteger(dayOfWeek)) return 0;
  return ((dayOfWeek % 7) + 7) % 7;
}

function itemInfo(item: ExercisePlanItemView) {
  const target = item.exercise
    ? formatExerciseLabel(item.exercise.target)
    : item.muscleGroup?.trim() || formatExerciseLabel(item.category);
  const equipment = item.exercise
    ? formatExerciseLabel(item.exercise.equipment)
    : "Custom";
  const volumeParts: string[] = [];
  if (item.sets !== null && item.reps !== null) {
    volumeParts.push(`${item.sets} × ${item.reps}`);
  } else if (item.sets !== null) {
    volumeParts.push(`${item.sets} sets`);
  } else if (item.reps !== null) {
    volumeParts.push(`${item.reps} reps`);
  }
  if (item.durationMinutes !== null) {
    volumeParts.push(`${item.durationMinutes} min`);
  }
  return {
    target,
    equipment,
    volume: volumeParts.join(" · ") || "—",
    compact: [target, equipment, ...volumeParts].join(" · "),
  };
}

export function ExerciseDaySession({
  plan,
  selectedDay,
  dateKey,
  isToday,
  busyItemId,
  onToggleItem,
  onOpenExercise,
}: ExerciseDaySessionProps) {
  const date = parseDateKey(dateKey);
  const dateLabel = date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
  const items = plan.items
    .filter((item) => normalizeDay(item.dayOfWeek) === selectedDay)
    .sort((a, b) => a.order - b.order);
  const isDone = (item: ExercisePlanItemView) =>
    item.completedDates?.includes(dateKey) ?? false;
  const doneCount = items.filter(isDone).length;
  const allDone = items.length > 0 && doneCount === items.length;

  return (
    <section
      aria-label={`${DAY_LABELS[selectedDay]} session`}
      className="min-w-0 overflow-hidden rounded-2xl border border-border/70 bg-card"
    >
      <div className="flex flex-wrap items-end justify-between gap-2 border-b border-border/60 px-5 py-4">
        <div className="min-w-0">
          <h2 className="font-heading text-xl font-semibold tracking-tight">
            {dateLabel}
            {isToday && (
              <span className="ml-2 align-middle text-xs font-semibold uppercase tracking-wide text-primary">
                Today
              </span>
            )}
          </h2>
        </div>
        {items.length > 0 && (
          <p
            className={cn(
              "flex items-center gap-1.5 text-sm tabular-nums",
              allDone
                ? "font-medium text-emerald-600 dark:text-emerald-400"
                : "text-muted-foreground",
            )}
          >
            {allDone && <CheckCircle2 className="size-4" aria-hidden="true" />}
            <span>
              <span
                className={cn(
                  "font-semibold",
                  !allDone && "text-foreground",
                )}
              >
                {doneCount}
              </span>{" "}
              of {items.length} done
            </span>
          </p>
        )}
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-12 text-center">
          <Moon className="size-5 text-muted-foreground" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium">Rest day</p>
          <p className="mt-1 max-w-xs text-xs text-muted-foreground">
            Nothing scheduled for {DAY_LABELS[selectedDay]} in {plan.name}.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-border/60">
          {items.map((item) => {
            const completed = isDone(item);
            const busy = busyItemId === item.id;
            const exercise = item.exercise;
            const info = itemInfo(item);
            return (
              <li
                key={item.id}
                className={cn("transition-colors", completed && "bg-muted/25")}
              >
                <div className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
                  <button
                    type="button"
                    onClick={() => {
                      if (exercise) onOpenExercise(exercise);
                    }}
                    disabled={!exercise}
                    aria-label={
                      exercise
                        ? `View instructions for ${item.name}`
                        : item.name
                    }
                    className="flex min-w-0 flex-1 items-center gap-3.5 rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-default"
                  >
                    <ExerciseThumbnail
                      image={exercise?.image ?? null}
                      alt={item.name}
                      className="size-14"
                    />
                    <span className="min-w-0 flex-1">
                      <span
                        className={cn(
                          "block truncate text-sm font-semibold sm:text-[15px]",
                          completed &&
                            "text-muted-foreground line-through decoration-muted-foreground/50",
                        )}
                      >
                        {item.name}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-muted-foreground xl:hidden">
                        {info.compact}
                      </span>
                      {item.notes?.trim() && (
                        <span className="mt-0.5 block truncate text-[11px] text-muted-foreground/80">
                          {item.notes.trim()}
                        </span>
                      )}
                    </span>
                  </button>

                  <dl className="hidden w-[44%] max-w-md shrink-0 grid-cols-3 gap-3 text-xs xl:grid">
                    <div className="min-w-0">
                      <dt className="text-[10px] font-medium text-muted-foreground">
                        Target
                      </dt>
                      <dd className="mt-0.5 truncate font-medium">{info.target}</dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-[10px] font-medium text-muted-foreground">
                        Equipment
                      </dt>
                      <dd className="mt-0.5 truncate font-medium">
                        {info.equipment}
                      </dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-[10px] font-medium text-muted-foreground">
                        Volume
                      </dt>
                      <dd className="mt-0.5 truncate font-medium tabular-nums">
                        {info.volume}
                      </dd>
                    </div>
                  </dl>

                  <button
                    type="button"
                    onClick={() =>
                      onToggleItem(plan.id, item.id, !completed, dateKey)
                    }
                    disabled={busy}
                    aria-pressed={completed}
                    aria-label={`Mark ${item.name} ${
                      completed ? "incomplete" : "complete"
                    }`}
                    className={cn(
                      "group flex size-10 shrink-0 items-center justify-center rounded-full border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-wait disabled:opacity-60",
                      completed
                        ? "border-emerald-500 bg-emerald-500 text-white hover:bg-emerald-600"
                        : "border-border bg-card text-muted-foreground hover:border-emerald-500/60 hover:text-foreground",
                    )}
                  >
                    {busy ? (
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    ) : completed ? (
                      <Check className="size-4" strokeWidth={3} aria-hidden="true" />
                    ) : (
                      <Check className="size-4 opacity-0 transition-opacity group-hover:opacity-40" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
