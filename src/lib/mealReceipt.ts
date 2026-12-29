import { hasCompleteIngredientMacros } from "./macroContributors";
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

const INGREDIENT_MACRO_KEYS = ["protein", "carbs", "fat"] as const;

function scaleIngredientMacros(
  source: Ingredient,
  target: Ingredient,
  ratio: number,
): void {
  for (const key of INGREDIENT_MACRO_KEYS) {
    const value = source[key];
    if (typeof value === "number" && Number.isFinite(value)) {
      target[key] = roundMacro(Math.max(0, value) * ratio);
    }
  }
}

/**
 * Recalculate receipt totals from ingredient calories.
 * - When ingredient calories are known, their sum becomes the meal's calories.
 * - When every ingredient has protein/carbs/fat estimates, those are summed
 *   directly so per-ingredient contributors stay accurate.
 * - Otherwise P/C/F scale proportionally from the previous macros (legacy
 *   entries have no per-ingredient macro breakdown).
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

  const scaled = roundCalories(macros.calories) !== known;

  if (hasCompleteIngredientMacros(ingredients)) {
    const totals = ingredients.reduce(
      (sum, ingredient) => ({
        protein: sum.protein + (ingredient.protein ?? 0),
        carbs: sum.carbs + (ingredient.carbs ?? 0),
        fat: sum.fat + (ingredient.fat ?? 0),
      }),
      { protein: 0, carbs: 0, fat: 0 },
    );
    return {
      ingredients,
      macros: {
        calories: known,
        protein: roundMacro(totals.protein),
        carbs: roundMacro(totals.carbs),
        fat: roundMacro(totals.fat),
      },
      scaled,
      ingredientCaloriesKnown: known,
      hasUnknownIngredientCalories: hasUnknown,
    };
  }

  if (macros.calories > 0) {
    const ratio = known / macros.calories;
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
  if (ingredient.amount > 0) {
    const ratio = amount / ingredient.amount;
    if (typeof ingredient.calories === "number") {
      result.calories =
        amount === 0 ? 0 : roundCalories(ingredient.calories * ratio);
    }
    scaleIngredientMacros(ingredient, result, ratio);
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
    return result;
  }
  const nextCalories = roundCalories(calories);
  if (
    typeof ingredient.calories === "number" &&
    Number.isFinite(ingredient.calories) &&
    ingredient.calories > 0
  ) {
    scaleIngredientMacros(ingredient, result, nextCalories / ingredient.calories);
  } else if (nextCalories === 0) {
    scaleIngredientMacros(ingredient, result, 0);
  }
  result.calories = nextCalories;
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
