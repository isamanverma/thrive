"use client";

import { Flame, UtensilsCrossed } from "lucide-react";

import { MacroBreakdown } from "./MacroBreakdown";
import type { ComposerDraft } from "./types";

interface ComposerPreviewCardProps {
  draft: ComposerDraft;
  onChange: (patch: Partial<ComposerDraft>) => void;
  onAssumptionChange: (index: number, value: string) => void;
}

function toDateInputValue(timestamp?: string): string {
  if (!timestamp) return "";
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "";
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function updateTimestamp(
  draft: ComposerDraft,
  patch: { date?: string; time?: string },
): Partial<ComposerDraft> {
  const date = patch.date ?? draft.date;
  const time = patch.time ?? (toDateInputValue(draft.timestamp) || "12:00");
  const combined = new Date(`${date}T${time}:00`);
  if (Number.isNaN(combined.getTime())) return { date };
  return { date, timestamp: combined.toISOString() };
}

export function ComposerPreviewCard({
  draft,
  onChange,
  onAssumptionChange,
}: ComposerPreviewCardProps) {
  const timeValue = toDateInputValue(draft.timestamp);
  const hasContent = draft.title.trim().length > 0 || draft.ingredients.length > 0;

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      {/* Visual slot (sketch/photo deferred to v2) */}
      <div className="relative flex h-28 items-center justify-center border-b border-border bg-muted/40">
        {draft.visualUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={draft.visualUrl}
            alt={draft.title || "Meal visual"}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center gap-1 text-muted-foreground/70">
            <UtensilsCrossed className="h-7 w-7" />
            <span className="text-[10px] uppercase tracking-wide">
              {hasContent ? "No visual yet" : "Describe your meal"}
            </span>
          </div>
        )}
        <div className="absolute -bottom-0 right-3 flex translate-y-1/2 items-center gap-1 rounded-full bg-primary px-3 py-1 text-sm font-bold text-primary-foreground shadow">
          <Flame className="h-3.5 w-3.5" />
          {draft.macros.calories} kcal
        </div>
      </div>

      <div className="space-y-3 p-4 pt-5">
        {/* Title */}
        <input
          value={draft.title}
          onChange={(event) => onChange({ title: event.target.value })}
          placeholder="Meal name"
          className="w-full bg-transparent text-lg font-bold text-foreground outline-none placeholder:text-muted-foreground/60"
          aria-label="Meal name"
        />

        {/* Date + time */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <input
            type="date"
            value={draft.date}
            onChange={(event) =>
              onChange(updateTimestamp(draft, { date: event.target.value }))
            }
            className="rounded-md border border-border bg-background px-2 py-1 text-foreground outline-none focus-visible:border-ring"
            aria-label="Meal date"
          />
          <input
            type="time"
            value={timeValue}
            onChange={(event) =>
              onChange(updateTimestamp(draft, { time: event.target.value }))
            }
            className="rounded-md border border-border bg-background px-2 py-1 text-foreground outline-none focus-visible:border-ring"
            aria-label="Meal time"
          />
        </div>

        {/* Macro split */}
        <MacroBreakdown
          protein={draft.macros.protein}
          carbs={draft.macros.carbs}
          fat={draft.macros.fat}
        />

        {/* Ingredients */}
        {draft.ingredients.length > 0 && (
          <ul className="divide-y divide-border/70">
            {draft.ingredients.map((ingredient, index) => (
              <li
                key={`${ingredient.name}-${index}`}
                className="flex items-center justify-between gap-3 py-2 text-sm"
              >
                <span className="text-foreground">
                  <span className="text-muted-foreground">
                    {ingredient.amount} {ingredient.unit}{" "}
                  </span>
                  {ingredient.name}
                </span>
                {typeof ingredient.calories === "number" && (
                  <span className="shrink-0 tabular-nums text-muted-foreground">
                    {ingredient.calories} kcal
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}

        {/* Editable assumptions */}
        {draft.assumptions.length > 0 && (
          <div className="space-y-1.5 rounded-xl bg-muted/50 p-2.5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Assumptions (editable)
            </p>
            {draft.assumptions.map((assumption, index) => (
              <div
                key={`${assumption.label}-${index}`}
                className="flex items-center gap-2 text-xs"
              >
                <span className="w-20 shrink-0 truncate text-muted-foreground">
                  {assumption.label}
                </span>
                <input
                  value={assumption.value}
                  onChange={(event) =>
                    onAssumptionChange(index, event.target.value)
                  }
                  className="min-w-0 flex-1 rounded-md border border-border bg-background px-2 py-1 text-foreground outline-none focus-visible:border-ring"
                  aria-label={`${assumption.label} assumption`}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
