import type { MacroTargets } from "@/lib/mealEntry";
import { computeTargets } from "@/lib/nutritionTargets";
import { joinList, splitList } from "@/lib/profileOptions";

export interface SettingsUser {
  id: string;
  email: string;
  name: string | null;
  age: number | null;
  weight: number | null;
  height: number | null;
  sex: string | null;
  activityLevel: string | null;
  goals: string | null;
  diet_preference: string | null;
  targetCalories: number | null;
  targetProtein: number | null;
  targetCarbs: number | null;
  targetFat: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileForm {
  name: string;
  age: string;
  weight: string;
  height: string;
  sex: string;
  activityLevel: string;
  goals: string[];
  dietPreference: string[];
}

export interface ProfilePayload {
  name: string | null;
  age: number | null;
  weight: number | null;
  height: number | null;
  sex: string | null;
  activityLevel: string | null;
  goals: string | null;
  diet_preference: string | null;
}

export interface TargetsForm {
  mode: "recommended" | "custom";
  calories: string;
  protein: string;
  carbs: string;
  fat: string;
}

export interface TargetsPayload {
  targetCalories: number | null;
  targetProtein: number | null;
  targetCarbs: number | null;
  targetFat: number | null;
}

export type SaveStatus = "idle" | "saving" | "saved" | "error";

export const SHORT_WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
export const WEEK_DAY_LABELS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export const TARGET_LIMITS = {
  calories: { min: 500, max: 10000, label: "Calories" },
  protein: { min: 1, max: 1000, label: "Protein" },
  carbs: { min: 1, max: 2000, label: "Carbs" },
  fat: { min: 1, max: 500, label: "Fat" },
} as const;

export function parseOptionalNumber(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

export function formFromUser(user: SettingsUser): ProfileForm {
  return {
    name: user.name ?? "",
    age: user.age != null ? String(user.age) : "",
    weight: user.weight != null ? String(user.weight) : "",
    height: user.height != null ? String(user.height) : "",
    sex: user.sex ?? "",
    activityLevel: user.activityLevel ?? "",
    goals: splitList(user.goals),
    dietPreference: splitList(user.diet_preference),
  };
}

export function payloadFromForm(form: ProfileForm): ProfilePayload {
  return {
    name: form.name.trim() || null,
    age: parseOptionalNumber(form.age),
    weight: parseOptionalNumber(form.weight),
    height: parseOptionalNumber(form.height),
    sex: form.sex || null,
    activityLevel: form.activityLevel || null,
    goals: joinList(form.goals),
    diet_preference: joinList(form.dietPreference),
  };
}

export function validateForm(form: ProfileForm): string | null {
  if (form.name.trim().length > 80) {
    return "Name must be 80 characters or fewer.";
  }
  const age = form.age.trim();
  if (age !== "") {
    const value = Number(age);
    if (!/^\d+$/.test(age) || value < 1 || value > 120) {
      return "Age must be a whole number between 1 and 120.";
    }
  }
  const weight = form.weight.trim();
  if (weight !== "") {
    const value = Number(weight);
    if (!Number.isFinite(value) || value < 1 || value > 500) {
      return "Weight must be between 1 and 500 kg.";
    }
  }
  const height = form.height.trim();
  if (height !== "") {
    const value = Number(height);
    if (!Number.isFinite(value) || value < 50 || value > 300) {
      return "Height must be between 50 and 300 cm.";
    }
  }
  return null;
}

export function buildTargetPreview(
  form: ProfileForm,
  options: { latestWeight?: number | null } = {},
) {
  const profileWeight = parseOptionalNumber(form.weight);
  const positiveProfileWeight =
    profileWeight != null && profileWeight > 0 ? profileWeight : null;
  const latestWeight =
    typeof options.latestWeight === "number" &&
    Number.isFinite(options.latestWeight) &&
    options.latestWeight > 0
      ? options.latestWeight
      : null;
  const targetWeight = latestWeight ?? positiveProfileWeight;
  const previewTargets = computeTargets({
    age: parseOptionalNumber(form.age),
    weight: targetWeight,
    height: parseOptionalNumber(form.height),
    sex: form.sex || null,
    activityLevel: form.activityLevel || null,
    goals: joinList(form.goals),
  });
  const previewHeight = parseOptionalNumber(form.height);
  const hasCompleteMetrics =
    (parseOptionalNumber(form.age) ?? 0) > 0 &&
    (targetWeight ?? 0) > 0 &&
    (previewHeight ?? 0) > 0;
  const bmi =
    targetWeight && previewHeight && previewHeight >= 50
      ? targetWeight / Math.pow(previewHeight / 100, 2)
      : null;
  return {
    previewTargets,
    previewWeight: targetWeight,
    // Latest weigh-in wins over profile weight, matching dashboard targets.
    usingLatestWeighIn: latestWeight != null,
    bmi,
    hasCompleteMetrics,
  };
}

export function hasSavedCustomTargets(user: SettingsUser): boolean {
  return (
    user.targetCalories != null &&
    user.targetProtein != null &&
    user.targetCarbs != null &&
    user.targetFat != null
  );
}

export function targetsPayloadFromUser(user: SettingsUser): TargetsPayload {
  if (!hasSavedCustomTargets(user)) {
    return {
      targetCalories: null,
      targetProtein: null,
      targetCarbs: null,
      targetFat: null,
    };
  }
  return {
    targetCalories: user.targetCalories,
    targetProtein: user.targetProtein,
    targetCarbs: user.targetCarbs,
    targetFat: user.targetFat,
  };
}

export function targetsFormFromUser(
  user: SettingsUser,
  recommended: MacroTargets,
): TargetsForm {
  if (hasSavedCustomTargets(user)) {
    return {
      mode: "custom",
      calories: String(user.targetCalories),
      protein: String(user.targetProtein),
      carbs: String(user.targetCarbs),
      fat: String(user.targetFat),
    };
  }
  return {
    mode: "recommended",
    calories: String(recommended.calories),
    protein: String(recommended.protein),
    carbs: String(recommended.carbs),
    fat: String(recommended.fat),
  };
}

export function targetsPayloadFromForm(form: TargetsForm): TargetsPayload {
  if (form.mode === "recommended") {
    return {
      targetCalories: null,
      targetProtein: null,
      targetCarbs: null,
      targetFat: null,
    };
  }
  return {
    targetCalories: parseOptionalNumber(form.calories),
    targetProtein: parseOptionalNumber(form.protein),
    targetCarbs: parseOptionalNumber(form.carbs),
    targetFat: parseOptionalNumber(form.fat),
  };
}

export function validateTargetsForm(form: TargetsForm): string | null {
  if (form.mode === "recommended") return null;
  const checks: Array<{ key: keyof typeof TARGET_LIMITS; value: string }> = [
    { key: "calories", value: form.calories },
    { key: "protein", value: form.protein },
    { key: "carbs", value: form.carbs },
    { key: "fat", value: form.fat },
  ];
  for (const check of checks) {
    const limits = TARGET_LIMITS[check.key];
    const raw = check.value.trim();
    if (!raw) {
      return `${limits.label} target is required.`;
    }
    if (!/^\d+$/.test(raw)) {
      return `${limits.label} target must be a whole number.`;
    }
    const value = Number(raw);
    if (value < limits.min || value > limits.max) {
      return `${limits.label} target must be between ${limits.min} and ${limits.max}.`;
    }
  }
  return null;
}

export function activeTargetsFromForm(
  form: TargetsForm,
  recommended: MacroTargets,
): MacroTargets {
  if (form.mode === "recommended" || validateTargetsForm(form)) {
    return recommended;
  }
  return {
    calories: Number(form.calories),
    protein: Number(form.protein),
    carbs: Number(form.carbs),
    fat: Number(form.fat),
  };
}
