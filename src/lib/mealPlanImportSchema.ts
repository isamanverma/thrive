import type { MacroSnapshot, MealDraft, Slot } from "@/lib/mealEntry";

export const IMPORT_DAY_LABELS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;
export type ImportDayLabel = (typeof IMPORT_DAY_LABELS)[number];

export const IMPORT_MEAL_SLOTS = [
  "breakfast",
  "lunch",
  "snack",
  "dinner",
] as const;
export type ImportMealSlot = (typeof IMPORT_MEAL_SLOTS)[number];

export const MAX_IMPORT_DAYS = IMPORT_DAY_LABELS.length; // 7
export const MAX_IMPORT_MEALS_PER_DAY = IMPORT_MEAL_SLOTS.length; // 4
export const MAX_IMPORT_MEALS = MAX_IMPORT_DAYS * MAX_IMPORT_MEALS_PER_DAY; // 28
export const MAX_IMPORT_ASSUMPTIONS = 3;
export const MAX_IMPORT_INGREDIENTS = 100;
export const MAX_IMPORT_TITLE_LENGTH = 200;
export const MAX_IMPORT_INGREDIENT_NAME = 120;
export const MAX_IMPORT_INGREDIENT_UNIT = 40;
export const MAX_IMPORT_INGREDIENT_AMOUNT = 100_000;
export const MAX_IMPORT_INGREDIENT_CALORIES = 100_000;
export const MAX_IMPORT_MACRO = 1_000_000;

export interface ImportedIngredient {
  name: string;
  amount: number;
  unit: string;
  calories: number;
}

export interface ImportedAssumption {
  label: string;
  value: string;
  confidence: "low" | "medium" | "high";
}

export interface ImportedMeal {
  slot: Slot;
  title: string;
  ingredients: ImportedIngredient[];
  macros: MacroSnapshot;
  assumptions: ImportedAssumption[];
}

export interface ImportedDay {
  label: string;
  meals: ImportedMeal[];
}

export interface ParsedImportPlan {
  planName: string;
  days: ImportedDay[];
  mealCount: number;
}

export interface BuiltImportDay {
  date: string;
  label: string;
  meals: MealDraft[];
  totals: MacroSnapshot;
}

export interface BuiltImportPlan {
  startDate: string;
  endDate: string;
  totalMeals: number;
  days: BuiltImportDay[];
  drafts: MealDraft[];
}

export class MealPlanImportError extends Error {
  readonly issues: string[];

  constructor(message: string, issues?: string[]) {
    super(message);
    this.name = "MealPlanImportError";
    this.issues = issues && issues.length > 0 ? issues : [message];
  }
}
