"use client";

import { useState, type KeyboardEvent } from "react";
import { Minus, Plus } from "lucide-react";

import {
  recalcReceipt,
  withAssumptionPatch,
  withIngredientAmount,
  withIngredientCalories,
} from "@/lib/mealReceipt";
import { cn } from "@/lib/utils";

import type { ComposerDraft } from "./types";
import { ConfidenceControl } from "./ConfidenceControl";

interface ComposerReceiptProps {
  draft: ComposerDraft;
  onDraftChange: (patch: Partial<ComposerDraft>) => void;
  disabled?: boolean;
}

function stepForIngredient(amount: number, unit: string): number {
  const normalized = unit.toLowerCase();
  if (
    normalized === "g" ||
    normalized === "gram" ||
    normalized === "grams" ||
    normalized === "ml"
  ) {
    return amount >= 50 ? 10 : 5;
  }
  return amount >= 10 ? 1 : 0.5;
}

function roundAmount(value: number): number {
  return Math.max(0, Math.round(value * 100) / 100);
}

/**
 * Inline Calorie Receipt for the composer with split Ingredients / Assumptions
 * tabs. The active panel flows naturally and the preview panel handles scroll.
 */
export function ComposerReceipt({
  draft,
  onDraftChange,
  disabled = false,
}: ComposerReceiptProps) {
  const [scaled, setScaled] = useState(false);
  const [activeTab, setActiveTab] = useState<"ingredients" | "assumptions">(
    "ingredients",
  );

  const confirmed = Boolean(draft.reviewedAt);
  const ingredients = draft.ingredients;
  const assumptions = draft.assumptions ?? [];

  const handleTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next = activeTab === "ingredients" ? "assumptions" : "ingredients";
    setActiveTab(next);
    const tablist = event.currentTarget;
    requestAnimationFrame(() => {
      tablist
        .querySelector<HTMLButtonElement>(`[data-receipt-tab="${next}"]`)
        ?.focus();
    });
  };

  const applyIngredients = (nextIngredients: typeof ingredients) => {
    const result = recalcReceipt(nextIngredients, draft.macros);
    setScaled(result.scaled);
    onDraftChange({
      ingredients: result.ingredients,
      macros: result.macros,
    });
  };

  const adjustAmount = (index: number, direction: 1 | -1) => {
    const ingredient = ingredients[index];
    if (!ingredient) return;
    const step = stepForIngredient(ingredient.amount, ingredient.unit);
    const nextAmount = roundAmount(
      Math.max(0, ingredient.amount + direction * step),
    );
    applyIngredients(
      ingredients.map((item, current) =>
        current === index ? withIngredientAmount(item, nextAmount) : item,
      ),
    );
  };

  const setCalories = (index: number, raw: string) => {
    const parsed = raw.trim() === "" ? null : Number(raw);
    applyIngredients(
      ingredients.map((item, current) =>
        current === index
          ? withIngredientCalories(
              item,
              parsed !== null && Number.isFinite(parsed) ? parsed : null,
            )
          : item,
      ),
    );
  };

  const updateAssumption = (
    index: number,
    patch: Parameters<typeof withAssumptionPatch>[2],
  ) => {
    onDraftChange({
      assumptions: withAssumptionPatch(assumptions, index, patch),
    });
  };

  return (
    <section
      aria-label="Calorie receipt"
      className="flex shrink-0 flex-col border-t border-border/60 pt-3 md:min-h-0 md:flex-1"
    >
      <div className="flex shrink-0 items-center justify-end">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
          <span
            aria-hidden="true"
            className={cn(
              "size-2 rounded-full",
              confirmed ? "bg-emerald-500" : "bg-amber-500",
            )}
          />
          {confirmed ? "Confirmed" : "Estimated"}
        </span>
      </div>

      <div
        role="tablist"
        aria-label="Receipt sections"
        onKeyDown={handleTabKeyDown}
        className="mt-2 grid w-full shrink-0 grid-cols-2 gap-1 rounded-full bg-muted/60 p-0.5"
      >
        <button
          type="button"
          role="tab"
          id="receipt-tab-ingredients"
          data-receipt-tab="ingredients"
          aria-selected={activeTab === "ingredients"}
          aria-controls="receipt-panel-ingredients"
          tabIndex={activeTab === "ingredients" ? 0 : -1}
          onClick={() => setActiveTab("ingredients")}
          className={cn(
            "inline-flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:min-h-9",
            activeTab === "ingredients"
              ? "bg-background text-foreground shadow-sm ring-1 ring-border/60"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          Ingredients
          <span className="text-[10px] tabular-nums opacity-60">
            {ingredients.length}
          </span>
        </button>
        <button
          type="button"
          role="tab"
          id="receipt-tab-assumptions"
          data-receipt-tab="assumptions"
          aria-selected={activeTab === "assumptions"}
          aria-controls="receipt-panel-assumptions"
          tabIndex={activeTab === "assumptions" ? 0 : -1}
          onClick={() => setActiveTab("assumptions")}
          className={cn(
            "inline-flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:min-h-9",
            activeTab === "assumptions"
              ? "bg-background text-foreground shadow-sm ring-1 ring-border/60"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          Assumptions
          <span className="text-[10px] tabular-nums opacity-60">
            {assumptions.length}
          </span>
        </button>
      </div>

      <div className="no-scrollbar mt-2 max-h-[200px] w-full min-w-0 max-w-full overflow-y-auto overflow-x-hidden overscroll-contain sm:max-h-[220px] md:min-h-0 md:max-h-none md:flex-1">
        {activeTab === "ingredients" ? (
          <div
            id="receipt-panel-ingredients"
            role="tabpanel"
            aria-labelledby="receipt-tab-ingredients"
          >
            {ingredients.length > 0 ? (
              <div className="mt-1">
                <div className="grid grid-cols-[minmax(0,1fr)_auto_3.5rem] items-center gap-2 px-1 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  <span>Ingredient</span>
                  <span className="text-center">Amount</span>
                  <span className="text-right">kcal</span>
                </div>
                <ul className="space-y-0.5">
                  {ingredients.map((ingredient, index) => (
                    <li
                      key={`${ingredient.name}-${index}`}
                      className="grid grid-cols-[minmax(0,1fr)_auto_3.5rem] items-center gap-2 rounded-lg px-1 py-1 transition-colors hover:bg-muted/35"
                    >
                      <span
                        className="truncate text-[13px] font-medium text-foreground"
                        title={ingredient.name}
                      >
                        {ingredient.name}
                      </span>
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => adjustAmount(index, -1)}
                          aria-label={`Decrease ${ingredient.name} amount`}
                          className="flex size-11 items-center justify-center rounded-full bg-muted/60 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-40 sm:size-9"
                        >
                          <Minus className="size-3" aria-hidden="true" />
                        </button>
                        <span className="min-w-[60px] text-center text-xs tabular-nums text-muted-foreground">
                          {ingredient.amount} {ingredient.unit}
                        </span>
                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => adjustAmount(index, 1)}
                          aria-label={`Increase ${ingredient.name} amount`}
                          className="flex size-11 items-center justify-center rounded-full bg-muted/60 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-40 sm:size-9"
                        >
                          <Plus className="size-3" aria-hidden="true" />
                        </button>
                      </div>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        step={1}
                        disabled={disabled}
                        value={ingredient.calories ?? ""}
                        placeholder="—"
                        onChange={(event) =>
                          setCalories(index, event.target.value)
                        }
                        aria-label={`${ingredient.name} calories`}
                        className="h-9 w-full rounded-md bg-transparent px-1 text-right text-sm font-semibold tabular-nums text-foreground outline-none placeholder:text-muted-foreground/60 hover:bg-muted/50 focus:bg-muted/60 focus:ring-2 focus:ring-primary/30 disabled:opacity-50"
                      />
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="mt-1 px-1 pt-2 text-xs text-muted-foreground">
                No ingredients yet.
              </p>
            )}
          </div>
        ) : (
          <div
            id="receipt-panel-assumptions"
            role="tabpanel"
            aria-labelledby="receipt-tab-assumptions"
          >
            {assumptions.length > 0 ? (
              <ul className="mt-1 grid w-full min-w-0 grid-cols-1 gap-2">
                {assumptions.map((assumption, index) => {
                  const confidence = assumption.confidence ?? "medium";
                  return (
                    <li
                      key={`${assumption.label}-${index}`}
                      className="w-full min-w-0 max-w-full overflow-hidden rounded-xl bg-muted/35 px-3 py-2"
                    >
                      <div className="flex min-w-0 items-center justify-between gap-2">
                        <span
                          className="min-w-0 flex-1 truncate text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground"
                          title={assumption.label}
                        >
                          {assumption.label}
                        </span>
                        <ConfidenceControl
                          value={confidence}
                          label={assumption.label}
                          disabled={disabled}
                          onChange={(nextConfidence) =>
                            updateAssumption(index, {
                              confidence: nextConfidence,
                            })
                          }
                        />
                      </div>
                      <textarea
                        disabled={disabled}
                        rows={1}
                        value={assumption.value}
                        onChange={(event) =>
                          updateAssumption(index, { value: event.target.value })
                        }
                        aria-label={`${assumption.label} assumption`}
                        className="mt-1 field-sizing-content min-h-4 w-full min-w-0 max-w-full resize-none overflow-hidden rounded bg-transparent text-xs leading-snug text-foreground outline-none hover:bg-background/50 focus:bg-background/70 focus:ring-2 focus:ring-primary/25 disabled:opacity-50"
                      />
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-1 px-1 pt-2 text-xs text-muted-foreground">
                No assumptions recorded.
              </p>
            )}
          </div>
        )}
      </div>

      {scaled && (
        <p
          role="status"
          className="mt-1 text-[11px] font-medium text-amber-700 dark:text-amber-400"
        >
          Macros scaled from calories
        </p>
      )}
    </section>
  );
}
