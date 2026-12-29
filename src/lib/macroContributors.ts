import type { Ingredient } from "./mealEntry";

export const INGREDIENT_MACRO_KEYS = ["protein", "carbs", "fat"] as const;
export type MacroKey = (typeof INGREDIENT_MACRO_KEYS)[number];

export interface MacroContributor {
  index: number;
  name: string;
  grams: number;
  /** Share of the ingredient-attributed total for this macro (0–100). */
  sharePercent: number;
}

export interface MacroContributorSummary {
  /** True only when every ingredient carries finite protein, carbs and fat values. */
  available: boolean;
  top: MacroContributor[];
  totalContributors: number;
  attributedGrams: number;
}

export function hasCompleteIngredientMacros(ingredients: Ingredient[]): boolean {
  if (ingredients.length === 0) return false;
  return ingredients.every((ingredient) =>
    INGREDIENT_MACRO_KEYS.every((key) => {
      const value = ingredient[key];
      return (
        typeof value === "number" && Number.isFinite(value) && value >= 0
      );
    }),
  );
}

/**
 * Rank ingredients that contribute the most of a macro. Returns `available: false`
 * when per-ingredient macro estimates are missing (legacy/imported meals), so the
 * UI can show an honest fallback instead of guessing from calories.
 */
export function getMacroContributors(
  ingredients: Ingredient[],
  key: MacroKey,
  limit = 3,
): MacroContributorSummary {
  if (!hasCompleteIngredientMacros(ingredients)) {
    return {
      available: false,
      top: [],
      totalContributors: 0,
      attributedGrams: 0,
    };
  }

  const rows = ingredients.map((ingredient, index) => ({
    index,
    name: ingredient.name.trim() || "Ingredient",
    grams: Math.max(0, ingredient[key] ?? 0),
  }));
  const attributedGrams = rows.reduce((sum, row) => sum + row.grams, 0);
  const contributors = rows
    .filter((row) => row.grams > 0)
    .sort((a, b) => b.grams - a.grams || a.index - b.index);
  const maxItems = Math.max(0, Math.floor(limit));

  return {
    available: true,
    top: contributors.slice(0, maxItems).map((row) => ({
      ...row,
      sharePercent:
        attributedGrams > 0
          ? Math.round((row.grams / attributedGrams) * 100)
          : 0,
    })),
    totalContributors: contributors.length,
    attributedGrams: Math.round(attributedGrams),
  };
}
