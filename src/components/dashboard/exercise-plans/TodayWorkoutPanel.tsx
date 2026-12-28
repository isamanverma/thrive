"use client";

import { useState } from "react";
import {
  ArrowRight,
  Check,
  Loader2,
  Moon,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { BlurFade } from "@/components/magicui/blur-fade";
import { Button } from "@/components/ui/button";
import {
  DAY_LABELS,
  DAY_NAMES,
  type ExercisePlanItemView,
  type ExercisePlanView,
} from "@/lib/exercisePlans";
import { useTodayShortcut } from "@/hooks/useTodayShortcut";
import { toLocalDateKey } from "@/lib/mealDate";
import { cn } from "@/lib/utils";

export interface TodayWorkoutPanelProps {
  plan: ExercisePlanView;
  today: Date;
  busyItemId: string | null;
  busyPlanId: string | null;
  onToggleItem: (
    planId: string,
    itemId: string,
    completed: boolean,
    dateKey: string,
  ) => void;
  onSetActive: (planId: string) => void;
  onOpenPlan: (plan: ExercisePlanView) => void;
}

function normalizeDay(dayOfWeek: number): number {
  if (!Number.isInteger(dayOfWeek)) return 0;
  return ((dayOfWeek % 7) + 7) % 7;
}

function getItemMeta(item: ExercisePlanItemView): string {
  const parts: string[] = [];
  if (item.muscleGroup?.trim()) parts.push(item.muscleGroup.trim());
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

export function TodayWorkoutPanel({
  plan,
  today,
  busyItemId,
  busyPlanId,
  onToggleItem,
  onSetActive,
  onOpenPlan,
}: TodayWorkoutPanelProps) {
  const prefersReducedMotion = useReducedMotion();
  const todayIndex = (today.getDay() + 6) % 7;
  const [selectedDay, setSelectedDay] = useState(todayIndex);
  useTodayShortcut(() => setSelectedDay(todayIndex));

  const weekDates = DAY_NAMES.map((_, index) => {
    const monday = new Date(today);
    monday.setHours(0, 0, 0, 0);
    monday.setDate(today.getDate() - todayIndex + index);
    return monday;
  });

  const selectedDate = weekDates[selectedDay];
  const selectedDateKey = toLocalDateKey(selectedDate);
  const isItemCompletedOnSelectedDate = (item: ExercisePlanItemView) =>
    item.completedDates?.includes(selectedDateKey) ?? item.completed;
  const items = plan.items
    .filter((item) => normalizeDay(item.dayOfWeek) === selectedDay)
    .sort((a, b) => a.order - b.order);
  const completedCount = items.filter(isItemCompletedOnSelectedDate).length;
  const dayHasExercises = (index: number) =>
    plan.items.some((item) => normalizeDay(item.dayOfWeek) === index);
  const progress = Math.max(0, Math.min(100, Math.round(plan.progress)));
  const isPlanBusy = busyPlanId === plan.id;
  const isToday = selectedDay === todayIndex;

  return (
    <BlurFade delay={0.04}>
      <section
        aria-label="Today's workout"
        className="overflow-hidden rounded-2xl border border-border/70 bg-card"
      >
        <div className="flex flex-col sm:flex-row">
          {/* Date block */}
          <div className="flex items-center gap-3 border-b border-primary-foreground/15 bg-primary px-5 py-4 text-primary-foreground sm:w-28 sm:flex-col sm:justify-center sm:gap-1.5 sm:border-b-0 sm:border-r sm:px-3 sm:py-6">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] opacity-80">
              {DAY_NAMES[selectedDay]}
            </span>
            <span className="font-heading text-4xl font-semibold leading-none tabular-nums">
              {selectedDate.getDate()}
            </span>
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] opacity-80">
              {selectedDate.toLocaleDateString("en-US", { month: "short" })}
            </span>
          </div>

          <div className="min-w-0 flex-1 p-5 sm:p-6">
            {/* Plan identity */}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <button
                  type="button"
                  onClick={() => onOpenPlan(plan)}
                  className="rounded-sm text-left font-heading text-lg font-semibold leading-tight tracking-tight transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                >
                  {plan.name}
                </button>
                <p className="mt-1 text-xs text-muted-foreground">
                  {plan.focus} · {plan.difficulty} · {plan.durationMinutes} min
                </p>
              </div>

              {plan.isActive ? (
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-primary">
                  <span className="relative flex size-1.5" aria-hidden="true">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60 motion-reduce:hidden" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-primary" />
                  </span>
                  Active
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
                  Make active
                </Button>
              )}
            </div>

            {/* Week strip */}
            <div
              role="group"
              aria-label="Choose a day in this week"
              className="mt-5 flex items-stretch gap-1"
            >
              {weekDates.map((date, index) => {
                const selected = index === selectedDay;
                const isCurrentDay = index === todayIndex;
                const hasExercises = dayHasExercises(index);
                return (
                  <button
                    key={DAY_NAMES[index]}
                    type="button"
                    onClick={() => setSelectedDay(index)}
                    aria-pressed={selected}
                    aria-current={isCurrentDay ? "date" : undefined}
                    aria-label={`${DAY_LABELS[index]} ${date.getDate()}${
                      hasExercises ? ", exercises scheduled" : ", rest day"
                    }`}
                    className={cn(
                      "flex flex-1 flex-col items-center gap-1 rounded-xl py-2 text-center transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-reduce:transition-none",
                      selected
                        ? "bg-foreground text-background"
                        : isCurrentDay
                          ? "bg-muted/60 text-foreground hover:bg-muted"
                          : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                    )}
                  >
                    <span
                      className={cn(
                        "text-[10px] font-semibold uppercase tracking-wider",
                        selected ? "opacity-70" : "opacity-70",
                      )}
                    >
                      {DAY_NAMES[index].slice(0, 1)}
                    </span>
                    <span className="text-sm font-semibold leading-none tabular-nums">
                      {date.getDate()}
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-1 rounded-full transition-colors",
                        hasExercises ? "bg-primary" : "bg-transparent",
                      )}
                    />
                  </button>
                );
              })}
            </div>

            {/* Session */}
            <div className="mt-5 flex items-baseline justify-between gap-3">
              <h2 className="font-heading text-sm font-semibold tracking-tight">
                {isToday ? "Today’s session" : `${DAY_LABELS[selectedDay]}’s session`}
              </h2>
              {items.length > 0 && (
                <span className="text-[11px] tabular-nums text-muted-foreground">
                  {completedCount} of {items.length} done
                </span>
              )}
            </div>

            {items.length > 0 ? (
              <ul className="-mx-2 mt-2">
                {items.map((item) => {
                  const busy = busyItemId === item.id;
                  const meta = getItemMeta(item);
                  const completed = isItemCompletedOnSelectedDate(item);
                  return (
                    <li key={item.id}>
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
                        }`}
                        className="group flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition-colors hover:bg-muted/45 disabled:cursor-wait disabled:opacity-60 motion-reduce:transition-none"
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                            completed
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-card group-hover:border-primary/60",
                          )}
                        >
                          {busy ? (
                            <Loader2 className="size-3 animate-spin" />
                          ) : completed ? (
                            <Check className="size-3" strokeWidth={3} />
                          ) : null}
                        </span>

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

                        {item.calories !== null && (
                          <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                            {item.calories} kcal
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="mt-3 flex items-center gap-3 rounded-xl bg-muted/35 px-4 py-4">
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

            {/* Plan progress */}
            <div className="mt-5 flex items-center gap-4 border-t border-border/60 pt-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-3 text-[11px]">
                  <span className="text-muted-foreground">Plan progress</span>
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
                variant="ghost"
                size="sm"
                onClick={() => onOpenPlan(plan)}
                className="h-8 shrink-0 gap-1 rounded-full px-3 text-xs"
              >
                Full plan
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </section>
    </BlurFade>
  );
}
