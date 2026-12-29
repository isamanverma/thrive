"use client";

import { useState } from "react";
import {
  Check,
  CheckCircle2,
  Dumbbell,
  Flame,
  HeartPulse,
  Loader2,
  MoreHorizontal,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  StretchHorizontal,
  Trash2,
  type LucideIcon,
} from "lucide-react";

import { BlurFade } from "@/components/magicui/blur-fade";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  DAY_LABELS,
  DAY_NAMES,
  exerciseWeekKeys,
  type ExercisePlanItemView,
  type ExercisePlanView,
} from "@/lib/exercisePlans";
import { formatExerciseLabel } from "@/lib/exerciseLabels";
import type { ExerciseSummary } from "@/lib/exerciseTypes";
import { parseDateKey } from "@/lib/mealDate";
import { cn } from "@/lib/utils";

import { ExerciseThumbnail } from "./ExerciseThumbnail";

export interface ExercisePlanTabProps {
  plans: ExercisePlanView[];
  todayKey: string;
  busyPlanId: string | null;
  busyItemId: string | null;
  onToggleItem: (
    planId: string,
    itemId: string,
    completed: boolean,
    dateKey: string,
  ) => void;
  onOpenExercise: (exercise: ExerciseSummary) => void;
  onSetActive: (plan: ExercisePlanView) => void;
  onToggleCompleted: (plan: ExercisePlanView) => void;
  onEdit: (plan: ExercisePlanView) => void;
  onDelete: (plan: ExercisePlanView) => void;
  onCreate: () => void;
}

function normalizeDay(dayOfWeek: number): number {
  if (!Number.isInteger(dayOfWeek)) return 0;
  return ((dayOfWeek % 7) + 7) % 7;
}

function getFocusIcon(focus: string): { icon: LucideIcon; className: string } {
  const normalized = focus.toLowerCase();
  if (normalized.includes("cardio")) {
    return { icon: HeartPulse, className: "text-rose-600 dark:text-rose-400" };
  }
  if (normalized.includes("flex")) {
    return {
      icon: StretchHorizontal,
      className: "text-sky-600 dark:text-sky-400",
    };
  }
  if (normalized.includes("high") || normalized.includes("hiit")) {
    return { icon: Flame, className: "text-red-600 dark:text-red-400" };
  }
  return { icon: Dumbbell, className: "text-primary" };
}

function itemMeta(item: ExercisePlanItemView): string {
  const parts: string[] = [];
  if (item.exercise) {
    parts.push(formatExerciseLabel(item.exercise.target));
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

export function ExercisePlanTab({
  plans,
  todayKey,
  busyPlanId,
  busyItemId,
  onToggleItem,
  onOpenExercise,
  onSetActive,
  onToggleCompleted,
  onEdit,
  onDelete,
  onCreate,
}: ExercisePlanTabProps) {
  const focusPlan =
    plans.find((plan) => plan.isActive && !plan.completed) ??
    plans.find((plan) => !plan.completed) ??
    plans[0] ??
    null;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedPlan =
    plans.find((plan) => plan.id === selectedId) ?? focusPlan ?? null;
  const week = exerciseWeekKeys(todayKey);

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[300px_minmax(0,1fr)]">
      <BlurFade delay={0.04}>
        <aside
          aria-label="Your plans"
          className="space-y-2.5 lg:sticky lg:top-2"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading text-sm font-semibold tracking-tight">
              Plans <span className="text-muted-foreground">({plans.length})</span>
            </h2>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onCreate}
              className="h-8 gap-1 rounded-full px-3 text-xs"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              New plan
            </Button>
          </div>

          <div className="space-y-2">
            {plans.map((plan) => {
              const busy = busyPlanId === plan.id;
              const selected = selectedPlan?.id === plan.id;
              const focusIcon = getFocusIcon(plan.focus);
              const FocusIcon = focusIcon.icon;
              const progress = Math.max(0, Math.min(100, Math.round(plan.progress)));
              return (
                <div
                  key={plan.id}
                  aria-busy={busy || undefined}
                  className={cn(
                    "flex items-center gap-1 rounded-2xl border bg-card p-1.5 transition-colors",
                    selected
                      ? "border-primary/50 bg-primary/[0.04]"
                      : "border-border/60 hover:border-border",
                    busy && "opacity-70",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(plan.id)}
                    aria-pressed={selected}
                    className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-2 py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                  >
                    <span
                      aria-hidden="true"
                      className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted/60"
                    >
                      <FocusIcon className={cn("size-4", focusIcon.className)} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span className="truncate text-sm font-semibold tracking-tight">
                          {plan.name}
                        </span>
                        {plan.isActive && !plan.completed && (
                          <span
                            aria-hidden="true"
                            className="size-1.5 shrink-0 rounded-full bg-primary"
                          />
                        )}
                        {plan.completed && (
                          <CheckCircle2
                            className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                            aria-label="Completed"
                          />
                        )}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                        {plan.focus} · {plan.durationMinutes} min ·{" "}
                        {plan.completed ? "Done" : `${progress}%`}
                      </span>
                    </span>
                  </button>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        disabled={busy}
                        aria-label={`Actions for ${plan.name}`}
                        className="size-9 shrink-0 rounded-full text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                      >
                        <MoreHorizontal className="size-4" aria-hidden="true" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                      <DropdownMenuItem
                        disabled={plan.isActive && !plan.completed}
                        onClick={() => onSetActive(plan)}
                      >
                        <Play aria-hidden="true" />
                        Set as active
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onEdit(plan)}>
                        <Pencil aria-hidden="true" />
                        Edit plan
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onToggleCompleted(plan)}>
                        {plan.completed ? (
                          <RotateCcw aria-hidden="true" />
                        ) : (
                          <CheckCircle2 aria-hidden="true" />
                        )}
                        {plan.completed ? "Reopen plan" : "Mark complete"}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => onDelete(plan)}
                        className="text-destructive focus:text-destructive"
                      >
                        <Trash2 aria-hidden="true" />
                        Delete plan
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              );
            })}
          </div>
        </aside>
      </BlurFade>

      {selectedPlan && (
        <BlurFade delay={0.08}>
          <section
            aria-label={`${selectedPlan.name} weekly schedule`}
            className="min-w-0 overflow-hidden rounded-2xl border border-border/70 bg-card"
          >
            <PlanBoardHeader
              plan={selectedPlan}
              busy={busyPlanId === selectedPlan.id}
              onSetActive={() => onSetActive(selectedPlan)}
              onToggleCompleted={() => onToggleCompleted(selectedPlan)}
              onEdit={() => onEdit(selectedPlan)}
              onDelete={() => onDelete(selectedPlan)}
            />

            <div className="divide-y divide-border/60">
              {DAY_LABELS.map((dayLabel, dayOfWeek) => {
                const dateKey = week.dateKeys[dayOfWeek];
                const date = parseDateKey(dateKey);
                const dayItems = selectedPlan.items
                  .filter((item) => normalizeDay(item.dayOfWeek) === dayOfWeek)
                  .sort((a, b) => a.order - b.order);
                const isToday = dateKey === todayKey;
                return (
                  <div
                    key={dayOfWeek}
                    className={cn(
                      "grid gap-3 px-4 py-3.5 sm:grid-cols-[84px_minmax(0,1fr)] sm:px-5",
                      isToday && "bg-primary/[0.03]",
                    )}
                  >
                    <div className="flex items-center gap-2 sm:flex-col sm:items-start sm:gap-0.5">
                      <p className="flex items-center gap-1.5 text-sm font-semibold tracking-tight">
                        {DAY_NAMES[dayOfWeek]}
                        {isToday && (
                          <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-primary">
                            Today
                          </span>
                        )}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {date.toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          timeZone: "UTC",
                        })}
                      </p>
                    </div>

                    {dayItems.length === 0 ? (
                      <p className="flex items-center text-xs text-muted-foreground">
                        Rest day
                      </p>
                    ) : (
                      <ul className="grid gap-2 sm:grid-cols-2 2xl:grid-cols-3">
                        {dayItems.map((item) => {
                          const done =
                            item.completedDates?.includes(dateKey) ??
                            item.completed;
                          const busy = busyItemId === item.id;
                          const exercise = item.exercise;
                          return (
                            <li
                              key={item.id}
                              className={cn(
                                "flex items-center gap-2 rounded-xl border border-border/60 bg-background/40 p-2 transition-colors",
                                done && "bg-muted/30",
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
                                  image={exercise?.image ?? null}
                                  alt={item.name}
                                  className="size-10"
                                />
                                <span className="min-w-0 flex-1">
                                  <span
                                    className={cn(
                                      "block truncate text-xs font-semibold",
                                      done
                                        ? "text-muted-foreground line-through decoration-muted-foreground/50"
                                        : "text-foreground",
                                    )}
                                  >
                                    {item.name}
                                  </span>
                                  <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">
                                    {itemMeta(item)}
                                  </span>
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onToggleItem(
                                    selectedPlan.id,
                                    item.id,
                                    !done,
                                    dateKey,
                                  )
                                }
                                disabled={busy}
                                aria-pressed={done}
                                aria-label={`Mark ${item.name} ${
                                  done ? "incomplete" : "complete"
                                } for ${dayLabel}`}
                                className={cn(
                                  "flex size-8 shrink-0 items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-wait disabled:opacity-60",
                                  done
                                    ? "border-primary bg-primary text-primary-foreground"
                                    : "border-border bg-card text-muted-foreground hover:border-primary/60 hover:text-foreground",
                                )}
                              >
                                {busy ? (
                                  <Loader2
                                    className="size-3 animate-spin"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <Check
                                    className={cn(
                                      "size-3.5",
                                      !done && "opacity-35",
                                    )}
                                    strokeWidth={3}
                                    aria-hidden="true"
                                  />
                                )}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </BlurFade>
      )}
    </div>
  );
}

function PlanBoardHeader({
  plan,
  busy,
  onSetActive,
  onToggleCompleted,
  onEdit,
  onDelete,
}: {
  plan: ExercisePlanView;
  busy: boolean;
  onSetActive: () => void;
  onToggleCompleted: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const progress = Math.max(0, Math.min(100, Math.round(plan.progress)));
  const description = plan.description?.trim();
  return (
    <div className="space-y-4 border-b border-border/60 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-medium text-muted-foreground">
            <span className="rounded-full bg-muted/60 px-2 py-0.5">
              {plan.focus}
            </span>
            <span className="rounded-full bg-muted/60 px-2 py-0.5">
              {plan.difficulty}
            </span>
            <span className="rounded-full bg-muted/60 px-2 py-0.5">
              {plan.durationMinutes} min
            </span>
            <span className="rounded-full bg-muted/60 px-2 py-0.5">
              {plan.frequencyPerWeek}×/week
            </span>
            {plan.isActive && !plan.completed && (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 font-semibold text-primary">
                <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
                Active
              </span>
            )}
            {plan.completed && (
              <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 font-semibold text-emerald-600 dark:text-emerald-400">
                Completed
              </span>
            )}
          </div>
          <h2 className="mt-1 font-heading text-xl font-semibold leading-tight tracking-tight">
            {plan.name}
          </h2>
          {description && (
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {!plan.isActive && !plan.completed && (
            <Button
              type="button"
              size="sm"
              onClick={onSetActive}
              disabled={busy}
              className="h-8 rounded-full px-3 text-xs"
            >
              {busy ? (
                <Loader2 className="size-3 animate-spin" aria-hidden="true" />
              ) : (
                <Play className="size-3" aria-hidden="true" />
              )}
              Set active
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onEdit}
            disabled={busy}
            className="h-8 gap-1 rounded-full px-3 text-xs"
          >
            <Pencil className="size-3" aria-hidden="true" />
            Edit
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onToggleCompleted}
            disabled={busy}
            className="h-8 gap-1 rounded-full px-3 text-xs"
          >
            {plan.completed ? (
              <RotateCcw className="size-3" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="size-3" aria-hidden="true" />
            )}
            {plan.completed ? "Reopen" : "Mark complete"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onDelete}
            disabled={busy}
            aria-label={`Delete ${plan.name}`}
            className="size-8 rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <div>
        <div className="flex items-baseline justify-between gap-3 text-xs">
          <span className="text-muted-foreground">
            {plan.completedItemCount} of {plan.itemCount} exercises done this
            week
          </span>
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
          className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted"
        >
          <div
            className={cn(
              "h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none",
              plan.completed ? "bg-emerald-500" : "bg-primary",
            )}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
