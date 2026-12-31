"use client";

import { useEffect, useRef } from "react";
import { Flame, Pencil, RefreshCw, UtensilsCrossed } from "lucide-react";
import { toast } from "sonner";

import { NumberTicker } from "@/components/magicui/number-ticker";
import { useMealVisual } from "@/hooks/useMealVisual";
import { cn } from "@/lib/utils";

import { ComposerReceipt } from "./ComposerReceipt";
import { MacroBreakdown } from "./MacroBreakdown";
import { MealDateTimePicker } from "./MealDateTimePicker";
import { MealSlotSelect } from "./MealSlotSelect";
import { kcalConfidenceClass } from "./mealState";
import type { ComposerDraft, Slot } from "./types";

interface ComposerPreviewCardProps {
  draft: ComposerDraft;
  entryId?: string | null;
  slot?: Slot;
  allowedSlots?: Slot[];
  onSlotChange?: (slot: Slot) => void;
  onDraftChange: (patch: Partial<ComposerDraft>) => void;
  onDateChange?: (dateKey: string) => void;
  onTimeChange?: (time: string) => void;
  disabled?: boolean;
  isUpdating?: boolean;
  className?: string;
}

/**
 * Full-bleed live preview + inline Calorie Receipt for the composer.
 * The image is a clean banner (no overlay tags), followed by title, modern
 * date/time pickers, macros, and the editable receipt.
 */
export function ComposerPreviewCard({
  draft,
  entryId,
  slot,
  allowedSlots,
  onSlotChange,
  onDraftChange,
  onDateChange,
  onTimeChange,
  disabled = false,
  isUpdating = false,
  className,
}: ComposerPreviewCardProps) {
  const hasContent =
    draft.title.trim().length > 0 || draft.ingredients.length > 0;
  const title = draft.title.trim() || "Your meal";
  const confirmed = Boolean(draft.reviewedAt);
  const { visualUrl, isRefreshing, refresh } = useMealVisual({
    entryId: entryId ?? null,
    visualUrl: draft.visualUrl ?? null,
  });
  const titleRef = useRef<HTMLTextAreaElement | null>(null);

  const handleRefreshImage = async () => {
    if (!entryId || isRefreshing || disabled) return;
    const nextUrl = await refresh({ persist: false });
    if (nextUrl) {
      onDraftChange({ visualUrl: nextUrl });
    } else {
      toast.error("Couldn't find a different image. Try again.");
    }
  };

  useEffect(() => {
    const el = titleRef.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = `${el.scrollHeight}px`;
  }, [draft.title]);

  return (
    <div
      className={cn(
        "flex min-h-full min-w-0 max-w-full flex-col md:h-full md:min-h-0",
        className,
      )}
      aria-busy={isUpdating || undefined}
    >
      {/* Full-bleed image banner — clean, no tags */}
      <div className="relative h-32 w-full shrink-0 overflow-hidden bg-muted/50 sm:h-36 md:h-44">
        {visualUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={visualUrl}
            alt={title}
            className={cn(
              "h-full w-full object-cover transition-all duration-500 motion-reduce:transition-none",
              !hasContent && "opacity-50 blur-[1px]",
            )}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/15 via-muted/55 to-background">
            <span className="flex size-11 items-center justify-center rounded-full bg-background/70 shadow-sm ring-1 ring-border/60">
              <UtensilsCrossed
                className="size-4 text-muted-foreground"
                aria-hidden="true"
              />
            </span>
          </div>
        )}
        {entryId && visualUrl ? (
          <button
            type="button"
            onClick={() => void handleRefreshImage()}
            disabled={disabled || isRefreshing}
            aria-label="Try another image"
            className="absolute bottom-2 right-2 z-10 inline-flex h-8 items-center gap-1.5 rounded-full border border-white/25 bg-black/55 px-2.5 text-[11px] font-semibold text-white shadow-sm backdrop-blur-md transition-colors hover:bg-black/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 disabled:opacity-70"
          >
            <RefreshCw
              className={cn("size-3.5", isRefreshing && "animate-spin")}
              aria-hidden="true"
            />
            {isRefreshing ? "Finding…" : "Try another"}
          </button>
        ) : null}
      </div>

      <div className="flex flex-col px-4 pb-3.5 pt-3 md:min-h-0 md:flex-1 md:px-5 md:pb-4 md:pt-2.5">
        <div className="flex items-start justify-between gap-3">
          <div className="group relative min-w-0 flex-1">
            <textarea
              ref={titleRef}
              rows={1}
              value={draft.title}
              onChange={(event) => onDraftChange({ title: event.target.value })}
              onKeyDown={(event) => {
                if (event.key === "Enter") event.preventDefault();
              }}
              disabled={disabled}
              placeholder="Meal name"
              aria-label="Meal title"
              title="Edit meal title"
              className={cn(
                "block max-h-[4em] w-full resize-none overflow-y-auto rounded-md bg-transparent px-1 py-0.5 -ml-1 pr-5 text-lg font-semibold leading-tight tracking-tight outline-none transition-colors placeholder:text-muted-foreground hover:bg-muted/25 focus:bg-muted/25 disabled:opacity-60 sm:pr-6 sm:text-2xl [&::-webkit-scrollbar]:hidden [scrollbar-width:none]",
                !hasContent && "text-muted-foreground",
              )}
            />
            <Pencil
              className="pointer-events-none absolute right-0 top-1.5 size-3.5 text-muted-foreground/55 opacity-70 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
              aria-hidden="true"
            />
          </div>

          {hasContent && (
            <div
              className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-primary"
              aria-live="polite"
            >
              <Flame className="size-5" aria-hidden="true" />
              <span
                className={cn(
                  "font-heading text-3xl font-semibold leading-none tabular-nums tracking-tight",
                  !confirmed && kcalConfidenceClass(draft.reviewedAt),
                )}
              >
                <NumberTicker
                  value={draft.macros.calories}
                  className={cn(
                    "text-3xl font-semibold leading-none tracking-tight text-primary",
                    !confirmed && kcalConfidenceClass(draft.reviewedAt),
                  )}
                />
              </span>
              <span className="text-xs font-medium text-muted-foreground">
                kcal
              </span>
            </div>
          )}
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-1 sm:gap-1.5">
          {slot && onSlotChange ? (
            <MealSlotSelect
              value={slot}
              slots={allowedSlots}
              onValueChange={onSlotChange}
              disabled={disabled}
            />
          ) : null}
          <MealDateTimePicker
            dateKey={draft.date}
            timestamp={draft.timestamp ?? new Date().toISOString()}
            onDateChange={onDateChange}
            onTimeChange={onTimeChange}
            disabled={disabled}
            className="contents"
          />
        </div>

        {hasContent && (
          <div className="mt-2.5 flex flex-col gap-2.5 md:min-h-0 md:flex-1">
            <MacroBreakdown
              protein={draft.macros.protein}
              carbs={draft.macros.carbs}
              fat={draft.macros.fat}
              ingredients={draft.ingredients}
            />

            <ComposerReceipt
              draft={draft}
              onDraftChange={onDraftChange}
              disabled={disabled}
            />
          </div>
        )}
      </div>
    </div>
  );
}
