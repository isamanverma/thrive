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
  onToggle: () => void;
  onOpen: (exercise: ExerciseSummary) => void;
}

export function ExerciseItemCard({
  item,
  dateKey,
  completed,
  busy = false,
  onToggle,
  onOpen,
}: ExerciseItemCardProps) {
  const info = cardInfo(item);
  const exercise = item.exercise;

  return (
    <div
      className={cn(
        "group flex min-w-0 flex-col rounded-2xl border border-border/60 bg-card p-4 transition-colors hover:border-border",
        completed && "bg-muted/25",
      )}
    >
      <div className="flex items-start gap-3">
        <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-muted">
          <ExerciseThumbnail
            image={exercise?.image ?? null}
            alt={item.name}
            className={cn(
              "size-full rounded-xl",
              completed && "opacity-70 saturate-50",
            )}
          />
          {completed && (
            <span className="absolute right-1 top-1 flex size-5 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm">
              <Check className="size-3" strokeWidth={3} aria-hidden="true" />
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
              "line-clamp-2 text-[15px] font-semibold leading-snug tracking-tight",
              completed
                ? "text-muted-foreground line-through decoration-muted-foreground/50"
                : "text-foreground",
            )}
          >
            {item.name}
          </p>
          <p className="mt-1 truncate text-xs text-muted-foreground">
            {info.equipment} · {info.target}
          </p>
        </button>
      </div>

      {item.notes?.trim() && (
        <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground/80">
          {item.notes.trim()}
        </p>
      )}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-border/50 pt-3">
        <p className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-xs leading-tight tabular-nums text-muted-foreground">
          <span className="font-medium text-foreground/75">
            {info.volume || info.target}
          </span>
          {item.calories !== null && (
            <>
              <span className="text-foreground/25" aria-hidden="true">
                ·
              </span>
              <span>~{item.calories} kcal</span>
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
            "flex size-10 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:opacity-50",
            completed
              ? "bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/20 dark:text-emerald-400"
              : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          {busy ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : completed ? (
            <Undo2 className="size-4" aria-hidden="true" />
          ) : (
            <Check className="size-4" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}
