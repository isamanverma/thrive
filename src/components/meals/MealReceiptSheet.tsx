"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Check,
  ChevronDown,
  CircleAlert,
  Flame,
  Loader2,
  Minus,
  Plus,
} from "lucide-react";

import { NumberTicker } from "@/components/magicui/number-ticker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { logger } from "@/lib/logger";
import {
  recalcReceipt,
  withAssumptionPatch,
  withIngredientAmount,
  withIngredientCalories,
} from "@/lib/mealReceipt";
import { updateMeal, type MealEntryView } from "@/lib/mealsClient";
import { MACRO_COLORS } from "@/lib/macroColors";
import type {
  Assumption,
  ChatTurn,
  Ingredient,
  MacroSnapshot,
} from "@/lib/mealEntry";
import { formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";

import { MacroBreakdown } from "./MacroBreakdown";
import { kcalConfidenceClass } from "./mealState";
import type { ComposerDraft } from "./types";

export interface MealReceiptSource {
  id?: string;
  title: string;
  ingredients: Ingredient[];
  macros: MacroSnapshot;
  assumptions: Assumption[];
  chatNote?: string | null;
  transcript?: ChatTurn[] | null;
  reviewedAt?: string | null;
  slot?: string;
  timestamp?: string;
}

interface MealReceiptSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Saved entry: Confirm & save sends PATCH /api/meals/[id]. */
  entry?: MealReceiptSource | null;
  /** Composer / edit-mode local draft: changes stay local until Save. */
  draft?: ComposerDraft | null;
  onDraftChange?: (patch: Partial<ComposerDraft>) => void;
  onSaved?: (updated: MealEntryView) => void;
}

const CONFIDENCE_OPTIONS: Array<{
  value: NonNullable<Assumption["confidence"]>;
  label: string;
  dotClass: string;
}> = [
  { value: "low", label: "Low", dotClass: "bg-amber-500" },
  { value: "medium", label: "Medium", dotClass: "bg-sky-500" },
  { value: "high", label: "High", dotClass: "bg-emerald-500" },
];

function ingredientStep(ingredient: Ingredient): number {
  const unit = ingredient.unit.toLowerCase();
  if (unit === "g" || unit === "gram" || unit === "grams" || unit === "ml") {
    return ingredient.amount >= 50 ? 10 : 5;
  }
  return ingredient.amount >= 10 ? 1 : 0.5;
}

function roundAmount(value: number): number {
  return Math.max(0, Math.round(value * 100) / 100);
}

function ReceiptEditor({
  source,
  mode,
  onClose,
  onDraftChange,
  onSaved,
}: {
  source: MealReceiptSource;
  mode: "saved" | "draft";
  onClose: () => void;
  onDraftChange?: (patch: Partial<ComposerDraft>) => void;
  onSaved?: (updated: MealEntryView) => void;
}) {
  const [ingredients, setIngredients] = useState<Ingredient[]>(
    source.ingredients,
  );
  const [macros, setMacros] = useState<MacroSnapshot>(source.macros);
  const [assumptions, setAssumptions] = useState<Assumption[]>(
    source.assumptions ?? [],
  );
  const [scaled, setScaled] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showHow, setShowHow] = useState(false);

  const confirmed = Boolean(source.reviewedAt);
  const transcript = source.transcript ?? [];

  const applyIngredients = (nextIngredients: Ingredient[]) => {
    const recalculated = recalcReceipt(nextIngredients, macros);
    setIngredients(recalculated.ingredients);
    setMacros(recalculated.macros);
    setScaled(recalculated.scaled);
  };

  const adjustAmount = (index: number, direction: 1 | -1) => {
    const ingredient = ingredients[index];
    if (!ingredient) return;
    const step = ingredientStep(ingredient);
    const nextAmount = roundAmount(
      Math.max(0, ingredient.amount + direction * step),
    );
    applyIngredients(
      ingredients.map((item, current) =>
        current === index ? withIngredientAmount(item, nextAmount) : item,
      ),
    );
  };

  const setIngredientCalories = (index: number, raw: string) => {
    const ingredient = ingredients[index];
    if (!ingredient) return;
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

  const updateAssumptionValue = (index: number, value: string) => {
    setAssumptions((current) =>
      withAssumptionPatch(current, index, { value }),
    );
  };

  const updateAssumptionConfidence = (
    index: number,
    confidence: NonNullable<Assumption["confidence"]>,
  ) => {
    setAssumptions((current) =>
      withAssumptionPatch(current, index, { confidence }),
    );
  };

  const handleConfirm = async () => {
    if (saving) return;
    setError(null);
    const reviewedAt = new Date().toISOString();

    if (mode === "draft") {
      onDraftChange?.({
        ingredients,
        macros,
        assumptions,
        reviewedAt,
      });
      onClose();
      return;
    }

    if (!source.id) {
      setError("This meal can't be updated right now.");
      return;
    }

    setSaving(true);
    try {
      const updated = await updateMeal(source.id, {
        ingredients,
        macros,
        assumptions,
        reviewedAt,
      });
      toast.success("Receipt confirmed");
      onSaved?.(updated);
      onClose();
    } catch (err) {
      logger.warn("meal-receipt", "Failed to confirm receipt", err);
      const message =
        err instanceof Error ? err.message : "Failed to save the receipt";
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="flex items-start justify-between gap-3 border-b border-border/60 px-5 pb-4 pt-5 pr-12">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Calorie receipt
          </p>
          <SheetTitle className="mt-1 break-words font-heading text-lg font-semibold tracking-tight">
            {source.title || "Your meal"}
          </SheetTitle>
          <SheetDescription className="sr-only">
            Review ingredients, calories and assumptions for this meal.
          </SheetDescription>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold",
                confirmed
                  ? "border-solid border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                  : "border-dashed border-amber-500/60 bg-amber-500/5 text-amber-700 dark:text-amber-300",
              )}
            >
              {confirmed && <Check className="size-3" aria-hidden="true" />}
              {confirmed ? "Confirmed" : "Estimated"}
            </span>
            {source.timestamp && (
              <span className="text-[11px] text-muted-foreground">
                {formatTime(source.timestamp)}
              </span>
            )}
          </div>
        </div>
        <div className="shrink-0 text-right">
          <div
            className="flex items-center justify-end gap-1 text-primary"
            aria-live="polite"
          >
            <Flame className="size-3.5" aria-hidden="true" />
            <span
              className={cn(
                "font-heading text-2xl font-semibold tabular-nums leading-none tracking-tight",
                !confirmed && kcalConfidenceClass(source.reviewedAt),
              )}
            >
              <NumberTicker
                value={macros.calories}
                className={cn(
                  "text-2xl font-semibold leading-none tracking-tight text-primary",
                  !confirmed && kcalConfidenceClass(source.reviewedAt),
                )}
              />
            </span>
            <span className="text-[11px] font-medium text-muted-foreground">
              kcal
            </span>
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 py-4">
        {error && (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/[0.07] px-3 py-2 text-xs font-medium text-destructive"
          >
            <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}

        {/* Ingredients */}
        <section aria-labelledby="receipt-ingredients-heading">
          <div className="mb-2 flex items-baseline justify-between gap-2">
            <h3
              id="receipt-ingredients-heading"
              className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground"
            >
              Ingredients
            </h3>
            <span className="text-[11px] tabular-nums text-muted-foreground">
              {ingredients.length} {ingredients.length === 1 ? "item" : "items"}
            </span>
          </div>
          <ul className="divide-y divide-border/50 rounded-2xl border border-border/60">
            {ingredients.map((ingredient, index) => (
              <li key={`${ingredient.name}-${index}`} className="p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="min-w-0 text-sm font-medium leading-snug text-foreground">
                    {ingredient.name}
                    {ingredient.note && (
                      <span className="block text-[11px] font-normal text-muted-foreground">
                        {ingredient.note}
                      </span>
                    )}
                  </p>
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      onClick={() => adjustAmount(index, -1)}
                      aria-label={`Decrease ${ingredient.name} amount`}
                      className="size-10 rounded-full sm:size-8"
                    >
                      <Minus className="size-3.5" />
                    </Button>
                    <span className="min-w-[70px] text-center text-xs font-semibold tabular-nums">
                      {ingredient.amount} {ingredient.unit}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      onClick={() => adjustAmount(index, 1)}
                      aria-label={`Increase ${ingredient.name} amount`}
                      className="size-10 rounded-full sm:size-8"
                    >
                      <Plus className="size-3.5" />
                    </Button>
                  </div>
                  <label className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <span className="sr-only">{ingredient.name} calories</span>
                    <Input
                      type="number"
                      inputMode="numeric"
                      min={0}
                      step={1}
                      value={ingredient.calories ?? ""}
                      placeholder="—"
                      onChange={(event) =>
                        setIngredientCalories(index, event.target.value)
                      }
                      className="h-10 w-20 rounded-lg px-2 text-right text-xs tabular-nums sm:h-8"
                      aria-label={`Calories for ${ingredient.name}`}
                    />
                    <span>kcal</span>
                  </label>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {scaled && (
          <p
            role="status"
            className="rounded-xl border border-amber-500/30 bg-amber-500/[0.07] px-3 py-2 text-[11px] font-medium text-amber-700 dark:text-amber-300"
          >
            Macros scaled from calories — protein, carbs and fat were adjusted
            proportionally to the new calorie total.
          </p>
        )}

        {/* Assumptions */}
        <section aria-labelledby="receipt-assumptions-heading">
          <h3
            id="receipt-assumptions-heading"
            className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground"
          >
            Assumptions
          </h3>
          {assumptions.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border/70 px-3 py-3 text-xs text-muted-foreground">
              No assumptions recorded for this meal.
            </p>
          ) : (
            <ul className="space-y-2">
              {assumptions.map((assumption, index) => (
                <li
                  key={`${assumption.label}-${index}`}
                  className="rounded-2xl border border-border/60 p-3"
                >
                  <label
                    htmlFor={`assumption-${index}`}
                    className="text-[11px] font-medium text-muted-foreground"
                  >
                    {assumption.label}
                  </label>
                  <Input
                    id={`assumption-${index}`}
                    value={assumption.value}
                    onChange={(event) =>
                      updateAssumptionValue(index, event.target.value)
                    }
                    className="mt-1 h-10 rounded-lg px-2.5 text-xs sm:h-8"
                  />
                  <div
                    role="group"
                    aria-label={`Confidence for ${assumption.label}`}
                    className="mt-2 flex items-center gap-2"
                  >
                    <span className="text-[11px] text-muted-foreground">
                      Confidence
                    </span>
                    <div className="flex items-center gap-1">
                      {CONFIDENCE_OPTIONS.map((option) => {
                        const active =
                          (assumption.confidence ?? "medium") === option.value;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() =>
                              updateAssumptionConfidence(index, option.value)
                            }
                            aria-label={`Set ${assumption.label} confidence to ${option.label}`}
                            title={option.label}
                            aria-pressed={active}
                            className={cn(
                              "flex size-10 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:size-8",
                              active ? "bg-muted" : "hover:bg-muted/60",
                            )}
                          >
                            <span
                              aria-hidden="true"
                              className={cn(
                                "size-2.5 rounded-full transition-opacity",
                                option.dotClass,
                                active ? "opacity-100" : "opacity-35",
                              )}
                            />
                          </button>
                        );
                      })}
                    </div>
                    <span className="ml-auto text-[11px] font-medium capitalize text-muted-foreground">
                      {assumption.confidence ?? "medium"}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Macros */}
        <section aria-labelledby="receipt-macros-heading">
          <h3
            id="receipt-macros-heading"
            className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground"
          >
            Macros
          </h3>
          <MacroBreakdown
            protein={macros.protein}
            carbs={macros.carbs}
            fat={macros.fat}
            ingredients={ingredients}
            className="mb-2"
          />
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { key: "protein", label: "Protein", value: macros.protein },
                { key: "carbs", label: "Carbs", value: macros.carbs },
                { key: "fat", label: "Fat", value: macros.fat },
              ] as const
            ).map((macro) => (
              <div
                key={macro.key}
                className="rounded-xl border border-border/60 p-2.5"
              >
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-1.5 rounded-full",
                      MACRO_COLORS[macro.key].bg,
                    )}
                  />
                  {macro.label}
                </p>
                <p className="mt-1 text-sm font-semibold tabular-nums">
                  {macro.value}
                  <span className="text-[11px] font-normal text-muted-foreground">
                    g
                  </span>
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* How this was estimated */}
        <section>
          <button
            type="button"
            aria-expanded={showHow}
            aria-controls="receipt-how-estimated"
            onClick={() => setShowHow((value) => !value)}
            className="flex min-h-10 w-full items-center justify-between gap-2 rounded-xl border border-border/60 px-3 py-2 text-left text-xs font-semibold text-foreground transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
          >
            How this was estimated
            <ChevronDown
              className={cn(
                "size-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
                showHow && "rotate-180",
              )}
              aria-hidden="true"
            />
          </button>
          {showHow && (
            <div
              id="receipt-how-estimated"
              className="mt-2 space-y-2 rounded-xl border border-border/60 bg-muted/20 p-3 text-xs"
            >
              {source.chatNote ? (
                <p className="leading-relaxed text-foreground">
                  {source.chatNote}
                </p>
              ) : (
                <p className="text-muted-foreground">
                  No original description was saved for this meal.
                </p>
              )}
              {transcript.length > 0 && (
                <ol className="space-y-1.5 border-t border-border/50 pt-2">
                  {transcript.map((turn, index) => (
                    <li
                      key={`${turn.role}-${index}`}
                      className="leading-relaxed"
                    >
                      <span className="font-semibold uppercase tracking-wide text-[10px] text-muted-foreground">
                        {turn.role === "user" ? "You" : "Thrive"}
                      </span>
                      <span className="mt-0.5 block text-foreground/85">
                        {turn.content}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          )}
        </section>
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-border/60 px-5 py-4 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={saving}
          className="min-h-11 rounded-full sm:min-h-9"
        >
          Cancel
        </Button>
        <Button
          type="button"
          onClick={() => void handleConfirm()}
          disabled={saving}
          className="min-h-11 gap-2 rounded-full px-5 sm:min-h-9"
        >
          {saving ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Check className="size-4" aria-hidden="true" />
          )}
          {mode === "draft" ? "Confirm" : "Confirm & save"}
        </Button>
      </div>
    </>
  );
}

export function MealReceiptSheet({
  open,
  onOpenChange,
  entry,
  draft,
  onDraftChange,
  onSaved,
}: MealReceiptSheetProps) {
  const isMobile = useIsMobile();
  const isDraftMode = Boolean(draft);
  const source: MealReceiptSource | null = isDraftMode
    ? {
        title: draft?.title ?? "",
        ingredients: draft?.ingredients ?? [],
        macros: draft?.macros ?? { calories: 0, protein: 0, carbs: 0, fat: 0 },
        assumptions: draft?.assumptions ?? [],
        chatNote: draft?.chatNote ?? null,
        transcript: draft?.transcript ?? null,
        reviewedAt: draft?.reviewedAt ?? null,
        slot: draft?.slot,
        timestamp: draft?.timestamp,
      }
    : entry ?? null;

  const sourceKey = isDraftMode
    ? `draft-${source?.title}-${source?.macros.calories}`
    : `entry-${entry?.id ?? "none"}`;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side={isMobile ? "bottom" : "right"}
        className={cn(
          "gap-0 p-0",
          isMobile
            ? "max-h-[90dvh] rounded-t-2xl border-t"
            : "w-full sm:max-w-md",
        )}
      >
        {open && source && (
          <ReceiptEditor
            key={sourceKey}
            source={source}
            mode={isDraftMode ? "draft" : "saved"}
            onClose={() => onOpenChange(false)}
            onDraftChange={onDraftChange}
            onSaved={onSaved}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}
