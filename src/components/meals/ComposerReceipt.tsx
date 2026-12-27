"use client";

import { useState } from "react";
import { Minus, Plus, ReceiptText } from "lucide-react";

import {
  recalcReceipt,
  withAssumptionPatch,
  withIngredientAmount,
  withIngredientCalories,
} from "@/lib/mealReceipt";
import { cn } from "@/lib/utils";

import type { ComposerDraft } from "./types";

interface ComposerReceiptProps {
  draft: ComposerDraft;
  onDraftChange: (patch: Partial<ComposerDraft>) => void;
  disabled?: boolean;
}

const CONFIDENCE_OPTIONS = [
  { value: "low", label: "Low", dot: "bg-amber-500" },
  { value: "medium", label: "Medium", dot: "bg-sky-500" },
  { value: "high", label: "High", dot: "bg-emerald-500" },
] as const;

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
 * Inline, always-visible Calorie Receipt for the composer. Keeps ingredients
 * and assumptions in separate tabs with a fixed-height ledger so the composer
 * never resizes while editing.
 */
export function ComposerReceipt({
  draft,
  onDraftChange,
  disabled = false,
}: ComposerReceiptProps) {
  const [activeTab, setActiveTab] = useState<"ingredients" | "assumptions">(
    "ingredients",
  );
  const [scaled, setScaled] = useState(false);

  const confirmed = Boolean(draft.reviewedAt);
  const ingredients = draft.ingredients;
  const assumptions = draft.assumptions ?? [];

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
      className="shrink-0 border-t border-border/60 pt-3"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ReceiptText className="size-4 text-primary" aria-hidden="true" />
          <h4 className="text-sm font-semibold tracking-tight text-foreground">
            Calorie receipt
          </h4>
        </div>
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
        className="mt-2 inline-flex items-center rounded-full bg-muted/60 p-0.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "ingredients"}
          onClick={() => setActiveTab("ingredients")}
          className={cn(
            "inline-flex min-h-8 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
            activeTab === "ingredients"
              ? "bg-background text-foreground shadow-sm ring-1 ring-border/60"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          Ingredients
          <span className="text-[10px] tabular-nums opacity-60">{ingredients.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "assumptions"}
          onClick={() => setActiveTab("assumptions")}
          className={cn(
            "inline-flex min-h-8 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
            activeTab === "assumptions"
              ? "bg-background text-foreground shadow-sm ring-1 ring-border/60"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          Assumptions
          <span className="text-[10px] tabular-nums opacity-60">{assumptions.length}</span>
        </button>
      </div>

      <div className="mt-2.5 min-h-[210px]">
        {activeTab === "ingredients" ? (
          ingredients.length > 0 ? (
            <div>
              <div className="grid grid-cols-[minmax(0,1fr)_auto_3.5rem] items-center gap-2 px-1 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                <span>Ingredient</span>
                <span className="text-center">Amount</span>
                <span className="text-right">kcal</span>
              </div>
              <ul className="space-y-0.5">
                {ingredients.map((ingredient, index) => (
                  <li
                    key={`${ingredient.name}-${index}`}
                    className="grid grid-cols-[minmax(0,1fr)_auto_3.5rem] items-center gap-2 rounded-lg px-1 py-1.5 transition-colors hover:bg-muted/35"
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
                        className="flex size-8 items-center justify-center rounded-full bg-muted/60 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-40 sm:size-7"
                      >
                        <Minus className="size-2.5" aria-hidden="true" />
                      </button>
                      <span className="min-w-[60px] text-center text-xs tabular-nums text-muted-foreground">
                        {ingredient.amount} {ingredient.unit}
                      </span>
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => adjustAmount(index, 1)}
                        aria-label={`Increase ${ingredient.name} amount`}
                        className="flex size-8 items-center justify-center rounded-full bg-muted/60 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-40 sm:size-7"
                      >
                        <Plus className="size-2.5" aria-hidden="true" />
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
                      className="h-8 w-full rounded-md bg-transparent px-1 text-right text-sm font-semibold tabular-nums text-foreground outline-none placeholder:text-muted-foreground/60 hover:bg-muted/50 focus:bg-muted/60 focus:ring-2 focus:ring-primary/30 disabled:opacity-50"
                    />
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="px-1 pt-4 text-xs text-muted-foreground">
              No ingredients yet.
            </p>
          )
        ) : assumptions.length > 0 ? (
          <ul className="grid gap-2 md:grid-cols-2">
            {assumptions.map((assumption, index) => {
              const confidence = assumption.confidence ?? "medium";
              return (
                <li
                  key={`${assumption.label}-${index}`}
                  className="min-w-0 rounded-xl bg-muted/35 px-3 py-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="truncate text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground"
                      title={assumption.label}
                    >
                      {assumption.label}
                    </span>
                    <div
                      role="group"
                      aria-label={`${assumption.label} confidence`}
                      className="flex shrink-0 items-center gap-0.5"
                    >
                      {CONFIDENCE_OPTIONS.map((option) => {
                        const active = confidence === option.value;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            disabled={disabled}
                            aria-label={`Set ${assumption.label} confidence to ${option.label}`}
                            aria-pressed={active}
                            title={option.label}
                            onClick={() =>
                              updateAssumption(index, {
                                confidence: option.value,
                              })
                            }
                            className="flex size-6 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-40"
                          >
                            <span
                              aria-hidden="true"
                              className={cn(
                                "size-2 rounded-full transition-opacity",
                                option.dot,
                                active ? "opacity-100" : "opacity-30",
                              )}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <textarea
                    disabled={disabled}
                    rows={1}
                    value={assumption.value}
                    onChange={(event) =>
                      updateAssumption(index, { value: event.target.value })
                    }
                    aria-label={`${assumption.label} assumption`}
                    className="mt-1 field-sizing-content min-h-4 w-full resize-none overflow-hidden rounded bg-transparent text-xs leading-snug text-foreground outline-none hover:bg-background/50 focus:bg-background/70 focus:ring-2 focus:ring-primary/25 disabled:opacity-50"
                  />
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="px-1 pt-4 text-xs text-muted-foreground">
            No assumptions recorded.
          </p>
        )}
      </div>

      {scaled && (
        <p
          role="status"
          className="mt-1 text-[11px] font-medium text-amber-600 dark:text-amber-400"
        >
          Macros scaled from calories
        </p>
      )}
    </section>
  );
}
