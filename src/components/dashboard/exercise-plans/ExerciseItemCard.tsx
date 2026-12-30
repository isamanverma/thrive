"use client";

import {
  Check,
  GripVertical,
  Loader2,
  Minus,
  Pencil,
  Trash2,
  Undo2,
} from "lucide-react";

import { formatExerciseLabel } from "@/lib/exerciseLabels";
import type { ExercisePlanItemView } from "@/lib/exercisePlans";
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
  skipped?: boolean;
  onDragHandlePointerDown?: (
    event: React.PointerEvent<HTMLButtonElement>,
  ) => void;
  onToggle: () => void;
  onOpen: (item: ExercisePlanItemView) => void;
  onDelete?: (item: ExercisePlanItemView) => void;
}

export function ExerciseItemCard({
  item,
  dateKey,
  completed,
  planName,
  step,
  variant = "wide",
  busy = false,
  skipped = false,
  onDragHandlePointerDown,
  onToggle,
  onOpen,
  onDelete,
}: ExerciseItemCardProps) {
  const info = cardInfo(item);
  const exercise = item.exercise;
  const isWeek = variant === "week";

  const badges = completed ? (
    <span className="absolute right-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm sm:right-2 sm:top-2 sm:size-5">
      <Check className="size-2.5 sm:size-3" strokeWidth={3} aria-hidden="true" />
    </span>
  ) : skipped ? (
    <span className="absolute right-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-muted text-muted-foreground shadow-sm sm:right-2 sm:top-2 sm:size-5">
      <Minus className="size-2.5 sm:size-3" strokeWidth={3} aria-hidden="true" />
    </span>
  ) : null;

  const stepLabel =
    step !== undefined ? `#${String(step).padStart(2, "0")}` : null;

  const image = (
    <ExerciseThumbnail
      image={exercise?.image ?? null}
      alt={item.name}
      name={item.name}
      category={item.category}
      muscleGroup={item.muscleGroup}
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
        isWeek ? "aspect-[16/10] w-full" : "size-24 rounded-xl border border-border/50",
      )}
    >
      {image}
      {isWeek && onDragHandlePointerDown && (
        <button
          type="button"
          data-card-action="true"
          aria-label={`Drag ${item.name} to another day`}
          title="Drag to reschedule"
          onPointerDown={onDragHandlePointerDown}
          className="absolute left-1.5 top-1.5 z-10 flex size-6 cursor-grab touch-none items-center justify-center rounded-lg border border-border/70 bg-background/95 text-muted-foreground shadow-sm backdrop-blur-sm transition-colors hover:border-primary/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:cursor-grabbing sm:left-2 sm:top-2 sm:size-7"
        >
          <GripVertical className="size-3 sm:size-3.5" aria-hidden="true" />
        </button>
      )}
      {badges}
    </div>
  );

  const toggleButton = skipped && !completed ? (
    <span
      title="Skipped — replaced by another activity"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full border border-dashed border-border/70 text-muted-foreground/60",
        isWeek ? "size-8 sm:size-9" : "size-11",
      )}
    >
      <Minus className={cn(isWeek ? "size-3.5" : "size-4")} aria-hidden="true" />
      <span className="sr-only">Skipped</span>
    </span>
  ) : (
    <button
      type="button"
      data-no-drag="true"
      data-date={dateKey}
      data-card-action="true"
      disabled={busy}
      onClick={onToggle}
      aria-pressed={completed}
      aria-label={`Mark ${item.name} ${completed ? "not done" : "done"}`}
      title={completed ? "Mark not done" : "Mark done"}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:opacity-50",
        isWeek ? "size-8 sm:size-9" : "size-11",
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

  const actionButtons = (
    <div className="flex shrink-0 items-stretch overflow-hidden rounded-lg border border-border/60 bg-background shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      <button
        type="button"
        data-card-action="true"
        onClick={() => onOpen(item)}
        aria-label={`Edit ${item.name}`}
        title="Edit"
        className="flex size-6 items-center justify-center text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/40 sm:size-7"
      >
        <Pencil className="size-3 sm:size-3.5" aria-hidden="true" />
      </button>
      {onDelete && (
        <button
          type="button"
          data-card-action="true"
          onClick={() => onDelete(item)}
          aria-label={`Delete ${item.name}`}
          title="Delete"
          className="flex size-6 items-center justify-center border-l border-border/60 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-destructive/40 sm:size-7"
        >
          <Trash2 className="size-3 sm:size-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );

  if (isWeek) {
    return (
      <div
        className={cn(
          "group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border/60 bg-card transition-colors hover:border-primary/30",
          completed && "bg-muted/20",
          skipped && !completed && "border-dashed bg-muted/15",
        )}
      >
        {media}
        <div className="flex min-w-0 flex-1 flex-col p-2 sm:p-3">
          <div className="mb-1 flex min-w-0 items-center justify-between gap-1 sm:mb-1.5 sm:gap-2">
            <div className="flex min-w-0 items-center gap-1 sm:gap-1.5 text-[8px] font-medium uppercase tracking-[0.08em] text-muted-foreground/70 sm:text-[9px] sm:tracking-[0.1em]">
              {planName && (
                <span className="hidden min-w-0 truncate sm:inline">
                  {planName}
                </span>
              )}
              {stepLabel && (
                <span className="shrink-0 normal-case tracking-normal tabular-nums">
                  {stepLabel}
                </span>
              )}
            </div>
            {actionButtons}
          </div>
          <button
            type="button"
            data-card-action="true"
            onClick={() => onOpen(item)}
            aria-label={`View sets, reps, and details for ${item.name}`}
            title="View details and edit sets/reps"
            className="rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <p
              className={cn(
                "line-clamp-2 min-h-[2.2rem] font-heading text-[13px] font-semibold leading-snug tracking-tight sm:min-h-[2.6rem] sm:text-[15px]",
                completed
                  ? "text-muted-foreground line-through decoration-muted-foreground/50"
                  : skipped
                    ? "text-muted-foreground"
                    : "text-foreground",
              )}
            >
              {item.name}
            </p>
          </button>
          <p className="mt-0.5 truncate text-[9px] text-muted-foreground sm:mt-1 sm:text-[10px]">
            {info.equipment} · {info.target}
          </p>
          <div className="mt-auto flex items-end justify-between gap-1.5 pt-2 sm:gap-2 sm:pt-3">
            <div className="min-w-0">
              <p className="truncate text-[14px] font-bold leading-none tabular-nums text-foreground sm:text-[16px]">
                {info.primaryMetric}
              </p>
              <p className="mt-0.5 min-h-[14px] truncate text-[9px] text-muted-foreground sm:mt-1 sm:min-h-[16px] sm:text-[11px]">
                {info.secondaryMetric}
              </p>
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
        "group flex h-full min-w-0 flex-col rounded-2xl border border-border/60 bg-card p-5 transition-colors hover:border-primary/30",
        completed && "bg-muted/20",
        skipped && !completed && "border-dashed bg-muted/15",
      )}
    >
      <div className="flex items-start gap-4">
        {media}

        <div className="min-w-0 flex-1">
          <div className="mb-1 flex min-w-0 items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2 text-[10px] font-medium uppercase tracking-[0.1em] text-muted-foreground/70">
              {planName && <span className="min-w-0 truncate">{planName}</span>}
              {stepLabel && (
                <span className="shrink-0 normal-case tracking-normal tabular-nums">
                  {stepLabel}
                </span>
              )}
            </div>
            {actionButtons}
          </div>
          <button
            type="button"
            data-card-action="true"
            onClick={() => onOpen(item)}
            aria-label={`View sets, reps, and details for ${item.name}`}
            title="View details and edit sets/reps"
            className="block w-full min-w-0 rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <p
              className={cn(
                "line-clamp-2 min-h-[3.5rem] font-heading text-xl font-semibold leading-snug tracking-tight",
                completed
                  ? "text-muted-foreground line-through decoration-muted-foreground/50"
                  : skipped
                    ? "text-muted-foreground"
                    : "text-foreground",
              )}
            >
              {item.name}
            </p>
            <p className="mt-1.5 flex min-w-0 items-center gap-x-2 whitespace-nowrap text-xs text-muted-foreground">
              <span className="min-w-0 truncate">{info.equipment}</span>
              <span className="shrink-0 text-foreground/25" aria-hidden="true">
                ·
              </span>
              <span className="min-w-0 truncate">{info.target}</span>
            </p>
            <p className="mt-2 line-clamp-2 h-10 text-xs leading-relaxed text-muted-foreground/80">
              {item.notes?.trim() ?? ""}
            </p>
          </button>
        </div>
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
