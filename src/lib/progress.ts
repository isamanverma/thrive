import type {
  ExercisePlan,
  MealEntry,
  Progress as ProgressRecord,
} from "../generated/prisma";
import {
  normalizeExerciseDay,
  type ExercisePlanItemWithCompletions,
} from "./exercisePlans";
import {
  summarizeExerciseDay,
  type ExerciseActivityView,
} from "./exerciseActivities";
import {
  addDays,
  dayOfWeek,
  formatDateKey,
  isDateKey,
  parseDateKey,
  todayDateKey,
} from "./mealDate";
import type { MacroSnapshot } from "./mealEntry";
import { computeMealStreak } from "./streak";

export const WEIGHT_MIN_KG = 1;
export const WEIGHT_MAX_KG = 500;
export const PROGRESS_NOTES_MAX = 500;
export const CONSISTENCY_DAYS = 30;

export class ProgressValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ProgressValidationError";
  }
}

export interface ProgressEntryView {
  id: string;
  date: string;
  weight: number | null;
  notes: string | null;
  caloriesConsumed: number | null;
  createdAt: string;
}

export interface ProgressWeightSummary {
  profileWeight: number | null;
  startWeight: number | null;
  latestWeight: number | null;
  change: number | null;
  minWeight: number | null;
  maxWeight: number | null;
  logCount: number;
  goalLabel: string | null;
  latestLogDate: string | null;
}

export interface ProgressNutritionSummary {
  date: string;
  caloriesConsumed: number;
  caloriesTarget: number;
  /** Planned calories shown separately; never included in caloriesConsumed. */
  plannedCalories: number;
  macros: MacroSnapshot;
  targets: MacroSnapshot;
  mealCount: number;
  completedMealCount: number;
}

export interface ProgressConsistencyDay {
  date: string;
  active: boolean;
}

export interface ProgressConsistencySummary {
  activeDays: number;
  totalDays: number;
  streakDays: number;
  days: ProgressConsistencyDay[];
}

export interface ProgressWorkoutSummary {
  planId: string | null;
  planName: string | null;
  completed: number;
  total: number;
  remaining: number;
  progress: number;
  todayDayOfWeek: number;
  todayCompleted: number;
  todayTotal: number;
  activitiesLogged: number;
  activityMinutes: number;
  skipped: number;
  todayActivities: number;
  todayActivityMinutes: number;
  todaySkipped: number;
}

export interface ProgressMilestone {
  id: "streak" | "weight_change" | "weigh_ins";
  title: string;
  description: string;
  earned: boolean;
}

export interface ProgressOverview {
  range: { from: string; to: string; days: number };
  entries: ProgressEntryView[];
  weight: ProgressWeightSummary;
  nutrition: ProgressNutritionSummary;
  consistency: ProgressConsistencySummary;
  workouts: ProgressWorkoutSummary;
  activities: ExerciseActivityView[];
  milestones: ProgressMilestone[];
}

export interface WeightEntryInput {
  date: string;
  weight: number;
  notes: string | null;
}

export interface WeightPatchInput {
  date?: string;
  weight?: number;
  notes?: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function parseWeightValue(value: unknown): number {
  if (
    !isFiniteNumber(value) ||
    value < WEIGHT_MIN_KG ||
    value > WEIGHT_MAX_KG
  ) {
    throw new ProgressValidationError(
      `weight must be between ${WEIGHT_MIN_KG} and ${WEIGHT_MAX_KG} kg`,
    );
  }
  return Math.round(value * 100) / 100;
}

function parseNotesValue(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== "string") {
    throw new ProgressValidationError("notes must be a string or null");
  }
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.length > PROGRESS_NOTES_MAX) {
    throw new ProgressValidationError(
      `notes must be ${PROGRESS_NOTES_MAX} characters or fewer`,
    );
  }
  return trimmed;
}

function parseDateKeyValue(value: unknown): string {
  if (typeof value !== "string" || !isDateKey(value)) {
    throw new ProgressValidationError("date must be YYYY-MM-DD");
  }
  return value;
}

export function parseWeightEntryInput(body: unknown): WeightEntryInput {
  if (!isRecord(body)) {
    throw new ProgressValidationError("Request body must be an object");
  }
  const date =
    body.date === undefined || body.date === null || body.date === ""
      ? todayDateKey()
      : parseDateKeyValue(body.date);
  return {
    date,
    weight: parseWeightValue(body.weight),
    notes: parseNotesValue(body.notes),
  };
}

export function parseWeightPatchInput(body: unknown): WeightPatchInput {
  if (!isRecord(body)) {
    throw new ProgressValidationError("Request body must be an object");
  }
  const patch: WeightPatchInput = {};
  if (Object.prototype.hasOwnProperty.call(body, "date")) {
    patch.date = parseDateKeyValue(body.date);
  }
  if (Object.prototype.hasOwnProperty.call(body, "weight")) {
    patch.weight = parseWeightValue(body.weight);
  }
  if (Object.prototype.hasOwnProperty.call(body, "notes")) {
    patch.notes = parseNotesValue(body.notes);
  }
  if (Object.keys(patch).length === 0) {
    throw new ProgressValidationError("No valid fields to update");
  }
  return patch;
}

export function toProgressEntryView(row: ProgressRecord): ProgressEntryView {
  return {
    id: row.id,
    date: formatDateKey(row.date),
    weight: row.weight ?? null,
    notes: row.notes ?? null,
    caloriesConsumed: row.caloriesConsumed ?? null,
    createdAt: row.createdAt.toISOString(),
  };
}

function roundWeight(value: number): number {
  return Math.round(value * 100) / 100;
}

export function summarizeWeight(
  entries: ProgressEntryView[],
  profileWeight: number | null,
  goalLabel: string | null,
): ProgressWeightSummary {
  const weighted = entries
    .filter(
      (entry): entry is ProgressEntryView & { weight: number } =>
        typeof entry.weight === "number" && Number.isFinite(entry.weight),
    )
    .sort((a, b) => a.date.localeCompare(b.date));
  const values = weighted.map((entry) => entry.weight);
  const startWeight = values.length > 0 ? values[0] : null;
  const latestWeight = values.length > 0 ? values[values.length - 1] : null;
  const change =
    startWeight !== null && latestWeight !== null
      ? roundWeight(latestWeight - startWeight)
      : null;

  return {
    profileWeight,
    startWeight,
    latestWeight,
    change,
    minWeight: values.length > 0 ? Math.min(...values) : null,
    maxWeight: values.length > 0 ? Math.max(...values) : null,
    logCount: weighted.length,
    goalLabel,
    latestLogDate:
      weighted.length > 0 ? weighted[weighted.length - 1].date : null,
  };
}

function readMacros(value: unknown): MacroSnapshot {
  const record = isRecord(value) ? value : {};
  const read = (key: string) =>
    typeof record[key] === "number" && Number.isFinite(record[key])
      ? (record[key] as number)
      : 0;
  return {
    calories: read("calories"),
    protein: read("protein"),
    carbs: read("carbs"),
    fat: read("fat"),
  };
}

export function summarizeNutrition(
  todayKey: string,
  todayEntries: Array<Pick<MealEntry, "completed" | "macros">>,
  targets: MacroSnapshot,
): ProgressNutritionSummary {
  const completed = todayEntries.filter((entry) => entry.completed);
  const macros = completed.reduce<MacroSnapshot>(
    (sum, entry) => {
      const entryMacros = readMacros(entry.macros);
      return {
        calories: sum.calories + entryMacros.calories,
        protein: sum.protein + entryMacros.protein,
        carbs: sum.carbs + entryMacros.carbs,
        fat: sum.fat + entryMacros.fat,
      };
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );
  const plannedCalories = Math.round(
    todayEntries
      .filter((entry) => !entry.completed)
      .reduce(
        (sum, entry) => sum + readMacros(entry.macros).calories,
        0,
      ),
  );

  return {
    date: todayKey,
    caloriesConsumed: Math.round(macros.calories),
    caloriesTarget: targets.calories,
    plannedCalories,
    macros: {
      calories: Math.round(macros.calories),
      protein: Math.round(macros.protein),
      carbs: Math.round(macros.carbs),
      fat: Math.round(macros.fat),
    },
    targets,
    mealCount: todayEntries.length,
    completedMealCount: completed.length,
  };
}

export function buildConsistencySummary(
  todayKey: string,
  activeDates: Set<string>,
  streakDates: Set<string>,
): ProgressConsistencySummary {
  const days = Array.from({ length: CONSISTENCY_DAYS }, (_, index) => {
    const date = addDays(todayKey, -(CONSISTENCY_DAYS - 1 - index));
    return { date, active: activeDates.has(date) };
  });
  return {
    activeDays: days.filter((day) => day.active).length,
    totalDays: CONSISTENCY_DAYS,
    streakDays: computeMealStreak(streakDates, todayKey),
    days,
  };
}

export type ActiveExercisePlan = ExercisePlan & {
  items: ExercisePlanItemWithCompletions[];
};

function scheduledItemCountForDay(
  items: ExercisePlanItemWithCompletions[],
  dateKey: string,
): number {
  const dayIndex = (dayOfWeek(dateKey) + 6) % 7;
  return items.filter(
    (item) => normalizeExerciseDay(item.dayOfWeek) === dayIndex,
  ).length;
}

/** Count scheduled exercise occurrences for plan items between fromKey and toKey. */
export function countScheduledOccurrences(
  items: ExercisePlanItemWithCompletions[],
  fromKey: string,
  toKey: string,
): number {
  if (items.length === 0 || fromKey > toKey) return 0;
  let total = 0;
  let cursor = fromKey;
  while (cursor <= toKey) {
    total += scheduledItemCountForDay(items, cursor);
    cursor = addDays(cursor, 1);
  }
  return total;
}

/** Count completions that fall on an item's scheduled weekday in the range. */
export function countScheduledCompletions(
  items: ExercisePlanItemWithCompletions[],
  fromKey: string,
  toKey: string,
): number {
  let completed = 0;
  for (const item of items) {
    const scheduledDay = normalizeExerciseDay(item.dayOfWeek);
    for (const completion of item.completions ?? []) {
      if (typeof completion.date !== "string") continue;
      if (completion.date < fromKey || completion.date > toKey) continue;
      const completionDay = (dayOfWeek(completion.date) + 6) % 7;
      if (completionDay === scheduledDay) completed += 1;
    }
  }
  return completed;
}

export function summarizeWorkouts(
  activePlan: ActiveExercisePlan | null,
  todayKey: string,
  fromKey: string = addDays(todayKey, -6),
  activities: ExerciseActivityView[] = [],
): ProgressWorkoutSummary {
  const todayIndex = (dayOfWeek(todayKey) + 6) % 7;
  const items = activePlan?.items ?? [];
  let completed = 0;
  let total = 0;
  let skipped = 0;
  let activitiesLogged = 0;
  let activityMinutes = 0;
  let todayCompleted = 0;
  let todayTotal = 0;
  let todaySkipped = 0;
  let todayActivities = 0;
  let todayActivityMinutes = 0;

  let cursor = fromKey;
  while (cursor <= todayKey) {
    const dayIndex = (dayOfWeek(cursor) + 6) % 7;
    const dayItems = items
      .filter((item) => normalizeExerciseDay(item.dayOfWeek) === dayIndex)
      .map((item) => ({
        completed: (item.completions ?? []).some(
          (completion) => completion.date === cursor,
        ),
        durationMinutes: item.durationMinutes ?? null,
      }));
    const dayActivities = activities.filter(
      (activity) => activity.date === cursor,
    );
    const summary = summarizeExerciseDay(dayItems, dayActivities);
    completed += summary.completedTotal;
    total += summary.requiredTotal;
    skipped += summary.skippedCount;
    activitiesLogged += summary.activityCount;
    activityMinutes += summary.loggedMinutes;
    if (cursor === todayKey) {
      todayCompleted = summary.completedTotal;
      todayTotal = summary.requiredTotal;
      todaySkipped = summary.skippedCount;
      todayActivities = summary.activityCount;
      todayActivityMinutes = summary.loggedMinutes;
    }
    cursor = addDays(cursor, 1);
  }

  const remaining = Math.max(0, total - completed);
  const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

  return {
    planId: activePlan?.id ?? null,
    planName: activePlan?.name ?? null,
    completed,
    total,
    remaining,
    progress,
    todayDayOfWeek: todayIndex,
    todayCompleted,
    todayTotal,
    activitiesLogged,
    activityMinutes,
    skipped,
    todayActivities,
    todayActivityMinutes,
    todaySkipped,
  };
}

export function buildMilestones(
  weight: ProgressWeightSummary,
  consistency: ProgressConsistencySummary,
): ProgressMilestone[] {
  const streakEarned = consistency.streakDays >= 7;
  const changeAbs = Math.abs(weight.change ?? 0);
  const changeEarned = weight.change !== null && changeAbs >= 2;
  const weighInsEarned = weight.logCount >= 5;

  return [
    {
      id: "streak",
      title: "7-Day Streak",
      description: streakEarned
        ? `You've logged meals ${consistency.streakDays} days in a row.`
        : `${consistency.streakDays} of 7 days toward a meal-logging streak.`,
      earned: streakEarned,
    },
    {
      id: "weight_change",
      title: "2 kg Milestone",
      description:
        weight.change === null
          ? "Log at least two weigh-ins to start tracking change."
          : changeEarned
            ? `${changeAbs.toFixed(1)} kg ${weight.change < 0 ? "down" : "up"} since your first weigh-in.`
            : `${changeAbs.toFixed(1)} kg of 2 kg change since your first weigh-in.`,
      earned: changeEarned,
    },
    {
      id: "weigh_ins",
      title: "5 Weigh-ins",
      description: `${Math.min(weight.logCount, 5)} of 5 weigh-ins logged.`,
      earned: weighInsEarned,
    },
  ];
}

export function buildProgressOverview(params: {
  todayKey: string;
  days: number;
  progressRows: ProgressRecord[];
  mealEntries: Array<Pick<MealEntry, "date" | "completed" | "macros">>;
  activePlan: ActiveExercisePlan | null;
  activities?: ExerciseActivityView[];
  targets: MacroSnapshot;
  profileWeight: number | null;
  goalLabel: string | null;
}): ProgressOverview {
  const {
    todayKey,
    days,
    progressRows,
    mealEntries,
    activePlan,
    activities = [],
    targets,
    profileWeight,
    goalLabel,
  } = params;

  const entries = progressRows.map(toProgressEntryView);
  const weight = summarizeWeight(entries, profileWeight, goalLabel);

  const todayEntries = mealEntries.filter((entry) => entry.date === todayKey);
  const nutrition = summarizeNutrition(todayKey, todayEntries, targets);

  const activeDates = new Set<string>();
  const streakDates = new Set<string>();
  for (const entry of mealEntries) {
    if (!entry.completed) continue;
    activeDates.add(entry.date);
    streakDates.add(entry.date);
  }
  for (const entry of entries) {
    activeDates.add(entry.date);
  }
  for (const item of activePlan?.items ?? []) {
    for (const completion of item.completions ?? []) {
      if (typeof completion.date === "string") {
        activeDates.add(completion.date);
      }
    }
  }
  for (const activity of activities) {
    activeDates.add(activity.date);
  }
  const from = addDays(todayKey, -(days - 1));
  const workouts = summarizeWorkouts(activePlan, todayKey, from, activities);
  const consistency = buildConsistencySummary(
    todayKey,
    activeDates,
    streakDates,
  );
  const milestones = buildMilestones(weight, consistency);

  return {
    range: { from, to: todayKey, days },
    entries,
    weight,
    nutrition,
    consistency,
    workouts,
    activities: [...activities].sort(
      (a, b) =>
        b.date.localeCompare(a.date) ||
        b.createdAt.localeCompare(a.createdAt),
    ),
    milestones,
  };
}

/** Convert a progress date key into the UTC-midnight Date used for storage. */
export function progressDateToStorageDate(dateKey: string): Date {
  return parseDateKey(dateKey);
}
