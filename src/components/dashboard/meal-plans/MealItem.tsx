"use client";

import type { MealEntryView } from "./types";
import { Check, Flame, Pencil, Trash2, Utensils } from "lucide-react";

import { cn } from "@/lib/utils";

interface MealItemProps {
  entry: MealEntryView;
  onEdit?: (entry: MealEntryView) => void;
  onToggle?: (entry: MealEntryView) => void;
  onDelete?: (entry: MealEntryView) => void;
  busy?: boolean;
}

function formatTime(timestamp: string): string {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export function MealItem({
  entry,
  onEdit,
  onToggle,
  onDelete,
  busy,
}: MealItemProps) {
  return (
    <div
      className={cn(
        "group rounded-xl border border-border/60 bg-card p-3 transition-colors hover:border-border",
        entry.completed && "bg-muted",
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
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <Utensils
                className="size-4 text-muted-foreground/70"
                aria-hidden="true"
              />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onEdit?.(entry)}
            className="block w-full rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            aria-label={`Edit ${entry.title}`}
          >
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
          </button>

          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] leading-tight tabular-nums text-muted-foreground">
            <span>{formatTime(entry.timestamp)}</span>
            <span className="text-foreground/25" aria-hidden="true">
              •
            </span>
            <span className="inline-flex items-center gap-0.5 font-medium text-foreground/75">
              <Flame className="size-3 text-orange-500" aria-hidden="true" />
              {entry.macros.calories} kcal
            </span>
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
              "flex size-7 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-50",
              entry.completed
                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
            )}
            aria-label={
              entry.completed ? "Mark meal incomplete" : "Mark meal complete"
            }
            aria-pressed={entry.completed}
            title={entry.completed ? "Completed" : "Mark completed"}
          >
            <Check className="size-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onEdit?.(entry)}
            className="flex size-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-50"
            aria-label={`Edit ${entry.title}`}
            title="Edit"
          >
            <Pencil className="size-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onDelete?.(entry)}
            className="flex size-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive/40 disabled:opacity-50"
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
