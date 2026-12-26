"use client";

import { useMemo, useState } from "react";
import {
  Check,
  CheckCheck,
  Loader2,
  Pencil,
  Play,
  RotateCcw,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  DAY_LABELS,
  scheduledDateForItemInWeek,
  type ExercisePlanItemView,
  type ExercisePlanView,
} from "@/lib/exercisePlans";
import { toLocalDateKey } from "@/lib/mealDate";
import { cn } from "@/lib/utils";

export interface ExercisePlanDetailSheetProps {
  plan: ExercisePlanView | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  busyPlanId: string | null;
  busyItemId: string | null;
  onToggleItem: (
    planId: string,
    itemId: string,
    completed: boolean,
    dateKey: string,
  ) => void;
  onSetActive: (planId: string) => void;
  onToggleCompleted: (planId: string, completed: boolean) => void;
  onEdit: (plan: ExercisePlanView) => void;
  onDelete: (planId: string) => void;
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
  if (item.calories !== null) {
    parts.push(`${item.calories} kcal`);
  }
  return parts.join(" · ");
}

interface DayGroup {
  dayOfWeek: number;
  label: string;
  items: ExercisePlanItemView[];
}

export function ExercisePlanDetailSheet({
  plan,
  open,
  onOpenChange,
  busyPlanId,
  busyItemId,
  onToggleItem,
  onSetActive,
  onToggleCompleted,
  onEdit,
  onDelete,
}: ExercisePlanDetailSheetProps) {
  const weeklySchedule = useMemo<DayGroup[]>(() => {
    if (!plan) return [];
    return DAY_LABELS.map((label, dayOfWeek) => ({
      dayOfWeek,
      label,
      items: plan.items
        .filter((item) => normalizeDay(item.dayOfWeek) === dayOfWeek)
        .sort((a, b) => a.order - b.order),
    })).filter((group) => group.items.length > 0);
  }, [plan]);

  const [todayKey] = useState(() => toLocalDateKey(new Date()));

  const isOpen = open && Boolean(plan);

  if (!plan) {
    return (
      <Sheet open={false} onOpenChange={onOpenChange}>
        <SheetContent
          side="right"
          className="flex w-full flex-col gap-0 overflow-y-auto p-0 sm:max-w-lg data-[side=right]:w-full data-[side=right]:sm:max-w-lg"
        />
      </Sheet>
    );
  }

  const isPlanBusy = busyPlanId === plan.id;
  const progress = Math.max(0, Math.min(100, Math.round(plan.progress)));
  const description = plan.description?.trim();

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 overflow-y-auto p-0 sm:max-w-lg data-[side=right]:w-full data-[side=right]:sm:max-w-lg"
      >
        <SheetHeader className="shrink-0 gap-2 border-b border-border/60 p-6 pr-14 text-left">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-muted-foreground">
            <span>
              {plan.focus} · {plan.difficulty}
            </span>
            {plan.isActive && !plan.completed && (
              <span className="inline-flex items-center gap-1.5 font-semibold text-primary">
                <span
                  className="size-1.5 rounded-full bg-primary"
                  aria-hidden="true"
                />
                Active
              </span>
            )}
            {plan.completed && (
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                Completed
              </span>
            )}
          </div>

          <SheetTitle className="font-heading text-xl font-semibold leading-tight tracking-tight">
            {plan.name}
          </SheetTitle>
          <SheetDescription
            className={cn(
              "text-sm leading-relaxed",
              !description && "sr-only",
            )}
          >
            {description ??
              `Weekly schedule and progress for ${plan.name}.`}
          </SheetDescription>

          <p className="text-xs text-muted-foreground">
            {plan.durationMinutes} min · {plan.frequencyPerWeek}× per week
          </p>
        </SheetHeader>

        <div className="min-h-0 flex-1 space-y-7 overflow-y-auto p-6">
          {/* Progress */}
          <section aria-label="Plan progress" className="space-y-2">
            <div className="flex items-baseline justify-between gap-3 text-xs">
              <span className="text-muted-foreground">
                {plan.completedItemCount} of {plan.itemCount} exercises done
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
              className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
            >
              <div
                className={cn(
                  "h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none",
                  plan.completed ? "bg-emerald-500" : "bg-primary",
                )}
                style={{ width: `${progress}%` }}
              />
            </div>
          </section>

          {/* Schedule */}
          <section aria-label="Weekly schedule" className="space-y-5">
            <h3 className="font-heading text-sm font-semibold tracking-tight">
              Schedule
            </h3>

            {weeklySchedule.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No exercises in this plan yet. Edit it to add some.
              </p>
            ) : (
              weeklySchedule.map((group) => (
                <div key={group.dayOfWeek} className="space-y-1">
                  <h4 className="px-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    {group.label}
                  </h4>
                  <div>
                    {group.items.map((item) => {
                      const isItemBusy = busyItemId === item.id;
                      const isItemDisabled = isItemBusy || isPlanBusy;
                      const meta = getItemMeta(item);
                      const itemDateKey = scheduledDateForItemInWeek(
                        todayKey,
                        item.dayOfWeek,
                      );
                      const itemCompleted =
                        item.completedDates?.includes(itemDateKey) ??
                        item.completed;

                      return (
                        <div
                          key={item.id}
                          className="flex items-start gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-muted/30"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              onToggleItem(
                                plan.id,
                                item.id,
                                !itemCompleted,
                                itemDateKey,
                              )
                            }
                            disabled={isItemDisabled}
                            aria-pressed={itemCompleted}
                            aria-label={`Mark ${item.name} ${
                              itemCompleted ? "incomplete" : "complete"
                            }`}
                            className={cn(
                              "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-popover disabled:cursor-wait disabled:opacity-60",
                              itemCompleted
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border hover:border-primary/60",
                            )}
                          >
                            {isItemBusy ? (
                              <Loader2
                                className="size-3 animate-spin"
                                aria-hidden="true"
                              />
                            ) : itemCompleted ? (
                              <Check
                                className="size-3"
                                strokeWidth={3}
                                aria-hidden="true"
                              />
                            ) : null}
                          </button>

                          <div className="min-w-0 flex-1">
                            <p
                              className={cn(
                                "text-sm font-medium leading-snug",
                                itemCompleted
                                  ? "text-muted-foreground line-through decoration-muted-foreground/50"
                                  : "text-foreground",
                              )}
                            >
                              {item.name}
                            </p>
                            {meta && (
                              <p className="mt-0.5 text-xs text-muted-foreground">
                                {meta}
                              </p>
                            )}
                            {item.notes?.trim() && (
                              <p className="mt-1 text-xs leading-relaxed text-muted-foreground/80">
                                {item.notes.trim()}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </section>
        </div>

        {/* Actions */}
        <div
          className="shrink-0 space-y-2 border-t border-border/60 bg-popover p-4 sm:p-6"
          aria-busy={isPlanBusy}
        >
          {isPlanBusy && (
            <p
              role="status"
              className="flex items-center gap-1.5 text-xs text-muted-foreground"
            >
              <Loader2 className="size-3 animate-spin" aria-hidden="true" />
              Updating plan…
            </p>
          )}

          {!plan.isActive && (
            <Button
              type="button"
              className="w-full rounded-full"
              onClick={() => onSetActive(plan.id)}
              disabled={isPlanBusy}
            >
              {isPlanBusy ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <Play aria-hidden="true" />
              )}
              Set active
            </Button>
          )}

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Button
              type="button"
              variant="outline"
              className="w-full rounded-full"
              onClick={() => onEdit(plan)}
              disabled={isPlanBusy}
            >
              <Pencil aria-hidden="true" />
              Edit plan
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full rounded-full"
              onClick={() => onToggleCompleted(plan.id, !plan.completed)}
              disabled={isPlanBusy}
            >
              {plan.completed ? (
                <RotateCcw aria-hidden="true" />
              ) : (
                <CheckCheck aria-hidden="true" />
              )}
              {plan.completed ? "Reopen plan" : "Mark complete"}
            </Button>
          </div>

          <Button
            type="button"
            variant="ghost"
            className="w-full rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={() => onDelete(plan.id)}
            disabled={isPlanBusy}
          >
            <Trash2 aria-hidden="true" />
            Delete plan
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
