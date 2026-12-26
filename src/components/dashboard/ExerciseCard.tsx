"use client";

import { Check, Dumbbell, HeartPulse, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { ExercisePlanItemView } from "@/lib/exercisePlans";
import { cn } from "@/lib/utils";

interface ExerciseCardProps {
  item: ExercisePlanItemView;
  busy?: boolean;
  onToggleComplete?: () => void;
}

function itemMeta(item: ExercisePlanItemView): string {
  const parts: string[] = [];
  if (item.muscleGroup) parts.push(item.muscleGroup);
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
  parts.push(item.category);
  return parts.join(" · ");
}

export function ExerciseCard({
  item,
  busy = false,
  onToggleComplete,
}: ExerciseCardProps) {
  const isStrength = item.category === "strength" || item.category === "hiit";

  return (
    <div
      className={cn(
        "group/session rounded-2xl border border-border/70 bg-card p-4 transition-colors hover:border-border",
        item.completed && "bg-muted/25",
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-xl",
            item.completed
              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
              : "bg-amber-500/10 text-amber-600 dark:text-amber-400",
          )}
        >
          {isStrength ? (
            <Dumbbell className="size-4" />
          ) : (
            <HeartPulse className="size-4" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h4
            className={cn(
              "truncate text-sm font-semibold transition-colors",
              item.completed &&
                "text-muted-foreground line-through decoration-muted-foreground/60",
            )}
          >
            {item.name}
          </h4>
          <p className="mt-0.5 truncate text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
            {itemMeta(item)}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          disabled={busy}
          className={cn(
            "size-8 shrink-0 rounded-full transition-colors",
            item.completed
              ? "bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/15 dark:text-emerald-400"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
          onClick={() => onToggleComplete?.()}
          aria-label={`Mark ${item.name} ${item.completed ? "incomplete" : "complete"}`}
          aria-pressed={item.completed}
        >
          {busy ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Check className="size-3.5" />
          )}
        </Button>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-border/50 pt-2.5">
        <span className="text-[11px] text-muted-foreground">
          {item.completed ? "Completed" : "Planned session"}
        </span>
        {item.calories !== null && (
          <span className="text-[11px] tabular-nums text-muted-foreground">
            ~{item.calories} kcal
          </span>
        )}
      </div>
    </div>
  );
}
