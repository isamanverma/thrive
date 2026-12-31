import type { MacroSnapshot, Slot } from "../../mealEntry";

export interface MiuMealSummary {
  date: string;
  slot: Slot;
  title: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  completed: boolean;
}

export interface MiuWeightPoint {
  date: string;
  weight: number;
}

export interface MiuExerciseItemSummary {
  name: string;
  completed: boolean;
  durationMinutes: number | null;
}

export interface MiuExerciseActivitySummary {
  date: string;
  title: string;
  durationMinutes: number;
  intensity: string | null;
}

export interface MiuExerciseCompletionSummary {
  date: string;
  name: string;
}

export interface MiuContext {
  todayKey: string;
  localTime: string;
  profile: {
    goals: string | null;
    diet: string | null;
    activityLevel: string | null;
    effectiveWeight: number | null;
  };
  targets: MacroSnapshot;
  meals: MiuMealSummary[];
  streakDays: number;
  weights: MiuWeightPoint[];
  exercise: {
    todayItems: MiuExerciseItemSummary[];
    activities: MiuExerciseActivitySummary[];
    completions: MiuExerciseCompletionSummary[];
  };
}
