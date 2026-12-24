"use client";

import { CalendarDays, Flame, UtensilsCrossed } from "lucide-react";

import { MacroBreakdown } from "./MacroBreakdown";
import type { ComposerDraft } from "./types";

interface ComposerPreviewCardProps {
  draft: ComposerDraft;
}

function formatDateLine(draft: ComposerDraft): string {
  const parsed = draft.timestamp ? new Date(draft.timestamp) : null;
  const date =
    parsed && !Number.isNaN(parsed.getTime())
      ? parsed
      : new Date(`${draft.date}T12:00:00`);
  if (Number.isNaN(date.getTime())) return draft.date;
  const datePart = date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
  const timePart = date.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${datePart} · ${timePart}`;
}

export function ComposerPreviewCard({ draft }: ComposerPreviewCardProps) {
  const hasContent =
    draft.title.trim().length > 0 || draft.ingredients.length > 0;
  const title = draft.title.trim();

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      {/* Visual slot (sketch/photo deferred to v2) */}
      <div className="relative flex h-28 items-center justify-center border-b border-border bg-muted/40">
        {draft.visualUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={draft.visualUrl}
            alt={title || "Meal visual"}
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
        <div>
          <h3 className="text-lg font-bold text-foreground">
            {title || "Your meal"}
          </h3>
          <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            <CalendarDays className="h-3.5 w-3.5" />
            {formatDateLine(draft)}
          </p>
        </div>

        <MacroBreakdown
          protein={draft.macros.protein}
          carbs={draft.macros.carbs}
          fat={draft.macros.fat}
        />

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

        {draft.assumptions.length > 0 && (
          <ul className="space-y-1 rounded-xl bg-muted/50 p-2.5 text-xs text-muted-foreground">
            {draft.assumptions.map((assumption, index) => (
              <li key={`${assumption.label}-${index}`}>
                <span className="font-medium text-foreground">
                  {assumption.label}:
                </span>{" "}
                {assumption.value}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
