"use client";

import { useRef } from "react";
import { CheckCircle2, Dumbbell, Moon } from "lucide-react";

import { DAY_LABELS } from "@/lib/exercisePlans";
import type { ExercisePlanItemView } from "@/lib/exercisePlans";
import { parseDateKey } from "@/lib/mealDate";
import { cn } from "@/lib/utils";

import { ExerciseItemCard } from "./ExerciseItemCard";

export interface ExerciseDayViewProps {
  items: ExercisePlanItemView[];
  planNames?: Record<string, string>;
  dateKey: string;
  dayOfWeek: number;
  isToday: boolean;
  busyItemId: string | null;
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
  planNames,
  dateKey,
  dayOfWeek,
  isToday,
  busyItemId,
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
  const isDone = (item: ExercisePlanItemView) =>
    item.completedDates?.includes(dateKey) ?? false;
  const done = items.filter(isDone).length;
  const allDone = items.length > 0 && done === items.length;
  const date = parseDateKey(dateKey);
  const weekdayLabel = isToday
    ? "Today"
    : date.toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });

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
                  "mt-0.5 flex items-center gap-1.5 text-xs tabular-nums text-muted-foreground",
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
                {items.length > 0
                  ? `${done} of ${items.length} done`
                  : "No exercises"}
              </p>
            </div>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-dashed border-border/70 bg-card/50 px-6 text-center">
            <Moon className="size-5 text-muted-foreground" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium">Rest day</p>
            <p className="mt-1 max-w-xs text-xs text-muted-foreground">
              Nothing scheduled for {DAY_LABELS[dayOfWeek]}. Manage plans to
              change your week.
            </p>
          </div>
        ) : (
          <div className="@container">
            <div className="grid grid-cols-1 gap-4 @3xl:grid-cols-2">
              {items.map((item, index) => {
                const completed = isDone(item);
                return (
                  <div key={item.id} className="h-full min-w-0">
                    <ExerciseItemCard
                      item={item}
                      dateKey={dateKey}
                      completed={completed}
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
