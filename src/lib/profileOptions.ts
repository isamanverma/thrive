export const ACTIVITY_LEVELS = [
  "Sedentary",
  "Lightly Active",
  "Moderately Active",
  "Very Active",
  "Athlete",
] as const;

export const FITNESS_GOALS = [
  "Lose Weight",
  "Build Muscle",
  "Improve Endurance",
  "Stay Healthy",
  "Gain Strength",
  "Improve Flexibility",
] as const;

export const DIET_PREFERENCES = [
  "None",
  "Vegetarian",
  "Vegan",
  "Pescatarian",
  "Keto",
  "Paleo",
  "Gluten-Free",
] as const;

export const SEX_OPTIONS = ["Male", "Female", "Other"] as const;

export const WEEK_START_DAYS = [
  { value: 0, label: "Sunday" },
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
  { value: 6, label: "Saturday" },
] as const;

export const THEME_OPTIONS = ["light", "dark", "system"] as const;

export const MEAL_SLOT_OPTIONS = [
  "breakfast",
  "lunch",
  "snack",
  "dinner",
] as const;

export const MEAL_SLOT_LABELS: Record<MealSlotOption, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  snack: "Snack",
  dinner: "Dinner",
};

export type ActivityLevel = (typeof ACTIVITY_LEVELS)[number];
export type FitnessGoal = (typeof FITNESS_GOALS)[number];
export type DietPreference = (typeof DIET_PREFERENCES)[number];
export type SexOption = (typeof SEX_OPTIONS)[number];
export type ThemeOption = (typeof THEME_OPTIONS)[number];
export type MealSlotOption = (typeof MEAL_SLOT_OPTIONS)[number];

export function splitList(value?: string | null): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function joinList(values: string[]): string | null {
  const cleaned = Array.from(new Set(values.map((value) => value.trim()).filter(Boolean)));
  return cleaned.length > 0 ? cleaned.join(", ") : null;
}

export function isThemeOption(value: unknown): value is ThemeOption {
  return (
    typeof value === "string" &&
    (THEME_OPTIONS as readonly string[]).includes(value)
  );
}

export function isMealSlotOption(value: unknown): value is MealSlotOption {
  return (
    typeof value === "string" &&
    (MEAL_SLOT_OPTIONS as readonly string[]).includes(value)
  );
}

/** Canonical order, deduped; accepts an array or comma-separated string. */
export function parseMealSlots(value: unknown): MealSlotOption[] {
  const raw = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(",").map((item) => item.trim())
      : [];
  const selected = new Set(raw.filter(isMealSlotOption));
  return MEAL_SLOT_OPTIONS.filter((slot) => selected.has(slot));
}

/** Always returns at least one slot (falls back to all four). */
export function normalizeMealSlots(value: unknown): MealSlotOption[] {
  const parsed = parseMealSlots(value);
  return parsed.length > 0 ? parsed : [...MEAL_SLOT_OPTIONS];
}
