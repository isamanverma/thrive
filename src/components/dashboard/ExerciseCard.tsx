"use client";

import Link from "next/link";
import { Check, ChevronRight, Minus, Undo2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatExerciseLabel } from "@/lib/exerciseLabels";
import type { ExercisePlanItemView } from "@/lib/exercisePlans";
import { cn } from "@/lib/utils";

import { ExerciseThumbnail } from "./exercise-plans/ExerciseThumbnail";

interface ExerciseCardProps {
  item: ExercisePlanItemView;
  /** When set, the card content opens this URL (e.g. the exercise guide). */
  href?: string;
  busy?: boolean;
  skipped?: boolean;
  onToggleComplete?: () => void;
}

function itemMeta(item: ExercisePlanItemView): string {
  const parts: string[] = [];
  if (item.exercise) {
    parts.push(formatExerciseLabel(item.exercise.target));
  } else if (item.muscleGroup) {
    parts.push(item.muscleGroup);
  }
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
  return parts.join(" · ");
}

export function ExerciseCard({
  item,
  href,
  busy = false,
  skipped = false,
  onToggleComplete,
}: ExerciseCardProps) {
  const body = (
    <>
      <ExerciseThumbnail
        image={item.exercise?.image ?? null}
        alt={item.name}
        className={cn(
          "size-12 shrink-0 rounded-xl border border-border/50 bg-white object-contain ring-1 ring-border/20 sm:size-14",
          item.completed && "opacity-80",
        )}
      />
      <div className="min-w-0 flex-1">
        <h4
          title={item.name}
          className={cn(
            "truncate text-sm font-semibold leading-snug transition-colors sm:text-[15px]",
            item.completed &&
              "text-muted-foreground line-through decoration-muted-foreground/60",
            skipped && "text-muted-foreground",
          )}
        >
          {item.name}
        </h4>
        <p className="mt-1 truncate text-[11px] font-medium leading-tight text-muted-foreground">
          {itemMeta(item)}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span
            className={cn(
              "inline-flex h-5 items-center gap-1 rounded-md px-1.5 text-[10px] font-semibold",
              item.completed
                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                : skipped
                  ? "bg-muted text-muted-foreground/80"
                  : "bg-muted text-muted-foreground",
            )}
          >
            {item.completed ? (
              <Check className="size-2.5" strokeWidth={3} aria-hidden="true" />
            ) : skipped ? (
              <Minus className="size-2.5" strokeWidth={3} aria-hidden="true" />
            ) : (
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-muted-foreground/50"
              />
            )}
            {item.completed ? "Done" : skipped ? "Skipped" : "Planned"}
          </span>
          {href && (
            <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-muted-foreground transition-colors group-hover/session:text-primary">
              View guide
              <ChevronRight className="size-3" aria-hidden="true" />
            </span>
          )}
        </div>
      </div>
    </>
  );

  const contentClassName =
    "flex min-w-0 flex-1 items-center gap-3 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-card";

  return (
    <div
      className={cn(
        "group/session flex items-center gap-2 rounded-2xl border p-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all",
        item.completed
          ? "border-emerald-500/20 bg-emerald-500/[0.035] hover:border-emerald-500/30"
          : skipped
            ? "border-dashed border-border/60 bg-muted/15"
            : "border-border/60 bg-card hover:border-border hover:shadow-sm",
      )}
    >
      {href ? (
        <Link
          href={href}
          aria-label={`View exercise guide for ${item.name}`}
          className={contentClassName}
        >
          {body}
        </Link>
      ) : (
        <div className={contentClassName}>{body}</div>
      )}
      {skipped && !item.completed ? (
        <span
          title="Skipped — removed from today's required count"
          className="flex size-9 shrink-0 items-center justify-center rounded-full border border-dashed border-border/60 text-muted-foreground/60"
        >
          <Minus className="size-3.5" aria-hidden="true" />
          <span className="sr-only">Skipped</span>
        </span>
      ) : (
        <Button
          variant="ghost"
          size="icon"
          disabled={busy}
          aria-busy={busy || undefined}
          className={cn(
            "size-9 shrink-0 rounded-full border transition-colors disabled:opacity-100",
            item.completed
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/15 dark:text-emerald-400"
              : "border-border/60 bg-card text-muted-foreground hover:border-primary/40 hover:bg-primary/10 hover:text-primary",
          )}
          onClick={() => onToggleComplete?.()}
          aria-label={`Mark ${item.name} ${item.completed ? "incomplete" : "complete"}`}
          aria-pressed={item.completed}
        >
          {item.completed ? (
            <Undo2 className="size-3.5" aria-hidden="true" />
          ) : (
            <Check className="size-3.5" aria-hidden="true" />
          )}
        </Button>
      )}
    </div>
  );
}
