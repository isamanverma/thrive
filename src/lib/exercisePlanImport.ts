import {
  DAY_NAMES,
  EXERCISE_CATEGORIES,
  EXERCISE_DIFFICULTIES,
  EXERCISE_FOCUS_TYPES,
  type ExerciseCategory,
  type ExerciseDifficulty,
  type ExerciseFocus,
  type ExercisePlanDraft,
  type ExercisePlanItemDraft,
} from "./exercisePlans";

export class ExercisePlanImportError extends Error {
  issues: string[];

  constructor(issues: string[]) {
    super(issues[0] ?? "Invalid exercise plan JSON.");
    this.name = "ExercisePlanImportError";
    this.issues = issues;
  }
}

export interface ParsedExercisePlanImport {
  plans: ExercisePlanDraft[];
  totalPlans: number;
  totalItems: number;
}

const MAX_IMPORT_PLANS = 10;
const MAX_ITEMS_PER_PLAN = 50;
const EXERCISE_ID_RE = /^\d{4}$/;
const DAY_ALIASES: Record<string, number> = {
  mon: 0,
  monday: 0,
  tue: 1,
  tues: 1,
  tuesday: 1,
  wed: 2,
  wednesday: 2,
  thu: 3,
  thur: 3,
  thurs: 3,
  thursday: 3,
  fri: 4,
  friday: 4,
  sat: 5,
  saturday: 5,
  sun: 6,
  sunday: 6,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseOptionalInt(
  raw: unknown,
  field: string,
  min: number,
  max: number,
  path: string,
  issues: string[],
): number | null {
  if (raw === undefined || raw === null || raw === "") return null;
  if (
    typeof raw !== "number" ||
    !Number.isInteger(raw) ||
    raw < min ||
    raw > max
  ) {
    issues.push(`${path}.${field} must be a whole number between ${min} and ${max}.`);
    return null;
  }
  return raw;
}

function parseDay(raw: unknown, path: string, issues: string[]): number {
  if (typeof raw === "number" && Number.isInteger(raw) && raw >= 0 && raw <= 6) {
    return raw;
  }
  if (typeof raw === "string") {
    const trimmed = raw.trim().toLowerCase();
    if (/^[0-6]$/.test(trimmed)) return Number(trimmed);
    const mapped = DAY_ALIASES[trimmed];
    if (mapped !== undefined) return mapped;
  }
  issues.push(
    `${path}.dayOfWeek must be 0-6 (Monday-Sunday) or a weekday name like "Monday".`,
  );
  return 0;
}

function parseFocus(raw: unknown, path: string, issues: string[]): ExerciseFocus {
  if (raw === undefined || raw === null || raw === "") return "Strength";
  if (typeof raw !== "string") {
    issues.push(`${path}.focus must be one of: ${EXERCISE_FOCUS_TYPES.join(", ")}.`);
    return "Strength";
  }
  const normalized = raw.trim().toLowerCase();
  const aliases: Record<string, ExerciseFocus> = {
    hiit: "High Intensity",
    "high-intensity": "High Intensity",
    "high intensity": "High Intensity",
    mobility: "Flexibility",
    stretching: "Flexibility",
  };
  const match =
    EXERCISE_FOCUS_TYPES.find((value) => value.toLowerCase() === normalized) ??
    aliases[normalized];
  if (match) return match;
  if (/cardio|endurance|conditioning|aerobic/.test(normalized)) {
    return "Cardio";
  }
  if (/flex|mobility|stretch|yoga|recovery/.test(normalized)) {
    return "Flexibility";
  }
  if (/hiit|high.?intensity|athletic|fat.?loss|weight.?loss/.test(normalized)) {
    return "High Intensity";
  }
  // Goals like "Muscle Building" or "Strength Development" map to Strength.
  return "Strength";
}

function parseDifficulty(
  raw: unknown,
  path: string,
  issues: string[],
): ExerciseDifficulty {
  if (raw === undefined || raw === null || raw === "") return "All Levels";
  if (typeof raw !== "string") {
    issues.push(
      `${path}.difficulty must be one of: ${EXERCISE_DIFFICULTIES.join(", ")}.`,
    );
    return "All Levels";
  }
  const normalized = raw.trim().toLowerCase();
  const match = EXERCISE_DIFFICULTIES.find(
    (value) => value.toLowerCase() === normalized,
  );
  if (!match) {
    issues.push(
      `${path}.difficulty must be one of: ${EXERCISE_DIFFICULTIES.join(", ")}.`,
    );
    return "All Levels";
  }
  return match;
}

function parseCategory(
  raw: unknown,
  path: string,
  issues: string[],
): ExerciseCategory {
  if (raw === undefined || raw === null || raw === "") return "strength";
  if (typeof raw !== "string") {
    issues.push(
      `${path}.category must be one of: ${EXERCISE_CATEGORIES.join(", ")}.`,
    );
    return "strength";
  }
  const normalized = raw.trim().toLowerCase();
  const match = EXERCISE_CATEGORIES.find((value) => value === normalized);
  if (!match) {
    issues.push(
      `${path}.category must be one of: ${EXERCISE_CATEGORIES.join(", ")}.`,
    );
    return "strength";
  }
  return match;
}

function parseOptionalText(
  raw: unknown,
  field: string,
  maxLength: number,
  path: string,
  issues: string[],
): string | null {
  if (raw === undefined || raw === null) return null;
  if (typeof raw !== "string") {
    issues.push(`${path}.${field} must be text or null.`);
    return null;
  }
  const trimmed = raw.trim();
  if (trimmed.length > maxLength) {
    issues.push(`${path}.${field} must be ${maxLength} characters or fewer.`);
    return null;
  }
  return trimmed || null;
}

function parsePlanItems(
  rawItems: unknown,
  planPath: string,
  issues: string[],
): ExercisePlanItemDraft[] {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    issues.push(
      `${planPath}.exercises must be a non-empty array of exercises.`,
    );
    return [];
  }
  if (rawItems.length > MAX_ITEMS_PER_PLAN) {
    issues.push(
      `${planPath}.exercises can contain at most ${MAX_ITEMS_PER_PLAN} exercises.`,
    );
  }
  const items: ExercisePlanItemDraft[] = [];
  const dayCounts = new Map<number, number>();

  rawItems.slice(0, MAX_ITEMS_PER_PLAN).forEach((rawItem, index) => {
    const itemPath = `${planPath}.exercises[${index}]`;
    if (!isRecord(rawItem)) {
      issues.push(`${itemPath} must be an object.`);
      return;
    }
    const rawName = rawItem.name;
    if (typeof rawName !== "string" || !rawName.trim()) {
      issues.push(`${itemPath}.name is required.`);
      return;
    }
    const name = rawName.trim();
    if (name.length > 120) {
      issues.push(`${itemPath}.name must be 120 characters or fewer.`);
    }

    const dayRaw = rawItem.dayOfWeek ?? rawItem.day;
    const dayOfWeek = parseDay(dayRaw, itemPath, issues);
    const order = dayCounts.get(dayOfWeek) ?? 0;
    dayCounts.set(dayOfWeek, order + 1);

    let exerciseId: string | null = null;
    if (rawItem.exerciseId !== undefined && rawItem.exerciseId !== null && rawItem.exerciseId !== "") {
      if (
        typeof rawItem.exerciseId !== "string" ||
        !EXERCISE_ID_RE.test(rawItem.exerciseId.trim())
      ) {
        issues.push(`${itemPath}.exerciseId must be a 4-digit id or null.`);
      } else {
        exerciseId = rawItem.exerciseId.trim();
      }
    }

    const sets = parseOptionalInt(rawItem.sets, "sets", 1, 100, itemPath, issues);
    const reps = parseOptionalInt(rawItem.reps, "reps", 1, 200, itemPath, issues);
    const durationMinutes = parseOptionalInt(
      rawItem.durationMinutes ?? rawItem.minutes,
      "minutes",
      1,
      300,
      itemPath,
      issues,
    );
    const calories = parseOptionalInt(
      rawItem.calories,
      "calories",
      0,
      5000,
      itemPath,
      issues,
    );

    items.push({
      dayOfWeek,
      order,
      name,
      exerciseId,
      category: parseCategory(rawItem.category, itemPath, issues),
      muscleGroup: parseOptionalText(
        rawItem.muscleGroup,
        "muscleGroup",
        80,
        itemPath,
        issues,
      ),
      sets,
      reps,
      durationMinutes,
      calories,
      notes: parseOptionalText(rawItem.notes, "notes", 500, itemPath, issues),
    });
  });

  return items;
}

function parsePlan(
  raw: unknown,
  index: number,
  issues: string[],
): ExercisePlanDraft | null {
  const path = `plans[${index}]`;
  if (!isRecord(raw)) {
    issues.push(`${path} must be an object.`);
    return null;
  }
  const rawName = raw.name;
  if (typeof rawName !== "string" || !rawName.trim()) {
    issues.push(`${path}.name is required.`);
    return null;
  }
  const name = rawName.trim();
  if (name.length > 120) {
    issues.push(`${path}.name must be 120 characters or fewer.`);
  }

  const durationMinutes = parseOptionalInt(
    raw.durationMinutes ?? raw.duration ?? 30,
    "duration",
    1,
    300,
    path,
    issues,
  );
  const frequencyPerWeek = parseOptionalInt(
    raw.frequencyPerWeek ?? raw.frequency ?? 3,
    "frequency",
    1,
    7,
    path,
    issues,
  );
  const description = parseOptionalText(
    raw.description,
    "description",
    500,
    path,
    issues,
  );
  const items = parsePlanItems(
    raw.items ?? raw.exercises,
    path,
    issues,
  );
  if (items.length === 0) return null;

  return {
    name,
    focus: parseFocus(raw.focus, path, issues),
    difficulty: parseDifficulty(raw.difficulty, path, issues),
    durationMinutes: durationMinutes ?? 30,
    frequencyPerWeek: frequencyPerWeek ?? 3,
    description,
    isActive: false,
    items,
  };
}

export function parseExercisePlanImport(raw: string): ParsedExercisePlanImport {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new ExercisePlanImportError(["Paste exercise plan JSON first."]);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    throw new ExercisePlanImportError([
      "Invalid JSON. Check for missing quotes, commas, or brackets.",
    ]);
  }

  let rawPlans: unknown[];
  if (Array.isArray(parsed)) {
    rawPlans = parsed;
  } else if (isRecord(parsed)) {
    const container =
      parsed.plans ?? parsed.exercisePlans ?? parsed.exercise_plans;
    if (Array.isArray(container)) {
      rawPlans = container;
    } else if (isRecord(container)) {
      rawPlans = [container];
    } else if (
      typeof parsed.name === "string" ||
      Array.isArray(parsed.items) ||
      Array.isArray(parsed.exercises)
    ) {
      rawPlans = [parsed];
    } else {
      throw new ExercisePlanImportError([
        "Expected a plan object or a { \"plans\": [...] } array.",
      ]);
    }
  } else {
    throw new ExercisePlanImportError([
      "Expected a plan object or a { \"plans\": [...] } array.",
    ]);
  }

  if (rawPlans.length === 0) {
    throw new ExercisePlanImportError(["Add at least one exercise plan."]);
  }
  if (rawPlans.length > MAX_IMPORT_PLANS) {
    throw new ExercisePlanImportError([
      `At most ${MAX_IMPORT_PLANS} plans can be imported at once.`,
    ]);
  }

  const issues: string[] = [];
  const plans: ExercisePlanDraft[] = [];
  rawPlans.forEach((rawPlan, index) => {
    const plan = parsePlan(rawPlan, index, issues);
    if (plan) plans.push(plan);
  });

  if (issues.length > 0) {
    throw new ExercisePlanImportError(issues);
  }
  if (plans.length === 0) {
    throw new ExercisePlanImportError(["No valid exercise plans found."]);
  }

  return {
    plans,
    totalPlans: plans.length,
    totalItems: plans.reduce((sum, plan) => sum + plan.items.length, 0),
  };
}

export function describeImportedDay(dayOfWeek: number): string {
  return DAY_NAMES[dayOfWeek] ?? "";
}
