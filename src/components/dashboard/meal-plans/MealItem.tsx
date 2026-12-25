"use client";

import type { MealEntryView } from "./types";
import { Check, Pencil, Trash2, Utensils } from "lucide-react";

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
    <div className="group flex items-center gap-3 w-full py-2.5 px-2 rounded-lg hover:bg-muted/40 transition-colors">
      <div className="relative h-10 w-10 overflow-hidden rounded-lg border border-border/30 bg-muted shrink-0 flex items-center justify-center">
        {entry.visualUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={entry.visualUrl}
            alt={entry.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <Utensils className="h-4 w-4 text-muted-foreground" />
        )}
      </div>

      <button
        type="button"
        onClick={() => onEdit?.(entry)}
        className="min-w-0 flex-1 text-left"
        aria-label={`Edit ${entry.title}`}
      >
        <p
          className={`truncate text-[13px] leading-tight font-medium ${
            entry.completed
              ? "text-muted-foreground line-through"
              : "text-foreground"
          }`}
        >
          {entry.title}
        </p>
        <p className="text-[11px] text-muted-foreground leading-tight mt-0.5">
          {formatTime(entry.timestamp)} · {entry.macros.calories} kcal
        </p>
      </button>

      <div className="flex shrink-0 items-center gap-0.5">
        <button
          type="button"
          disabled={busy}
          onClick={() => onToggle?.(entry)}
          className={`p-1.5 rounded-md transition-colors disabled:opacity-50 ${
            entry.completed
              ? "text-emerald-600 hover:bg-emerald-500/10"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          }`}
          aria-label={
            entry.completed ? "Mark meal incomplete" : "Mark meal complete"
          }
          title={entry.completed ? "Completed" : "Mark completed"}
        >
          <Check className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => onEdit?.(entry)}
          className="p-1.5 rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors disabled:opacity-50"
          aria-label={`Edit ${entry.title}`}
          title="Edit"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => onDelete?.(entry)}
          className="p-1.5 rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors disabled:opacity-50"
          aria-label={`Delete ${entry.title}`}
          title="Delete"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
