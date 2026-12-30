"use client";

import { useRef } from "react";
import { CheckCircle2, Dumbbell, Moon } from "lucide-react";

import { ExerciseActivityCard } from "@/components/dashboard/ExerciseActivityCard";
import {
  summarizeExerciseDay,
  type ExerciseActivityView,
} from "@/lib/exerciseActivities";
import { DAY_LABELS } from "@/lib/exercisePlans";
import type { ExercisePlanItemView } from "@/lib/exercisePlans";
import { parseDateKey } from "@/lib/mealDate";
import { cn } from "@/lib/utils";

import { ExerciseItemCard } from "./ExerciseItemCard";

export interface ExerciseDayViewProps {
  items: ExercisePlanItemView[];
  activities?: ExerciseActivityView[];
  planNames?: Record<string, string>;
  dateKey: string;
  dayOfWeek: number;
  isToday: boolean;
  busyItemId: string | null;
  onEditActivity?: (activity: ExerciseActivityView) => void;
  onDeleteActivity?: (activity: ExerciseActivityView) => void;
  onToggleItem: (
    planId: string,
    itemId: string,
    completed: boolean,
    dateKey: string,
  ) => void;
  onOpenExercise: (item: ExercisePlanItemView) => void;
  onDeleteItem?: (item: ExercisePlanItemView) => void;
  onNavigateDay?: (direction: "prev" | "next") => void;
}

const SWIPE_MIN_DISTANCE = 56;
const SWIPE_MAX_DURATION_MS = 800;

export function ExerciseDayView({
  items: allItems,
  activities = [],
  planNames,
  dateKey,
  dayOfWeek,
  isToday,
  busyItemId,
  onEditActivity,
  onDeleteActivity,
  onToggleItem,
  onOpenExercise,
  onDeleteItem,
  onNavigateDay,
}: ExerciseDayViewProps) {
  const touchStartRef = useRef<{ x: number; y: number; t: number } | null>(null);

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    if (!onNavigateDay || event.touches.length !== 1) {
      touchStartRef.current = null;
      return;
    }
    const touch = event.touches[0];
    touchStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      t: Date.now(),
    };
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || !onNavigateDay || event.changedTouches.length === 0) {
      return;
    }
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    const elapsed = Date.now() - start.t;
    if (
      Math.abs(dx) < SWIPE_MIN_DISTANCE ||
      Math.abs(dx) <= Math.abs(dy) * 1.5 ||
      elapsed > SWIPE_MAX_DURATION_MS
    ) {
      return;
    }
    onNavigateDay(dx < 0 ? "next" : "prev");
  };
  const items = allItems
    .filter((item) => item.dayOfWeek === dayOfWeek)
    .sort((a, b) => a.order - b.order);
  const dayActivities = activities.filter(
    (activity) => activity.date === dateKey,
  );
  const isDone = (item: ExercisePlanItemView) =>
    item.completedDates?.includes(dateKey) ?? false;
  const summary = summarizeExerciseDay(
    items.map((item) => ({
      completed: isDone(item),
      durationMinutes: item.durationMinutes,
    })),
    dayActivities,
  );
  const allDone =
    summary.requiredTotal > 0 &&
    summary.completedTotal === summary.requiredTotal;
  const date = parseDateKey(dateKey);
  const weekdayLabel = isToday
    ? "Today"
    : date.toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });

  const progressText =
    items.length > 0
      ? `${summary.completedTotal} of ${summary.requiredTotal} done${
          summary.skippedCount > 0
            ? ` · ${summary.skippedCount} skipped`
            : ""
        }`
      : dayActivities.length > 0
        ? `${summary.completedTotal} of ${summary.requiredTotal} done`
        : "No exercises";

  return (
    <div
      className="mx-auto flex w-full min-w-0 max-w-3xl flex-1 flex-col gap-5"
      style={onNavigateDay ? { touchAction: "pan-y" } : undefined}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={() => {
        touchStartRef.current = null;
      }}
    >
      <section aria-label="Selected day workout" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-full border border-primary/25 bg-primary/10 text-primary"
            >
              <Dumbbell className="size-4" />
            </span>
            <div className="min-w-0">
              <h2 className="font-heading text-lg font-semibold tracking-tight">
                Workout
              </h2>
              <p
                className={cn(
                  "mt-0.5 flex flex-wrap items-center gap-1.5 text-xs tabular-nums text-muted-foreground",
                  allDone && "font-medium text-emerald-600 dark:text-emerald-400",
                )}
              >
                <span className="font-medium uppercase tracking-[0.12em]">
                  {weekdayLabel}
                </span>
                <span aria-hidden="true">·</span>
                {allDone && (
                  <CheckCircle2 className="size-3.5" aria-hidden="true" />
                )}
                {progressText}
              </p>
            </div>
          </div>
        </div>

        {dayActivities.length > 0 && (
          <div className="@container">
            <div className="grid gap-2 @2xl:grid-cols-2">
              {dayActivities.map((activity) => (
                <ExerciseActivityCard
                  key={activity.id}
                  activity={activity}
                  onEdit={
                    onEditActivity
                      ? () => onEditActivity(activity)
                      : undefined
                  }
                  onDelete={
                    onDeleteActivity
                      ? () => onDeleteActivity(activity)
                      : undefined
                  }
                />
              ))}
            </div>
          </div>
        )}

        {items.length === 0 && dayActivities.length === 0 ? (
          <div className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-dashed border-border/70 bg-card/50 px-6 text-center">
            <Moon className="size-5 text-muted-foreground" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium">Rest day</p>
            <p className="mt-1 max-w-xs text-xs text-muted-foreground">
              Nothing scheduled for {DAY_LABELS[dayOfWeek]}. Manage plans to
              change your week.
            </p>
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border/70 bg-card/50 px-4 py-5 text-center text-xs text-muted-foreground">
            Rest day in your plan — movement logged above.
          </div>
        ) : (
          <div className="@container">
            <div className="grid grid-cols-1 gap-4 @3xl:grid-cols-2">
              {items.map((item, index) => {
                const completed = isDone(item);
                const skipped = summary.isReplaced && !completed;
                return (
                  <div key={item.id} className="h-full min-w-0">
                    <ExerciseItemCard
                      item={item}
                      dateKey={dateKey}
                      completed={completed}
                      skipped={skipped}
                      planName={planNames?.[item.planId]}
                      step={index + 1}
                      busy={busyItemId === item.id}
                      onToggle={() =>
                        onToggleItem(
                          item.planId,
                          item.id,
                          !completed,
                          dateKey,
                        )
                      }
                      onOpen={onOpenExercise}
                      onDelete={onDeleteItem}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
