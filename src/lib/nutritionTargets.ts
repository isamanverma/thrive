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
  targetCalories?: number | null;
  targetProtein?: number | null;
  targetCarbs?: number | null;
  targetFat?: number | null;
}

/** True when all four custom targets are present and positive. */
export function hasCustomTargets(profile: TargetProfile): boolean {
  return (
    isPositiveNumber(profile.targetCalories) &&
    isPositiveNumber(profile.targetProtein) &&
    isPositiveNumber(profile.targetCarbs) &&
    isPositiveNumber(profile.targetFat)
  );
}

/** User-defined targets; null when any of the four is missing. */
export function getCustomTargets(profile: TargetProfile): MacroTargets | null {
  if (!hasCustomTargets(profile)) return null;
  return {
    calories: Math.round(profile.targetCalories as number),
    protein: Math.round(profile.targetProtein as number),
    carbs: Math.round(profile.targetCarbs as number),
    fat: Math.round(profile.targetFat as number),
  };
}

export type NormalizedSex = "male" | "female" | "other" | null;

const ACTIVITY_FACTORS: Record<string, number> = {
  sedentary: 1.2,
  "lightly active": 1.375,
  "moderately active": 1.55,
  "very active": 1.725,
  athlete: 1.9,
};

function isPositiveNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

function getActivityFactor(activityLevel?: string | null): number {
  if (!activityLevel) return 1.2;
  const key = activityLevel.trim().toLowerCase();
  return ACTIVITY_FACTORS[key] ?? 1.2;
}

export function normalizeSex(sex?: string | null): NormalizedSex {
  if (!sex) return null;
  const value = sex.trim().toLowerCase();
  if (value === "male" || value === "m") return "male";
  if (value === "female" || value === "f") return "female";
  if (value === "other" || value === "non-binary" || value === "nonbinary") {
    return "other";
  }
  return null;
}

function getSexConstant(sex?: string | null): number {
  const normalized = normalizeSex(sex);
  if (normalized === "male") return 5;
  if (normalized === "female") return -161;
  // "Other"/unspecified uses the average of the male and female constants so
  // targets stay usable until the user picks a sex in Settings.
  return -78;
}

/** True when age, weight, height and sex are all present and valid. */
export function isProfileComplete(profile: TargetProfile): boolean {
  return (
    isPositiveNumber(profile.age) &&
    isPositiveNumber(profile.weight) &&
    isPositiveNumber(profile.height) &&
    normalizeSex(profile.sex) !== null
  );
}

/** Latest logged weight wins; profile weight is the fallback. */
export function resolveEffectiveWeight(
  profileWeight?: number | null,
  latestWeightLog?: number | null,
): number | null {
  if (isPositiveNumber(latestWeightLog)) return latestWeightLog;
  if (isPositiveNumber(profileWeight)) return profileWeight;
  return null;
}

/**
 * Mifflin-St Jeor BMR * activity factor * goal adjustment.
 * Custom user targets win when set. Falls back to FALLBACK_TARGETS when
 * profile inputs are incomplete.
 */
export function computeTargets(user: TargetProfile): MacroTargets {
  const custom = getCustomTargets(user);
  if (custom) return custom;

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
