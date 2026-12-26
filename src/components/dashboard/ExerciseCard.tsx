"use client";

import { Check, Dumbbell, HeartPulse, Repeat, Video } from "lucide-react";

import { Button } from "@/components/ui/button";
import { NumberTicker } from "@/components/magicui/number-ticker";
import { cn } from "@/lib/utils";

export interface Exercise {
  id: string;
  name: string;
  duration: string;
  type: "cardio" | "strength" | "flexibility";
  progress?: number;
  completed?: boolean;
}

interface ExerciseCardProps {
  exercise: Exercise;
  onToggleComplete?: () => void;
  onRepeat?: () => void;
  onWatchVideo?: () => void;
}

export function ExerciseCard({
  exercise,
  onToggleComplete,
  onRepeat,
  onWatchVideo,
}: ExerciseCardProps) {
  const getIcon = () => {
    switch (exercise.type) {
      case "strength":
        return <Dumbbell className="size-4" />;
      default:
        return <HeartPulse className="size-4" />;
    }
  };

  const durationMatch = exercise.duration.match(/^(\d+(?:\.\d+)?)\s*(.*)$/);
  const durationValue = durationMatch ? Number(durationMatch[1]) : null;
  const durationUnit = durationMatch ? durationMatch[2] : exercise.duration;

  return (
    <div
      className={cn(
        "group/session rounded-2xl border border-border/70 bg-card p-4 transition-colors hover:border-border",
        exercise.completed && "bg-muted/25",
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-xl",
            exercise.completed
              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
              : "bg-amber-500/10 text-amber-600 dark:text-amber-400",
          )}
        >
          {getIcon()}
        </div>
        <div className="min-w-0 flex-1">
          <h4
            className={cn(
              "truncate text-sm font-semibold transition-colors",
              exercise.completed &&
                "text-muted-foreground line-through decoration-muted-foreground/60",
            )}
          >
            {exercise.name}
          </h4>
          <p className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
            {durationValue !== null ? (
              <>
                <NumberTicker
                  value={durationValue}
                  className="text-[11px] font-medium"
                  style={{ color: "var(--muted-foreground)" }}
                />
                {durationUnit ? ` ${durationUnit}` : ""} · {exercise.type}
              </>
            ) : (
              `${exercise.duration} · ${exercise.type}`
            )}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            "size-8 shrink-0 rounded-full transition-colors",
            exercise.completed
              ? "bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/15 dark:text-emerald-400"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
          onClick={() => onToggleComplete?.()}
          aria-label="Mark exercise complete"
        >
          <Check className="size-3.5" />
        </Button>
      </div>

      {exercise.progress !== undefined && (
        <div className="mt-4 flex items-center gap-3">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-500 ease-out",
                exercise.completed ? "bg-emerald-500" : "bg-primary",
              )}
              style={{
                width: `${Math.max(0, Math.min(exercise.progress, 100))}%`,
              }}
            />
          </div>
          <span className="text-[11px] font-medium tabular-nums text-muted-foreground">
            {exercise.progress}%
          </span>
        </div>
      )}

      <div className="mt-3 flex items-center justify-between border-t border-border/50 pt-2.5">
        <span className="text-[11px] text-muted-foreground">
          {exercise.completed ? "Completed" : "Planned session"}
        </span>
        <div className="flex items-center gap-0.5">
          <Button
            variant="ghost"
            size="icon"
            className="size-7 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
            onClick={() => onRepeat?.()}
            aria-label="Repeat exercise"
          >
            <Repeat className="size-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-7 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
            onClick={() => onWatchVideo?.()}
            aria-label="Watch exercise video"
          >
            <Video className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
