import type { MacroTargets } from "./mealEntry";

export const FALLBACK_TARGETS: MacroTargets = {
  calories: 2000,
  protein: 150,
  carbs: 250,
  fat: 65,
};

export interface TargetProfile {
  age?: number | null;
  weight?: number | null;
  height?: number | null;
  sex?: string | null;
  activityLevel?: string | null;
  goals?: string | null;
}

const ACTIVITY_FACTORS: Record<string, number> = {
  sedentary: 1.2,
  "lightly active": 1.375,
  "moderately active": 1.55,
  "very active": 1.725,
  athlete: 1.9,
};

function getActivityFactor(activityLevel?: string | null): number {
  if (!activityLevel) return 1.2;
  const key = activityLevel.trim().toLowerCase();
  return ACTIVITY_FACTORS[key] ?? 1.2;
}

function getSexConstant(sex?: string | null): number {
  const value = sex?.trim().toLowerCase() ?? "";
  if (value.startsWith("m")) return 5;
  if (value.startsWith("f")) return -161;
  // Average of the male (+5) and female (-161) constants when unspecified.
  return -78;
}

/**
 * Mifflin-St Jeor BMR * activity factor * goal adjustment.
 * Falls back to FALLBACK_TARGETS when profile inputs are incomplete.
 */
export function computeTargets(user: TargetProfile): MacroTargets {
  const { age, weight, height } = user;
  if (
    typeof age !== "number" ||
    typeof weight !== "number" ||
    typeof height !== "number" ||
    age <= 0 ||
    weight <= 0 ||
    height <= 0
  ) {
    return { ...FALLBACK_TARGETS };
  }

  const bmr =
    10 * weight + 6.25 * height - 5 * age + getSexConstant(user.sex);
  if (!Number.isFinite(bmr) || bmr <= 0) {
    return { ...FALLBACK_TARGETS };
  }

  let calories = bmr * getActivityFactor(user.activityLevel);
  const goals = (user.goals ?? "").toLowerCase();
  if (goals.includes("lose weight")) {
    calories *= 0.85;
  } else if (
    goals.includes("build muscle") ||
    goals.includes("gain strength")
  ) {
    calories *= 1.1;
  }

  const total = Math.round(calories);
  return {
    calories: total,
    protein: Math.round((total * 0.3) / 4),
    carbs: Math.round((total * 0.4) / 4),
    fat: Math.round((total * 0.3) / 9),
  };
}
