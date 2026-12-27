"use client";

import { CalendarDays, Flame, UtensilsCrossed } from "lucide-react";

import { useMealVisual } from "@/hooks/useMealVisual";
import { NumberTicker } from "@/components/magicui/number-ticker";
import { formatTime } from "@/lib/format";
import { isDateKey, parseDateKey, slotAnchorTime } from "@/lib/mealDate";
import { cn } from "@/lib/utils";
import { MacroBreakdown } from "./MacroBreakdown";
import { kcalConfidenceClass } from "./mealState";
import type { ComposerDraft } from "./types";

interface ComposerPreviewCardProps {
  draft: ComposerDraft;
  entryId?: string | null;
  onOpenReceipt?: () => void;
}

function formatDateLine(draft: ComposerDraft): string {
  const date = isDateKey(draft.date)
    ? parseDateKey(draft.date)
    : draft.timestamp
      ? new Date(draft.timestamp)
      : new Date();
  if (Number.isNaN(date.getTime())) return draft.date;

  const datePart = date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    ...(isDateKey(draft.date) ? { timeZone: "UTC" } : {}),
  });

  let timePart: string;
  if (draft.completed === false) {
    const { hours, minutes } = slotAnchorTime(draft.slot);
    timePart = new Date(2000, 0, 1, hours, minutes).toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });
  } else {
    timePart = formatTime(draft.timestamp);
  }
  return `${datePart} · ${timePart}`;
}

export function ComposerPreviewCard({
  draft,
  entryId,
  onOpenReceipt,
}: ComposerPreviewCardProps) {
  const hasContent =
    draft.title.trim().length > 0 || draft.ingredients.length > 0;
  const title = draft.title.trim();
  const visualUrl = useMealVisual({
    entryId: entryId ?? null,
    visualUrl: draft.visualUrl ?? null,
  });
  const kcalContent = (
    <>
      <Flame className="h-3.5 w-3.5" aria-hidden="true" />
      <NumberTicker
        value={draft.macros.calories}
        className={cn(
          "text-base font-bold leading-none tracking-tight text-primary dark:text-primary",
          kcalConfidenceClass(draft.reviewedAt),
        )}
      />
      <span className="text-[11px] font-medium text-muted-foreground">
        kcal
      </span>
    </>
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-border/60 bg-card">
      {/* Visual slot */}
      <div className="relative flex h-24 items-center justify-center bg-muted/30">
        {visualUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={visualUrl}
            alt={title || "Meal visual"}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center gap-1.5 text-muted-foreground">
            <UtensilsCrossed className="h-6 w-6" />
            <span className="text-[11px] font-medium">
              {hasContent ? "No visual yet" : "Describe your meal"}
            </span>
          </div>
        )}
      </div>

      <div className="space-y-3.5 border-t border-border/40 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="break-words text-lg font-bold tracking-tight text-foreground">
              {title || "Your meal"}
            </h3>
            <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              {formatDateLine(draft)}
              {draft.completed === false && (
                <span className="rounded-full border border-dashed border-border/80 px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
                  Planned
                </span>
              )}
            </p>
          </div>
          {onOpenReceipt ? (
            <button
              type="button"
              onClick={onOpenReceipt}
              aria-label="Open calorie receipt"
              className="flex min-h-10 shrink-0 items-center gap-1 rounded-xl px-1.5 text-primary transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              {kcalContent}
            </button>
          ) : (
            <div className="flex shrink-0 items-center gap-1 text-primary">
              {kcalContent}
            </div>
          )}
        </div>

        {!hasContent && (
          <p className="text-xs text-muted-foreground">
            Add a description below and Thrive will break down the ingredients
            and macros.
          </p>
        )}

        <MacroBreakdown
          protein={draft.macros.protein}
          carbs={draft.macros.carbs}
          fat={draft.macros.fat}
        />

        {draft.ingredients.length > 0 && (
          <ul className="divide-y divide-border/40">
            {draft.ingredients.map((ingredient, index) => (
              <li
                key={`${ingredient.name}-${index}`}
                className="flex items-center justify-between gap-3 py-2 text-sm"
              >
                <span className="min-w-0 truncate text-foreground">
                  <span className="text-muted-foreground">
                    {ingredient.amount} {ingredient.unit}{" "}
                  </span>
                  {ingredient.name}
                </span>
                {typeof ingredient.calories === "number" && (
                  <span className="shrink-0 text-[11px] font-medium tabular-nums text-muted-foreground">
                    {ingredient.calories} kcal
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}

        {draft.assumptions.length > 0 && (
          <ul className="space-y-1 border-l-2 border-amber-500/40 pl-3 text-xs text-muted-foreground">
            {draft.assumptions.map((assumption, index) => (
              <li key={`${assumption.label}-${index}`}>
                {onOpenReceipt ? (
                  <button
                    type="button"
                    onClick={onOpenReceipt}
                    aria-label={`Open calorie receipt for assumption ${assumption.label}`}
                    className="w-full rounded text-left hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                  >
                    <span className="font-medium text-foreground/85">
                      {assumption.label}:
                    </span>{" "}
                    {assumption.value}
                  </button>
                ) : (
                  <>
                    <span className="font-medium text-foreground/85">
                      {assumption.label}:
                    </span>{" "}
                    {assumption.value}
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
