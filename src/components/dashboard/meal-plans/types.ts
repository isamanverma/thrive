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
  /** Dropping on the card area moves the plan; the bottom strip eats it. */
  action?: "move" | "eat";
  /** Alt/Option-drag duplicates the card to the target instead of moving. */
  duplicate?: boolean;
}

export interface WeeklyStats {
  avgCalories: number;
  avgProtein: number;
  avgCarbs: number;
  avgFat: number;
  plannedCalories: number;
}

export interface DailyStats {
  totalCalories: number;
  plannedCalories: number;
  caloriesLeft: number;
  protein: number;
  carbs: number;
  fat: number;
  goal: number;
  targets: MacroTargets;
}
