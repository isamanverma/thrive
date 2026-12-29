"use client";

import { Check, Loader2, Undo2 } from "lucide-react";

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
    volume: volumeParts.join(" · "),
  };
}

export interface ExerciseItemCardProps {
  item: ExercisePlanItemView;
  dateKey: string;
  completed: boolean;
  busy?: boolean;
  compact?: boolean;
  onToggle: () => void;
  onOpen: (exercise: ExerciseSummary) => void;
}

export function ExerciseItemCard({
  item,
  dateKey,
  completed,
  busy = false,
  compact = false,
  onToggle,
  onOpen,
}: ExerciseItemCardProps) {
  const info = cardInfo(item);
  const exercise = item.exercise;

  return (
    <div
      className={cn(
        "group rounded-2xl border border-border/60 bg-card transition-colors hover:border-border",
        compact ? "p-2.5" : "p-3",
      )}
    >
      <div className={cn("flex items-start", compact ? "gap-2" : "gap-2.5")}>
        <div
          className={cn(
            "relative shrink-0 overflow-hidden rounded-lg bg-muted",
            compact ? "size-9" : "size-10",
          )}
        >
          <ExerciseThumbnail
            image={exercise?.image ?? null}
            alt={item.name}
            className={cn(
              "size-full rounded-lg",
              completed && "opacity-70 saturate-50",
            )}
          />
          {completed && (
            <span className="absolute right-0.5 top-0.5 flex size-4 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm">
              <Check className="size-2.5" strokeWidth={3} aria-hidden="true" />
            </span>
          )}
        </div>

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
          <p
            className={cn(
              "line-clamp-2 font-semibold leading-snug tracking-tight",
              compact ? "text-[12px]" : "text-[13px]",
              completed
                ? "text-muted-foreground line-through decoration-muted-foreground/50"
                : "text-foreground",
            )}
          >
            {item.name}
          </p>
          {!compact && (
            <p className="mt-1 truncate text-[11px] leading-tight text-muted-foreground">
              {info.equipment} · {info.target}
            </p>
          )}
        </button>
      </div>

      {!compact && item.notes?.trim() && (
        <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-muted-foreground/80">
          {item.notes.trim()}
        </p>
      )}

      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-border/50",
          compact ? "mt-2 pt-1.5" : "mt-2.5 pt-2",
        )}
      >
        <p
          className={cn(
            "flex min-w-0 flex-wrap items-center gap-x-1.5 leading-tight tabular-nums text-muted-foreground",
            compact ? "text-[10px]" : "text-[11px]",
          )}
        >
          <span className="truncate font-medium text-foreground/70">
            {info.volume || info.target}
          </span>
          {compact && (
            <>
              <span className="text-foreground/25" aria-hidden="true">
                ·
              </span>
              <span className="truncate">{info.target}</span>
            </>
          )}
        </p>

        <button
          type="button"
          data-date={dateKey}
          disabled={busy}
          onClick={onToggle}
          aria-pressed={completed}
          aria-label={`Mark ${item.name} ${completed ? "not done" : "done"}`}
          title={completed ? "Mark not done" : "Mark done"}
          className={cn(
            "flex shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-50",
            compact ? "size-7" : "size-10 sm:size-8",
            completed
              ? "bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/20 dark:text-emerald-400"
              : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
          )}
        >
          {busy ? (
            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
          ) : completed ? (
            <Undo2 className="size-3.5" aria-hidden="true" />
          ) : (
            <Check className="size-3.5" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}
