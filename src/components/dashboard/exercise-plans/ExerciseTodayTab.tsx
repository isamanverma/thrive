"use client";

import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  Dumbbell,
  LibraryBig,
  Loader2,
  Moon,
  Play,
  Repeat2,
  Target,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { BlurFade } from "@/components/magicui/blur-fade";
import { Button } from "@/components/ui/button";
import {
  DAY_LABELS,
  DAY_NAMES,
  exerciseWeekKeys,
  type ExercisePlanItemView,
  type ExercisePlanView,
} from "@/lib/exercisePlans";
import { formatExerciseLabel } from "@/lib/exerciseLabels";
import type { ExerciseSummary } from "@/lib/exerciseTypes";
import { useTodayShortcut } from "@/hooks/useTodayShortcut";
import { parseDateKey } from "@/lib/mealDate";
import { cn } from "@/lib/utils";

import { ExerciseThumbnail } from "./ExerciseThumbnail";

export interface ExerciseTodayTabProps {
  plan: ExercisePlanView;
  todayKey: string;
  busyItemId: string | null;
  busyPlanId: string | null;
  onToggleItem: (
    planId: string,
    itemId: string,
    completed: boolean,
    dateKey: string,
  ) => void;
  onSetActive: (planId: string) => void;
  onOpenExercise: (exercise: ExerciseSummary) => void;
  onOpenPlanTab: () => void;
  onOpenLibrary: () => void;
}

function normalizeDay(dayOfWeek: number): number {
  if (!Number.isInteger(dayOfWeek)) return 0;
  return ((dayOfWeek % 7) + 7) % 7;
}

function itemMeta(item: ExercisePlanItemView): string {
  const parts: string[] = [];
  if (item.exercise) {
    parts.push(formatExerciseLabel(item.exercise.target));
    parts.push(formatExerciseLabel(item.exercise.equipment));
  } else if (item.muscleGroup?.trim()) {
    parts.push(item.muscleGroup.trim());
  }
  if (item.sets !== null && item.reps !== null) {
    parts.push(`${item.sets} × ${item.reps}`);
  } else if (item.sets !== null) {
    parts.push(`${item.sets} sets`);
  } else if (item.reps !== null) {
    parts.push(`${item.reps} reps`);
  }
  if (item.durationMinutes !== null) {
    parts.push(`${item.durationMinutes} min`);
  }
  return parts.join(" · ");
}

export function ExerciseTodayTab({
  plan,
  todayKey,
  busyItemId,
  busyPlanId,
  onToggleItem,
  onSetActive,
  onOpenExercise,
  onOpenPlanTab,
  onOpenLibrary,
}: ExerciseTodayTabProps) {
  const prefersReducedMotion = useReducedMotion();
  const week = exerciseWeekKeys(todayKey);
  const todayIndex = Math.max(0, week.dateKeys.indexOf(todayKey));
  const [selectedDay, setSelectedDay] = useState(todayIndex);
  useTodayShortcut(() => setSelectedDay(todayIndex));

  const selectedDateKey = week.dateKeys[selectedDay];
  const selectedDate = parseDateKey(selectedDateKey);
  const items = plan.items
    .filter((item) => normalizeDay(item.dayOfWeek) === selectedDay)
    .sort((a, b) => a.order - b.order);
  const isItemDone = (item: ExercisePlanItemView) =>
    item.completedDates?.includes(selectedDateKey) ?? false;
  const completedCount = items.filter(isItemDone).length;
  const dayStats = week.dateKeys.map((_, index) => {
    const dayItems = plan.items.filter(
      (item) => normalizeDay(item.dayOfWeek) === index,
    );
    const done = dayItems.filter((item) =>
      item.completedDates?.includes(week.dateKeys[index]),
    ).length;
    return { count: dayItems.length, done };
  });
  const progress = Math.max(0, Math.min(100, Math.round(plan.progress)));
  const isPlanBusy = busyPlanId === plan.id;
  const isToday = selectedDay === todayIndex;

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_18rem] 2xl:grid-cols-[minmax(0,1fr)_22rem]">
      <BlurFade delay={0.04}>
        <section
          aria-label="Today's workout"
          className="overflow-hidden rounded-2xl border border-border/70 bg-card"
        >
          <div className="flex flex-col sm:flex-row">
            <div className="flex items-center gap-3 border-b border-primary-foreground/15 bg-primary px-5 py-3 text-primary-foreground sm:w-24 sm:flex-col sm:justify-center sm:gap-1 sm:border-b-0 sm:border-r sm:px-3 sm:py-6">
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] opacity-80">
                {DAY_NAMES[selectedDay]}
              </span>
              <span className="font-heading text-4xl font-semibold leading-none tabular-nums">
                {selectedDate.getUTCDate()}
              </span>
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] opacity-80">
                {selectedDate.toLocaleDateString("en-US", {
                  month: "short",
                  timeZone: "UTC",
                })}
              </span>
            </div>

            <div className="min-w-0 flex-1 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    Current plan
                  </p>
                  <button
                    type="button"
                    onClick={onOpenPlanTab}
                    className="mt-0.5 rounded-sm text-left font-heading text-lg font-semibold leading-tight tracking-tight transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    {plan.name}
                  </button>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {plan.focus} · {plan.difficulty} · {plan.durationMinutes} min
                  </p>
                </div>

                {plan.isActive && !plan.completed ? (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-primary">
                    <span className="relative flex size-1.5" aria-hidden="true">
                      <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60 motion-reduce:hidden" />
                      <span className="relative inline-flex size-1.5 rounded-full bg-primary" />
                    </span>
                    Active
                  </span>
                ) : plan.completed ? (
                  <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    Completed
                  </span>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onSetActive(plan.id)}
                    disabled={isPlanBusy}
                    className="h-8 rounded-full px-3 text-xs"
                  >
                    {isPlanBusy ? (
                      <Loader2 className="size-3 animate-spin" aria-hidden="true" />
                    ) : (
                      <Play className="size-3" aria-hidden="true" />
                    )}
                    Make active
                  </Button>
                )}
              </div>

              <div
                role="group"
                aria-label="Choose a day in this week"
                className="mt-4 grid grid-cols-7 items-stretch gap-1"
              >
                {week.dateKeys.map((dateKey, index) => {
                  const selected = index === selectedDay;
                  const isCurrentDay = dateKey === todayKey;
                  const date = parseDateKey(dateKey);
                  const stats = dayStats[index];
                  const allDone = stats.count > 0 && stats.done === stats.count;
                  return (
                    <button
                      key={dateKey}
                      type="button"
                      onClick={() => setSelectedDay(index)}
                      aria-pressed={selected}
                      aria-current={isCurrentDay ? "date" : undefined}
                      aria-label={`${DAY_LABELS[index]} ${date.getUTCDate()}${
                        stats.count > 0
                          ? `, ${stats.done} of ${stats.count} exercises done`
                          : ", rest day"
                      }`}
                      className={cn(
                        "flex flex-col items-center gap-0.5 rounded-lg py-1.5 text-center transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-reduce:transition-none",
                        selected
                          ? "bg-foreground text-background"
                          : isCurrentDay
                            ? "bg-muted/60 text-foreground hover:bg-muted"
                            : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                      )}
                    >
                      <span className="text-[10px] font-semibold uppercase tracking-wider opacity-70">
                        {DAY_NAMES[index].slice(0, 1)}
                      </span>
                      <span className="text-sm font-semibold leading-none tabular-nums">
                        {date.getUTCDate()}
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "mt-0.5 flex size-3 items-center justify-center rounded-full transition-colors",
                          allDone
                            ? "bg-emerald-500 text-white"
                            : stats.count > 0
                              ? selected
                                ? "bg-primary"
                                : "bg-primary/60"
                              : "bg-transparent",
                        )}
                      >
                        {allDone && <Check className="size-2" strokeWidth={3} />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex items-baseline justify-between gap-3">
                <h2 className="font-heading text-sm font-semibold tracking-tight">
                  {isToday
                    ? "Today’s session"
                    : `${DAY_LABELS[selectedDay]}’s session`}
                </h2>
                {items.length > 0 && (
                  <span className="text-[11px] tabular-nums text-muted-foreground">
                    {completedCount} of {items.length} done
                  </span>
                )}
              </div>

              {items.length > 0 ? (
                <ul className="mt-2.5 grid gap-2 min-[1360px]:grid-cols-2">
                  {items.map((item) => {
                    const busy = busyItemId === item.id;
                    const completed = isItemDone(item);
                    const meta = itemMeta(item);
                    const exercise = item.exercise;
                    return (
                      <li
                        key={item.id}
                        className={cn(
                          "flex items-center gap-2 rounded-xl border border-border/60 bg-background/40 p-2 transition-colors",
                          completed && "bg-muted/30",
                        )}
                      >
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
                          className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-default"
                        >
                          <ExerciseThumbnail
                            image={item.exercise?.image ?? null}
                            alt={item.name}
                            className="size-11"
                          />
                          <span className="min-w-0 flex-1">
                            <span
                              className={cn(
                                "block truncate text-sm font-medium",
                                completed
                                  ? "text-muted-foreground line-through decoration-muted-foreground/50"
                                  : "text-foreground",
                              )}
                            >
                              {item.name}
                            </span>
                            {meta && (
                              <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                                {meta}
                              </span>
                            )}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            onToggleItem(
                              plan.id,
                              item.id,
                              !completed,
                              selectedDateKey,
                            )
                          }
                          disabled={busy}
                          aria-pressed={completed}
                          aria-label={`Mark ${item.name} ${
                            completed ? "incomplete" : "complete"
                          } for ${DAY_LABELS[selectedDay]}`}
                          className={cn(
                            "flex size-8 shrink-0 items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-wait disabled:opacity-60",
                            completed
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-card text-muted-foreground hover:border-primary/60 hover:text-foreground",
                          )}
                        >
                          {busy ? (
                            <Loader2 className="size-3 animate-spin" aria-hidden="true" />
                          ) : completed ? (
                            <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
                          ) : (
                            <Check className="size-3.5 opacity-30" aria-hidden="true" />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="mt-2.5 flex items-center gap-3 rounded-xl bg-muted/35 px-4 py-4">
                  <Moon
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <p className="min-w-0 flex-1 text-sm text-muted-foreground">
                    Rest day. Nothing scheduled for {DAY_LABELS[selectedDay]}.
                  </p>
                  {!isToday && (
                    <button
                      type="button"
                      onClick={() => setSelectedDay(todayIndex)}
                      className="shrink-0 rounded-md text-xs font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                    >
                      Back to today
                    </button>
                  )}
                </div>
              )}

              <div className="mt-4 flex items-center gap-4 border-t border-border/60 pt-3.5">
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3 text-[11px]">
                    <span className="text-muted-foreground">Week progress</span>
                    <span className="font-semibold tabular-nums text-foreground">
                      {progress}%
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={`${plan.name} progress`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progress}
                    className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted"
                  >
                    <motion.div
                      className="h-full rounded-full bg-primary"
                      initial={prefersReducedMotion ? false : { width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onOpenPlanTab}
                  className="h-8 shrink-0 gap-1 rounded-full px-3 text-xs"
                >
                  <CalendarDays className="size-3.5" aria-hidden="true" />
                  Full plan
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>
        </section>
      </BlurFade>

      <div className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-1">
        <BlurFade delay={0.08}>
          <section
            aria-label="This week overview"
            className="rounded-2xl border border-border/70 bg-card p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-heading text-sm font-semibold tracking-tight">
                  This week
                </h2>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  {plan.completedItemCount} of {plan.itemCount} done
                </p>
              </div>
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-primary">
                {progress}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Weekly completion"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
              className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-muted"
            >
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-500 motion-reduce:transition-none"
                style={{ width: `${progress}%` }}
              />
            </div>
            <ul className="mt-3 space-y-1">
              {week.dateKeys.map((dateKey, index) => {
                const selected = index === selectedDay;
                const stats = dayStats[index];
                const date = parseDateKey(dateKey);
                const allDone = stats.count > 0 && stats.done === stats.count;
                return (
                  <li key={dateKey}>
                    <button
                      type="button"
                      onClick={() => setSelectedDay(index)}
                      aria-pressed={selected}
                      className={cn(
                        "grid w-full grid-cols-[1.75rem_1.25rem_minmax(0,1fr)_auto] items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                        selected
                          ? "bg-foreground text-background"
                          : "hover:bg-muted/50",
                      )}
                    >
                      <span className="text-[11px] font-semibold uppercase">
                        {DAY_NAMES[index]}
                      </span>
                      <span className="text-[11px] tabular-nums opacity-70">
                        {date.getUTCDate()}
                      </span>
                      <span
                        className={cn(
                          "truncate text-[11px]",
                          selected ? "opacity-80" : "text-muted-foreground",
                        )}
                      >
                        {stats.count > 0
                          ? `${stats.done}/${stats.count} exercises`
                          : "Rest"}
                      </span>
                      {stats.count === 0 ? (
                        <span className="size-3.5 text-center text-[10px] opacity-50">
                          —
                        </span>
                      ) : allDone ? (
                        <CheckCircle2
                          className="size-3.5 text-emerald-500"
                          aria-label="Done"
                        />
                      ) : (
                        <span
                          aria-hidden="true"
                          className={cn(
                            "size-1.5 justify-self-center rounded-full",
                            selected ? "bg-primary-foreground/80" : "bg-primary/60",
                          )}
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        </BlurFade>

        <BlurFade delay={0.12}>
          <section
            aria-label="Plan details"
            className="rounded-2xl border border-border/70 bg-card p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-heading text-sm font-semibold tracking-tight">
                Plan details
              </h2>
              {plan.isActive && !plan.completed && (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-primary">
                  <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
                  Active
                </span>
              )}
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <DetailStat
                icon={Target}
                label="Focus"
                value={plan.focus}
              />
              <DetailStat
                icon={Dumbbell}
                label="Difficulty"
                value={plan.difficulty}
              />
              <DetailStat
                icon={Clock3}
                label="Session"
                value={`${plan.durationMinutes} min`}
              />
              <DetailStat
                icon={Repeat2}
                label="Frequency"
                value={`${plan.frequencyPerWeek}× / week`}
              />
            </dl>
            <div className="mt-3 space-y-2">
              {!plan.isActive && !plan.completed && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => onSetActive(plan.id)}
                  disabled={isPlanBusy}
                  className="w-full rounded-xl"
                >
                  {isPlanBusy ? (
                    <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Play className="size-3.5" aria-hidden="true" />
                  )}
                  Make active
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onOpenPlanTab}
                className="w-full justify-between rounded-xl px-3"
              >
                Open weekly plan
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onOpenLibrary}
                className="w-full justify-between rounded-xl px-3"
              >
                Exercise library
                <LibraryBig className="size-3.5" aria-hidden="true" />
              </Button>
            </div>
          </section>
        </BlurFade>
      </div>
    </div>
  );
}

function DetailStat({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Target;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border border-border/50 bg-muted/25 px-2.5 py-2">
      <dt className="flex items-center gap-1 text-[10px] font-medium text-muted-foreground">
        <Icon className="size-3" aria-hidden="true" />
        {label}
      </dt>
      <dd className="mt-1 truncate text-xs font-semibold">{value}</dd>
    </div>
  );
}
