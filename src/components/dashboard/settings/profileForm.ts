import { joinList, splitList } from "@/lib/profileOptions";
import { computeTargets } from "@/lib/nutritionTargets";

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

export function buildTargetPreview(form: ProfileForm) {
  const previewTargets = computeTargets({
    age: parseOptionalNumber(form.age),
    weight: parseOptionalNumber(form.weight),
    height: parseOptionalNumber(form.height),
    sex: form.sex || null,
    activityLevel: form.activityLevel || null,
    goals: joinList(form.goals),
  });
  const previewWeight = parseOptionalNumber(form.weight);
  const previewHeight = parseOptionalNumber(form.height);
  const hasCompleteMetrics =
    (parseOptionalNumber(form.age) ?? 0) > 0 &&
    (previewWeight ?? 0) > 0 &&
    (previewHeight ?? 0) > 0;
  const bmi =
    previewWeight && previewHeight && previewHeight >= 50
      ? previewWeight / Math.pow(previewHeight / 100, 2)
      : null;
  return { previewTargets, previewWeight, bmi, hasCompleteMetrics };
}
