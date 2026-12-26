import type {
  Assumption,
  Ingredient,
  MacroSnapshot,
} from "./mealEntry";

export interface ReceiptRecalcResult {
  ingredients: Ingredient[];
  macros: MacroSnapshot;
  /** True when P/C/F were scaled because ingredient calories changed. */
  scaled: boolean;
  ingredientCaloriesKnown: number;
  hasUnknownIngredientCalories: boolean;
}

function roundCalories(value: number): number {
  return Math.max(0, Math.round(value));
}

function roundMacro(value: number): number {
  return Math.max(0, Math.round(value));
}

/**
 * Recalculate receipt totals from ingredient calories.
 * - When ingredient calories are known, their sum becomes the meal's calories.
 * - Protein/carbs/fat are scaled proportionally from the previous macros (the
 *   entry model has no per-ingredient macro breakdown).
 * - When no ingredient calories are known, the existing macros stay untouched.
 */
export function recalcReceipt(
  ingredients: Ingredient[],
  macros: MacroSnapshot,
): ReceiptRecalcResult {
  let known = 0;
  let hasUnknown = false;
  for (const ingredient of ingredients) {
    if (typeof ingredient.calories === "number" && Number.isFinite(ingredient.calories)) {
      known += Math.max(0, ingredient.calories);
    } else {
      hasUnknown = true;
    }
  }
  known = Math.round(known);

  if (known <= 0) {
    return {
      ingredients,
      macros,
      scaled: false,
      ingredientCaloriesKnown: 0,
      hasUnknownIngredientCalories: hasUnknown,
    };
  }

  if (macros.calories > 0) {
    const ratio = known / macros.calories;
    const scaled = roundCalories(macros.calories) !== known;
    return {
      ingredients,
      macros: {
        calories: known,
        protein: roundMacro(macros.protein * ratio),
        carbs: roundMacro(macros.carbs * ratio),
        fat: roundMacro(macros.fat * ratio),
      },
      scaled,
      ingredientCaloriesKnown: known,
      hasUnknownIngredientCalories: hasUnknown,
    };
  }

  return {
    ingredients,
    macros: { ...macros, calories: known },
    scaled: false,
    ingredientCaloriesKnown: known,
    hasUnknownIngredientCalories: hasUnknown,
  };
}

/** Change an ingredient amount and scale its known calories proportionally. */
export function withIngredientAmount(
  ingredient: Ingredient,
  nextAmount: number,
): Ingredient {
  if (!Number.isFinite(nextAmount)) return ingredient;
  const amount = Math.max(0, nextAmount);
  const result: Ingredient = { ...ingredient, amount };
  if (typeof ingredient.calories === "number" && ingredient.amount > 0) {
    const scaled = (ingredient.calories * amount) / ingredient.amount;
    result.calories = amount === 0 ? 0 : roundCalories(scaled);
  }
  return result;
}

/** Set an ingredient's calories explicitly (null removes the estimate). */
export function withIngredientCalories(
  ingredient: Ingredient,
  calories: number | null,
): Ingredient {
  const result: Ingredient = { ...ingredient };
  if (calories === null || !Number.isFinite(calories)) {
    delete result.calories;
  } else {
    result.calories = roundCalories(calories);
  }
  return result;
}

/** Update one assumption's label/value/confidence, returning a new array. */
export function withAssumptionPatch(
  assumptions: Assumption[],
  index: number,
  patch: Partial<Pick<Assumption, "label" | "value">> & {
    confidence?: Assumption["confidence"] | null;
  },
): Assumption[] {
  if (index < 0 || index >= assumptions.length) return assumptions;
  return assumptions.map((assumption, current) => {
    if (current !== index) return assumption;
    const next: Assumption = {
      label:
        patch.label !== undefined ? patch.label.trim() : assumption.label,
      value:
        patch.value !== undefined ? patch.value.trim() : assumption.value,
    };
    if (patch.confidence !== undefined) {
      if (
        patch.confidence === "low" ||
        patch.confidence === "medium" ||
        patch.confidence === "high"
      ) {
        next.confidence = patch.confidence;
      }
    } else if (assumption.confidence) {
      next.confidence = assumption.confidence;
    }
    return next;
  });
}
