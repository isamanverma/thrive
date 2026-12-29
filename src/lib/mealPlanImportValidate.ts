import type { MacroSnapshot, Slot } from "@/lib/mealEntry";

import {
  IMPORT_DAY_LABELS,
  IMPORT_MEAL_SLOTS,
  MAX_IMPORT_ASSUMPTIONS,
  MAX_IMPORT_INGREDIENT_AMOUNT,
  MAX_IMPORT_INGREDIENT_CALORIES,
  MAX_IMPORT_INGREDIENT_NAME,
  MAX_IMPORT_INGREDIENT_UNIT,
  MAX_IMPORT_INGREDIENTS,
  MAX_IMPORT_MACRO,
  MAX_IMPORT_MEALS_PER_DAY,
  MAX_IMPORT_TITLE_LENGTH,
  type ImportedAssumption,
  type ImportedDay,
  type ImportedIngredient,
  type ImportedMeal,
  type ParsedImportPlan,
} from "./mealPlanImportSchema";

export type MealPlanValidationResult =
  | { ok: true; plan: ParsedImportPlan; issues: [] }
  | { ok: false; plan: null; issues: string[] };

const PLAN_NAME_KEYS = ["planName", "days"] as const;
const DAY_KEYS = ["label", "meals"] as const;
const MEAL_KEYS = ["slot", "title", "ingredients", "macros", "assumptions"] as const;
const INGREDIENT_KEYS = ["name", "amount", "unit", "calories"] as const;
const MACRO_KEYS = ["calories", "protein", "carbs", "fat"] as const;
const ASSUMPTION_KEYS = ["label", "value", "confidence"] as const;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function checkKeys(
  value: Record<string, unknown>,
  allowed: readonly string[],
  path: string,
  issues: string[],
): void {
  for (const key of Object.keys(value)) {
    if (!allowed.includes(key)) {
      issues.push(`${path}: unexpected property "${key}".`);
    }
  }
}

function parseIngredients(
  raw: unknown,
  mealPath: string,
  issues: string[],
): ImportedIngredient[] | null {
  if (!Array.isArray(raw) || raw.length === 0) {
    issues.push(`${mealPath}: ingredients must be a non-empty array.`);
    return null;
  }
  if (raw.length > MAX_IMPORT_INGREDIENTS) {
    issues.push(
      `${mealPath}: ingredients must contain at most ${MAX_IMPORT_INGREDIENTS} items.`,
    );
    return null;
  }

  const before = issues.length;
  const parsed: ImportedIngredient[] = [];

  raw.forEach((rawIngredient, index) => {
    const path = `${mealPath} · ingredient ${index + 1}`;
    if (!isPlainObject(rawIngredient)) {
      issues.push(
        `${path}: must be an object with name, amount, unit and calories.`,
      );
      return;
    }
    checkKeys(rawIngredient, INGREDIENT_KEYS, path, issues);

    let name = "";
    if (
      typeof rawIngredient.name !== "string" ||
      !rawIngredient.name.trim()
    ) {
      issues.push(`${path}.name: required non-empty string.`);
    } else {
      name = rawIngredient.name.trim();
      if (name.length > MAX_IMPORT_INGREDIENT_NAME) {
        issues.push(
          `${path}.name: must be ${MAX_IMPORT_INGREDIENT_NAME} characters or fewer.`,
        );
      }
    }

    let amount = 0;
    if (
      !isFiniteNumber(rawIngredient.amount) ||
      rawIngredient.amount < 0 ||
      rawIngredient.amount > MAX_IMPORT_INGREDIENT_AMOUNT
    ) {
      issues.push(
        `${path}.amount: required non-negative number (plain number, not a string).`,
      );
    } else {
      amount = rawIngredient.amount;
    }

    let unit = "";
    if (typeof rawIngredient.unit !== "string" || !rawIngredient.unit.trim()) {
      issues.push(`${path}.unit: required non-empty string.`);
    } else {
      unit = rawIngredient.unit.trim();
      if (unit.length > MAX_IMPORT_INGREDIENT_UNIT) {
        issues.push(
          `${path}.unit: must be ${MAX_IMPORT_INGREDIENT_UNIT} characters or fewer.`,
        );
      }
    }

    let calories = 0;
    if (
      !isFiniteNumber(rawIngredient.calories) ||
      rawIngredient.calories < 0 ||
      rawIngredient.calories > MAX_IMPORT_INGREDIENT_CALORIES
    ) {
      issues.push(
        `${path}.calories: required non-negative number (plain number, not a string).`,
      );
    } else {
      calories = rawIngredient.calories;
    }

    parsed.push({
      name,
      amount,
      unit,
      calories: Math.round(calories),
    });
  });

  return issues.length > before ? null : parsed;
}

function parseMacros(
  raw: unknown,
  mealPath: string,
  issues: string[],
): MacroSnapshot | null {
  if (!isPlainObject(raw)) {
    issues.push(
      `${mealPath}: macros must be an object with calories, protein, carbs and fat.`,
    );
    return null;
  }

  const path = `${mealPath} · macros`;
  const before = issues.length;
  checkKeys(raw, MACRO_KEYS, path, issues);
  const macros: MacroSnapshot = { calories: 0, protein: 0, carbs: 0, fat: 0 };

  for (const key of MACRO_KEYS) {
    const value = raw[key];
    if (!isFiniteNumber(value) || value < 0 || value > MAX_IMPORT_MACRO) {
      issues.push(
        `${path}.${key}: required non-negative number (plain number, not a string).`,
      );
    } else {
      macros[key] = Math.round(value);
    }
  }

  return issues.length > before ? null : macros;
}

function parseAssumptions(
  raw: unknown,
  mealPath: string,
  issues: string[],
): ImportedAssumption[] | null {
  if (!Array.isArray(raw)) {
    issues.push(
      `${mealPath}: assumptions must be an array of 1-${MAX_IMPORT_ASSUMPTIONS} items.`,
    );
    return null;
  }
  if (raw.length < 1 || raw.length > MAX_IMPORT_ASSUMPTIONS) {
    issues.push(
      `${mealPath}: assumptions must contain 1-${MAX_IMPORT_ASSUMPTIONS} items; found ${raw.length}.`,
    );
    return null;
  }

  const before = issues.length;
  const parsed: ImportedAssumption[] = [];

  raw.forEach((rawAssumption, index) => {
    const path = `${mealPath} · assumption ${index + 1}`;
    if (!isPlainObject(rawAssumption)) {
      issues.push(
        `${path}: must be an object with label, value and confidence.`,
      );
      return;
    }
    checkKeys(rawAssumption, ASSUMPTION_KEYS, path, issues);

    let label = "";
    if (
      typeof rawAssumption.label !== "string" ||
      !rawAssumption.label.trim()
    ) {
      issues.push(`${path}.label: required non-empty string.`);
    } else {
      label = rawAssumption.label.trim();
      if (label.length > MAX_IMPORT_INGREDIENT_NAME) {
        issues.push(
          `${path}.label: must be ${MAX_IMPORT_INGREDIENT_NAME} characters or fewer.`,
        );
      }
    }

    let value = "";
    if (
      typeof rawAssumption.value !== "string" ||
      !rawAssumption.value.trim()
    ) {
      issues.push(`${path}.value: required non-empty string.`);
    } else {
      value = rawAssumption.value.trim();
      if (value.length > 300) {
        issues.push(`${path}.value: must be 300 characters or fewer.`);
      }
    }

    const confidence = rawAssumption.confidence;
    if (
      confidence !== "low" &&
      confidence !== "medium" &&
      confidence !== "high"
    ) {
      issues.push(
        `${path}.confidence: must be "low", "medium" or "high".`,
      );
    } else if (label && value) {
      parsed.push({ label, value, confidence });
    }
  });

  return issues.length > before ? null : parsed;
}

function parseMeals(
  rawMeals: unknown,
  dayLabel: string,
  dayPath: string,
  issues: string[],
): ImportedMeal[] {
  if (!Array.isArray(rawMeals)) {
    issues.push(`${dayPath}.meals: required array of meals.`);
    return [];
  }
  if (rawMeals.length === 0) {
    issues.push(`${dayPath}.meals: must contain at least one meal.`);
    return [];
  }
  if (rawMeals.length > MAX_IMPORT_MEALS_PER_DAY) {
    issues.push(
      `${dayPath}.meals: must contain at most ${MAX_IMPORT_MEALS_PER_DAY} meals (one per slot).`,
    );
  }

  const meals: ImportedMeal[] = [];
  const seenSlots = new Set<string>();

  rawMeals.forEach((rawMeal, index) => {
    const mealPath = `${dayLabel} · meal ${index + 1}`;
    if (!isPlainObject(rawMeal)) {
      issues.push(
        `${mealPath}: must be an object with slot, title, ingredients, macros and assumptions.`,
      );
      return;
    }
    checkKeys(rawMeal, MEAL_KEYS, mealPath, issues);

    let slot: Slot | null = null;
    if (
      typeof rawMeal.slot !== "string" ||
      !(IMPORT_MEAL_SLOTS as readonly string[]).includes(rawMeal.slot)
    ) {
      issues.push(
        `${mealPath}: slot must be one of breakfast, lunch, snack, dinner (lowercase).`,
      );
    } else {
      slot = rawMeal.slot as Slot;
      if (seenSlots.has(slot)) {
        issues.push(
          `${mealPath}: duplicate "${slot}" slot on ${dayLabel} — use each slot at most once per day.`,
        );
      }
      seenSlots.add(slot);
    }

    let title = "";
    if (typeof rawMeal.title !== "string" || !rawMeal.title.trim()) {
      issues.push(`${mealPath}: title must be a non-empty string.`);
    } else {
      title = rawMeal.title.trim();
      if (title.length > MAX_IMPORT_TITLE_LENGTH) {
        issues.push(
          `${mealPath}: title must be ${MAX_IMPORT_TITLE_LENGTH} characters or fewer.`,
        );
      }
    }

    const ingredients = parseIngredients(
      rawMeal.ingredients,
      `${mealPath} (${title || "untitled"})`,
      issues,
    );
    const macros = parseMacros(
      rawMeal.macros,
      `${mealPath} (${title || "untitled"})`,
      issues,
    );
    const assumptions = parseAssumptions(
      rawMeal.assumptions,
      `${mealPath} (${title || "untitled"})`,
      issues,
    );

    if (ingredients && macros) {
      const ingredientSum = ingredients.reduce(
        (sum, ingredient) => sum + ingredient.calories,
        0,
      );
      const ingredientTolerance = Math.max(30, macros.calories * 0.15);
      if (Math.abs(ingredientSum - macros.calories) > ingredientTolerance) {
        issues.push(
          `${mealPath} (${title}): ingredient calories sum to ${Math.round(ingredientSum)} kcal, which doesn't match macros.calories ${macros.calories} kcal.`,
        );
      }

      const derivedCalories =
        macros.protein * 4 + macros.carbs * 4 + macros.fat * 9;
      const macroTolerance = Math.max(40, macros.calories * 0.2);
      if (Math.abs(derivedCalories - macros.calories) > macroTolerance) {
        issues.push(
          `${mealPath} (${title}): macros (${macros.protein}g protein, ${macros.carbs}g carbs, ${macros.fat}g fat ≈ ${Math.round(derivedCalories)} kcal) don't match macros.calories ${macros.calories} kcal.`,
        );
      }
    }

    if (slot && title && ingredients && macros && assumptions) {
      meals.push({
        slot,
        title,
        ingredients,
        macros,
        assumptions,
      });
    }
  });

  return meals;
}

/**
 * Strict validator for the single canonical import schema produced by both
 * modes of the Meal Plan Generator prompt. Collects all issues it can find so
 * the paste step can show a useful checklist.
 */
export function validateMealPlanImport(
  value: unknown,
): MealPlanValidationResult {
  const issues: string[] = [];

  if (!isPlainObject(value)) {
    return {
      ok: false,
      plan: null,
      issues: ["Root must be a single JSON object with planName and days."],
    };
  }

  checkKeys(value, PLAN_NAME_KEYS, "Root", issues);

  let planName = "";
  if (typeof value.planName !== "string" || !value.planName.trim()) {
    issues.push("planName: required non-empty string.");
  } else {
    planName = value.planName.trim();
    if (planName.length > 120) {
      issues.push("planName: must be 120 characters or fewer.");
    }
  }

  if (!Array.isArray(value.days)) {
    issues.push("days: required array of 7 days (Monday to Sunday).");
    return { ok: false, plan: null, issues };
  }

  const dayCount = value.days.length;
  const isSingleDay = dayCount === 1;
  const isFullWeek = dayCount === IMPORT_DAY_LABELS.length;
  if (!isSingleDay && !isFullWeek) {
    issues.push(
      `days: must contain either 1 day or ${IMPORT_DAY_LABELS.length} days (Monday to Sunday); found ${dayCount}.`,
    );
  }

  const days: ImportedDay[] = [];
  value.days.slice(0, IMPORT_DAY_LABELS.length).forEach((rawDay, index) => {
    const expectedLabel = isFullWeek ? IMPORT_DAY_LABELS[index] : null;
    const dayPath = `days[${index}]`;
    if (!isPlainObject(rawDay)) {
      issues.push(`${dayPath}: must be an object with label and meals.`);
      return;
    }
    checkKeys(rawDay, DAY_KEYS, dayPath, issues);

    let label: string = expectedLabel ?? `Day ${index + 1}`;
    if (typeof rawDay.label !== "string" || !rawDay.label.trim()) {
      issues.push(
        expectedLabel
          ? `${dayPath}.label: required string "${expectedLabel}".`
          : `${dayPath}.label: required non-empty string.`,
      );
    } else {
      const trimmed = rawDay.label.trim();
      if (trimmed.length > 80) {
        issues.push(`${dayPath}.label: must be 80 characters or fewer.`);
      } else if (
        expectedLabel &&
        trimmed.toLowerCase() !== expectedLabel.toLowerCase()
      ) {
        issues.push(
          `${dayPath}.label: must be "${expectedLabel}" in Monday-to-Sunday order (found "${trimmed}").`,
        );
      } else if (expectedLabel) {
        label = expectedLabel;
      } else {
        const weekday = IMPORT_DAY_LABELS.find(
          (day) => day.toLowerCase() === trimmed.toLowerCase(),
        );
        label = weekday ?? trimmed;
      }
    }

    const meals = parseMeals(rawDay.meals, label, dayPath, issues);
    days.push({ label, meals });
  });

  if (issues.length > 0) {
    return { ok: false, plan: null, issues };
  }

  const mealCount = days.reduce((sum, day) => sum + day.meals.length, 0);
  return {
    ok: true,
    plan: { planName, days, mealCount },
    issues: [],
  };
}
