"use client";

import type { MealEntryView } from "./types";
import {
  CalendarDays,
  Check,
  Flame,
  Pencil,
  Trash2,
  Undo2,
  Utensils,
} from "lucide-react";

import { kcalConfidenceClass } from "@/components/meals/mealState";
import { formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";

interface MealItemProps {
  entry: MealEntryView;
  onEdit?: (entry: MealEntryView) => void;
  onToggle?: (entry: MealEntryView) => void;
  onDelete?: (entry: MealEntryView) => void;
  onOpenReceipt?: (entry: MealEntryView) => void;
  busy?: boolean;
}

export function MealItem({
  entry,
  onEdit,
  onToggle,
  onDelete,
  onOpenReceipt,
  busy,
}: MealItemProps) {
  const planned = !entry.completed;

  return (
    <div
      data-meal-state={planned ? "planned" : "eaten"}
      className={cn(
        "group rounded-2xl border p-3 transition-colors hover:border-border",
        planned
          ? "border-dashed border-border/80 bg-muted/15"
          : "border-solid border-border/60 bg-card",
        busy && "pointer-events-none opacity-60",
      )}
    >
      <div className="flex items-start gap-2.5">
        <div className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-muted">
          {entry.visualUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={entry.visualUrl}
              alt={entry.title}
              className={cn(
                "h-full w-full object-cover transition-all duration-500 motion-reduce:transition-none",
                planned && "opacity-70 saturate-50",
                entry.completed && "brightness-90 saturate-75",
              )}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <Utensils
                className="size-4 text-muted-foreground/70"
                aria-hidden="true"
              />
            </div>
          )}
          {entry.completed && (
            <span className="absolute right-0.5 top-0.5 flex size-4 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm">
              <Check className="size-2.5" strokeWidth={3} aria-hidden="true" />
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onEdit?.(entry)}
            className="block w-full rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            aria-label={`Edit ${entry.title}`}
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <p
                className={cn(
                  "line-clamp-2 text-[13px] font-semibold leading-snug tracking-tight",
                  entry.completed
                    ? "text-muted-foreground line-through decoration-muted-foreground/50"
                    : "text-foreground",
                )}
              >
                {entry.title}
              </p>
              {planned && (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-dashed border-border/80 bg-background/70 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
                  <CalendarDays className="size-2.5" aria-hidden="true" />
                  Planned
                </span>
              )}
            </div>
          </button>

          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] leading-tight tabular-nums text-muted-foreground">
            <span>{formatTime(entry.timestamp)}</span>
            <span className="text-foreground/25" aria-hidden="true">
              •
            </span>
            {onOpenReceipt ? (
              <button
                type="button"
                onClick={() => onOpenReceipt(entry)}
                aria-label={`Open calorie receipt for ${entry.title}`}
                className="inline-flex min-h-6 items-center gap-0.5 rounded px-0.5 font-medium text-foreground/80 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                <Flame
                  className="size-3 text-orange-500"
                  aria-hidden="true"
                />
                <span className={kcalConfidenceClass(entry.reviewedAt)}>
                  {entry.macros.calories}
                </span>{" "}
                kcal
              </button>
            ) : (
              <span className="inline-flex items-center gap-0.5 font-medium text-foreground/75">
                <Flame
                  className="size-3 text-orange-500"
                  aria-hidden="true"
                />
                <span className={kcalConfidenceClass(entry.reviewedAt)}>
                  {entry.macros.calories}
                </span>{" "}
                kcal
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-t border-border/50 pt-2">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] leading-tight tabular-nums text-muted-foreground">
          <span>
            P{" "}
            <span className="font-medium text-foreground/70">
              {entry.macros.protein}g
            </span>
          </span>
          <span className="text-foreground/25" aria-hidden="true">
            ·
          </span>
          <span>
            C{" "}
            <span className="font-medium text-foreground/70">
              {entry.macros.carbs}g
            </span>
          </span>
          <span className="text-foreground/25" aria-hidden="true">
            ·
          </span>
          <span>
            F{" "}
            <span className="font-medium text-foreground/70">
              {entry.macros.fat}g
            </span>
          </span>
        </p>

        <div className="flex shrink-0 items-center">
          <button
            type="button"
            disabled={busy}
            onClick={() => onToggle?.(entry)}
            className={cn(
              "flex size-10 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-50 sm:size-8",
              entry.completed
                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
            )}
            aria-label={
              entry.completed
                ? `Move ${entry.title} to planned`
                : `Mark ${entry.title} as eaten`
            }
            aria-pressed={entry.completed}
            title={entry.completed ? "Move to planned" : "Ate it"}
          >
            {entry.completed ? (
              <Undo2 className="size-3.5" aria-hidden="true" />
            ) : (
              <Check className="size-3.5" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onEdit?.(entry)}
            className="flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-50 sm:size-8"
            aria-label={`Edit ${entry.title}`}
            title="Edit"
          >
            <Pencil className="size-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onDelete?.(entry)}
            className="flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive/40 disabled:opacity-50 sm:size-8"
            aria-label={`Delete ${entry.title}`}
            title="Delete"
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
