import type { MacroTargets, MealEntryView } from "@/lib/mealsClient";

export type { MealEntryView, MacroTargets };

export type ViewMode = "weekly" | "daily";
export type MealType = "breakfast" | "lunch" | "snack" | "dinner";
export type MealTypeCapitalized = "Breakfast" | "Lunch" | "Snack" | "Dinner";

export interface WeeklyMeals {
  // Each day index (0..dayCount-1) maps to a partial set of meal slots,
  // each holding one or more dated MealEntry snapshots.
  [dayIndex: number]: Partial<Record<MealType, MealEntryView[]>>;
}

export interface MealDropTarget {
  dayIndex: number;
  slot: MealType;
}

export interface WeeklyStats {
  avgCalories: number;
  avgProtein: number;
  avgCarbs: number;
  avgFat: number;
}

export interface DailyStats {
  totalCalories: number;
  caloriesLeft: number;
  protein: number;
  carbs: number;
  fat: number;
  goal: number;
  targets: MacroTargets;
}

// Legacy recipe/dish shapes still referenced by MealDrawer until Phase 4.
export interface Dish {
  recipeId: string;
  sourceId?: string;
  name: string;
  calories: number;
  image?: string;
  description?: string;
  quantity: number;
  unit: string;
  nutrition?: unknown;
}

export const DISH_UNITS = [
  "serving",
  "bowl",
  "cup",
  "piece",
  "plate",
  "glass",
] as const;

export type DishUnit = (typeof DISH_UNITS)[number];
