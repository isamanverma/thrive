"use client";

import { Check, GripVertical, Loader2, Undo2 } from "lucide-react";

import { formatExerciseLabel } from "@/lib/exerciseLabels";
import type { ExercisePlanItemView } from "@/lib/exercisePlans";
import type { ExerciseSummary } from "@/lib/exerciseTypes";
import { cn } from "@/lib/utils";

import { ExerciseThumbnail } from "./ExerciseThumbnail";

function cardInfo(item: ExercisePlanItemView) {
  const target = item.exercise
    ? formatExerciseLabel(item.exercise.target)
    : item.muscleGroup?.trim() || formatExerciseLabel(item.category);
  const equipment = item.exercise
    ? formatExerciseLabel(item.exercise.equipment)
    : "Custom";
  let setsReps = "";
  if (item.sets !== null && item.reps !== null) {
    setsReps = `${item.sets} × ${item.reps}`;
  } else if (item.sets !== null) {
    setsReps = `${item.sets} sets`;
  } else if (item.reps !== null) {
    setsReps = `${item.reps} reps`;
  }
  const duration =
    item.durationMinutes !== null ? `${item.durationMinutes} min` : "";
  const primaryMetric = setsReps || duration || target;
  const secondaryMetric = setsReps && duration ? duration : "";
  return { target, equipment, setsReps, duration, primaryMetric, secondaryMetric };
}

export interface ExerciseItemCardProps {
  item: ExercisePlanItemView;
  dateKey: string;
  completed: boolean;
  planName?: string | null;
  step?: number;
  variant?: "wide" | "week";
  busy?: boolean;
  onDragHandlePointerDown?: (
    event: React.PointerEvent<HTMLButtonElement>,
  ) => void;
  onToggle: () => void;
  onOpen: (exercise: ExerciseSummary) => void;
}

export function ExerciseItemCard({
  item,
  dateKey,
  completed,
  planName,
  step,
  variant = "wide",
  busy = false,
  onDragHandlePointerDown,
  onToggle,
  onOpen,
}: ExerciseItemCardProps) {
  const info = cardInfo(item);
  const exercise = item.exercise;
  const isWeek = variant === "week";

  const badges = completed ? (
    <span className="absolute right-2 top-2 flex size-5 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm">
      <Check className="size-3" strokeWidth={3} aria-hidden="true" />
    </span>
  ) : null;

  const stepLabel =
    step !== undefined ? `#${String(step).padStart(2, "0")}` : null;

  const image = (
    <ExerciseThumbnail
      image={exercise?.image ?? null}
      alt={item.name}
      className={cn(
        "size-full",
        completed && "opacity-70 saturate-50",
      )}
    />
  );

  const media = (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden bg-white",
        isWeek ? "aspect-[4/3] w-full" : "size-24 rounded-xl border border-border/50",
      )}
    >
      {image}
      {isWeek && onDragHandlePointerDown && (
        <button
          type="button"
          aria-label={`Drag ${item.name} to another day`}
          title="Drag to reschedule"
          onPointerDown={onDragHandlePointerDown}
          className="absolute left-2 top-2 z-10 flex size-7 cursor-grab touch-none items-center justify-center rounded-lg border border-border/70 bg-background/95 text-muted-foreground shadow-sm backdrop-blur-sm transition-colors hover:border-primary/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:cursor-grabbing"
        >
          <GripVertical className="size-3.5" aria-hidden="true" />
        </button>
      )}
      {badges}
    </div>
  );

  const toggleButton = (
    <button
      type="button"
      data-no-drag="true"
      data-date={dateKey}
      disabled={busy}
      onClick={onToggle}
      aria-pressed={completed}
      aria-label={`Mark ${item.name} ${completed ? "not done" : "done"}`}
      title={completed ? "Mark not done" : "Mark done"}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:opacity-50",
        isWeek ? "size-9" : "size-11",
        completed
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 dark:text-emerald-400"
          : "border-border/70 bg-card text-muted-foreground hover:border-primary/40 hover:bg-primary/10 hover:text-primary",
      )}
    >
      {busy ? (
        <Loader2 className={cn(isWeek ? "size-3.5" : "size-4", "animate-spin")} aria-hidden="true" />
      ) : completed ? (
        <Undo2 className={cn(isWeek ? "size-3.5" : "size-4")} aria-hidden="true" />
      ) : (
        <Check className={cn(isWeek ? "size-3.5" : "size-4")} aria-hidden="true" />
      )}
    </button>
  );

  if (isWeek) {
    return (
      <div
        className={cn(
          "group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border/60 bg-card transition-colors hover:border-primary/30",
          completed && "bg-muted/20",
        )}
      >
        {media}
        <div className="flex min-w-0 flex-1 flex-col p-3">
          {(planName || stepLabel) && (
            <div className="mb-1 flex min-w-0 items-center justify-between gap-2 text-[9px] font-medium uppercase tracking-[0.1em] text-muted-foreground/70">
              <span className="min-w-0 truncate">{planName ?? ""}</span>
              {stepLabel && (
                <span className="shrink-0 normal-case tracking-normal tabular-nums">
                  {stepLabel}
                </span>
              )}
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              if (exercise) onOpen(exercise);
            }}
            disabled={!exercise}
            aria-label={
              exercise
                ? `View instructions for ${item.name}`
                : `${item.name} (custom exercise)`
            }
            className="rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-default"
          >
            <p
              className={cn(
                "line-clamp-2 font-heading text-[15px] font-semibold leading-snug tracking-tight",
                completed
                  ? "text-muted-foreground line-through decoration-muted-foreground/50"
                  : "text-foreground",
              )}
            >
              {item.name}
            </p>
          </button>
          <p className="mt-1 truncate text-[10px] text-muted-foreground">
            {info.equipment} · {info.target}
          </p>
          <div className="mt-auto flex items-end justify-between gap-2 pt-3">
            <div className="min-w-0">
              <p className="truncate text-[16px] font-bold leading-none tabular-nums text-foreground">
                {info.primaryMetric}
              </p>
              {info.secondaryMetric && (
                <p className="mt-1 truncate text-[11px] text-muted-foreground">
                  {info.secondaryMetric}
                </p>
              )}
            </div>
            {toggleButton}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "group flex min-w-0 flex-col rounded-2xl border border-border/60 bg-card p-5 transition-colors hover:border-primary/30",
        completed && "bg-muted/20",
      )}
    >
      <div className="flex items-start gap-4">
        {media}

        <button
          type="button"
          onClick={() => {
            if (exercise) onOpen(exercise);
          }}
          disabled={!exercise}
          aria-label={
            exercise
              ? `View instructions for ${item.name}`
              : `${item.name} (custom exercise)`
          }
          className="min-w-0 flex-1 rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-default"
        >
          {(planName || stepLabel) && (
            <div className="mb-1 flex min-w-0 items-center justify-between gap-3 text-[10px] font-medium uppercase tracking-[0.1em] text-muted-foreground/70">
              <span className="min-w-0 truncate">{planName ?? ""}</span>
              {stepLabel && (
                <span className="shrink-0 normal-case tracking-normal tabular-nums">
                  {stepLabel}
                </span>
              )}
            </div>
          )}
          <p
            className={cn(
              "line-clamp-2 font-heading text-xl font-semibold leading-snug tracking-tight",
              completed
                ? "text-muted-foreground line-through decoration-muted-foreground/50"
                : "text-foreground",
            )}
          >
            {item.name}
          </p>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
            <span>{info.equipment}</span>
            <span className="text-foreground/25" aria-hidden="true">
              ·
            </span>
            <span>{info.target}</span>
          </p>
          {item.notes?.trim() && (
            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground/80">
              {item.notes.trim()}
            </p>
          )}
        </button>
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-border/50 pt-3.5">
        <p className="flex min-w-0 items-baseline gap-x-2 text-muted-foreground">
          <span className="truncate text-lg font-bold tabular-nums leading-none text-foreground">
            {info.primaryMetric}
          </span>
          {info.secondaryMetric && (
            <span className="truncate text-sm tabular-nums">
              {info.secondaryMetric}
            </span>
          )}
        </p>
        {toggleButton}
      </div>
    </div>
  );
}
