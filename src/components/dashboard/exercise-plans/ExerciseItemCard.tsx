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
  planName?: string | null;
  step?: number;
  busy?: boolean;
  onToggle: () => void;
  onOpen: (exercise: ExerciseSummary) => void;
}

export function ExerciseItemCard({
  item,
  dateKey,
  completed,
  planName,
  step,
  busy = false,
  onToggle,
  onOpen,
}: ExerciseItemCardProps) {
  const info = cardInfo(item);
  const exercise = item.exercise;

  return (
    <div
      className={cn(
        "group flex min-w-0 flex-col rounded-2xl border border-border/60 bg-card p-5 transition-colors hover:border-primary/30",
        completed && "bg-muted/20",
      )}
    >
      <div className="flex items-start gap-4">
        <div className="relative size-24 shrink-0 overflow-hidden rounded-xl border border-border/50 bg-muted/40">
          <ExerciseThumbnail
            image={exercise?.image ?? null}
            alt={item.name}
            className={cn(
              "size-full rounded-xl",
              completed && "opacity-70 saturate-50",
            )}
          />
          {step !== undefined && (
            <span
              className={cn(
                "absolute left-1.5 top-1.5 flex size-6 items-center justify-center rounded-full border border-border/60 bg-background/95 text-[11px] font-bold tabular-nums shadow-sm",
                completed
                  ? "border-emerald-500/40 bg-emerald-500 text-white"
                  : "text-foreground",
              )}
              aria-label={`Step ${step}`}
            >
              {step}
            </span>
          )}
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
          {planName && (
            <p className="mb-1 truncate text-[10px] font-medium uppercase tracking-[0.1em] text-muted-foreground/80">
              {planName}
            </p>
          )}
          <p
            className={cn(
              "line-clamp-2 text-[17px] font-semibold leading-snug tracking-tight",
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
        <p className="flex min-w-0 items-center text-xs leading-tight tabular-nums text-muted-foreground">
          <span className="font-medium text-foreground/80">
            {info.volume || info.target}
          </span>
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
            "flex size-11 shrink-0 items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:opacity-50",
            completed
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 dark:text-emerald-400"
              : "border-border/70 bg-card text-muted-foreground hover:border-primary/40 hover:bg-primary/10 hover:text-primary",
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
