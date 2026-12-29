import { addDays, dayOfWeek, isDateKey, toLocalSlotTimestamp } from "@/lib/mealDate";
import type { MacroSnapshot, MealDraft, Slot } from "@/lib/mealEntry";

import { parseMealPlanImport } from "./mealPlanImportParse";
import {
  MealPlanImportError,
  type BuiltImportDay,
  type BuiltImportPlan,
  type ParsedImportPlan,
} from "./mealPlanImportSchema";
import { validateMealPlanImport } from "./mealPlanImportValidate";

export {
  IMPORT_DAY_LABELS,
  IMPORT_MEAL_SLOTS,
  MAX_IMPORT_ASSUMPTIONS,
  MAX_IMPORT_DAYS,
  MAX_IMPORT_MEALS,
  MAX_IMPORT_MEALS_PER_DAY,
  MealPlanImportError,
} from "./mealPlanImportSchema";
export type {
  BuiltImportDay,
  BuiltImportPlan,
  ImportDayLabel,
  ImportedAssumption,
  ImportedDay,
  ImportedIngredient,
  ImportedMeal,
  ImportMealSlot,
  ParsedImportPlan,
} from "./mealPlanImportSchema";
export { parseMealPlanImport };
export { validateMealPlanImport };
export type { MealPlanValidationResult } from "./mealPlanImportValidate";

const SLOT_ORDER: Record<Slot, number> = {
  breakfast: 0,
  lunch: 1,
  snack: 2,
  dinner: 3,
};

/** Resolve validated days into planned meal drafts starting at `startDateKey`. */
export function buildImportedMealDrafts(
  parsed: ParsedImportPlan,
  startDateKey: string,
): BuiltImportPlan {
  if (!isDateKey(startDateKey)) {
    throw new MealPlanImportError("Pick a valid start date.");
  }

  const days: BuiltImportDay[] = [];
  const drafts: MealDraft[] = [];

  parsed.days.forEach((day, index) => {
    const date = addDays(startDateKey, index);
    const totals: MacroSnapshot = {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
    };
    const meals = day.meals
      .map((meal, mealIndex) => ({ meal, mealIndex }))
      .sort((a, b) => {
        const bySlot = SLOT_ORDER[a.meal.slot] - SLOT_ORDER[b.meal.slot];
        return bySlot !== 0 ? bySlot : a.mealIndex - b.mealIndex;
      })
      .map(({ meal }) => {
        totals.calories += meal.macros.calories;
        totals.protein += meal.macros.protein;
        totals.carbs += meal.macros.carbs;
        totals.fat += meal.macros.fat;
        const draft: MealDraft = {
          date,
          timestamp: toLocalSlotTimestamp(date, meal.slot),
          slot: meal.slot,
          title: meal.title,
          ingredients: meal.ingredients,
          macros: meal.macros,
          assumptions: meal.assumptions,
          visualMode: "none",
          completed: false,
        };
        return draft;
      });

    days.push({
      date,
      label: day.label,
      meals,
      totals,
    });
    drafts.push(...meals);
  });

  return {
    startDate: startDateKey,
    endDate: addDays(startDateKey, Math.max(0, parsed.days.length - 1)),
    totalMeals: drafts.length,
    days,
    drafts,
  };
}

/** Next Monday strictly after `todayKey` (Sunday -> tomorrow). */
export function nextMondayDateKey(todayKey: string): string {
  const dow = dayOfWeek(todayKey);
  const delta = (8 - dow) % 7 || 7;
  return addDays(todayKey, delta);
}

/** Parse a YYYY-MM-DD key into a local-midnight Date (for board navigation). */
export function localDateFromKey(dateKey: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) return null;
  const date = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
  );
  if (Number.isNaN(date.getTime())) return null;
  return date;
}
