"use client";

import { Loader2, Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/format";
import type { Slot } from "@/lib/mealEntry";
import { MIU_SLOT_LABELS, formatMiuDateLabel } from "@/lib/miu/format";
import type { MiuMealDraft } from "@/lib/miu/mealDraft";
import { cn } from "@/lib/utils";

const SLOT_ORDER: Slot[] = ["breakfast", "lunch", "snack", "dinner"];

function MacroChip({
  label,
  value,
  className,
}: {
  label: string;
  value: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
        className,
      )}
    >
      <span className="opacity-70">{label}</span>
      {formatNumber(value)} g
    </span>
  );
}

export function MiuMealConfirmCard({
  draft,
  todayKey,
  saving,
  onSave,
  onSlotChange,
  onEditInComposer,
  onStartOver,
}: {
  draft: MiuMealDraft;
  todayKey: string;
  saving: boolean;
  onSave: (completed: boolean) => void;
  onSlotChange: (slot: Slot) => void;
  onEditInComposer?: () => void;
  onStartOver?: () => void;
}) {
  const primaryCompleted = draft.completed;
  const primaryLabel = primaryCompleted ? "Log it" : "Plan it";
  const secondaryLabel = primaryCompleted ? "Plan it" : "Log it";
  const dateLabel = formatMiuDateLabel(draft.date, todayKey);
  const ingredientPreview = draft.ingredients
    .slice(0, 4)
    .map((ingredient) => {
      const amount = Number.isInteger(ingredient.amount)
        ? ingredient.amount
        : Math.round(ingredient.amount * 10) / 10;
      return `${amount} ${ingredient.unit} ${ingredient.name}`;
    })
    .join(" · ");
  const extraIngredients = draft.ingredients.length - 4;

  return (
    <section
      aria-label="Confirm meal"
      className="mx-3 my-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:mx-3.5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Confirm meal
          </p>
          <h3 className="mt-1 truncate font-heading text-base font-semibold leading-tight text-foreground">
            {draft.title}
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {dateLabel} · {MIU_SLOT_LABELS[draft.slot]}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-heading text-2xl font-semibold leading-none text-foreground">
            {formatNumber(Math.round(draft.macros.calories))}
          </p>
          <p className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            kcal
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <MacroChip
          label="P"
          value={draft.macros.protein}
          className="bg-sky-500/10 text-sky-700 dark:text-sky-300"
        />
        <MacroChip
          label="C"
          value={draft.macros.carbs}
          className="bg-amber-500/10 text-amber-700 dark:text-amber-300"
        />
        <MacroChip
          label="F"
          value={draft.macros.fat}
          className="bg-rose-500/10 text-rose-700 dark:text-rose-300"
        />
      </div>

      {ingredientPreview && (
        <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
          {ingredientPreview}
          {extraIngredients > 0 ? ` · +${extraIngredients} more` : ""}
        </p>
      )}

      <div className="mt-3 flex items-center gap-2">
        <span className="text-[11px] font-medium text-muted-foreground">
          Slot
        </span>
        <div
          role="group"
          aria-label="Meal slot"
          className="flex flex-wrap gap-1"
        >
          {SLOT_ORDER.map((slot) => (
            <button
              key={slot}
              type="button"
              aria-pressed={draft.slot === slot}
              disabled={saving}
              onClick={() => onSlotChange(slot)}
              className={cn(
                "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60",
                draft.slot === slot
                  ? "border-primary/50 bg-primary/10 text-primary"
                  : "border-border/70 bg-background text-muted-foreground hover:bg-muted/60 hover:text-foreground",
              )}
            >
              {MIU_SLOT_LABELS[slot]}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          disabled={saving}
          onClick={() => onSave(primaryCompleted)}
          className="h-9 flex-1 rounded-full px-4 text-xs font-semibold"
        >
          {saving && (
            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
          )}
          {saving
            ? "Saving…"
            : `${primaryLabel} · ${formatNumber(Math.round(draft.macros.calories))} kcal`}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={saving}
          onClick={() => onSave(!primaryCompleted)}
          className="h-9 rounded-full px-3.5 text-xs"
        >
          {secondaryLabel}
        </Button>
      </div>

      {(onEditInComposer || onStartOver) && (
        <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
          {onEditInComposer ? (
            <button
              type="button"
              disabled={saving}
              onClick={onEditInComposer}
              className="inline-flex items-center gap-1 rounded px-1 py-0.5 font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
            >
              <Pencil className="size-3" aria-hidden="true" />
              Edit in composer
            </button>
          ) : (
            <span />
          )}
          {onStartOver && (
            <button
              type="button"
              disabled={saving}
              onClick={onStartOver}
              className="rounded px-1 py-0.5 font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
            >
              Start over
            </button>
          )}
        </div>
      )}
    </section>
  );
}
