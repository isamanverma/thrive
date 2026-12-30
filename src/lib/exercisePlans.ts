import type { ExercisePlan, ExercisePlanItem } from "../generated/prisma";
import type { ExerciseSummary } from "./exerciseTypes";
import { addDays, dayOfWeek, isDateKey, todayDateKey } from "./mealDate";

export interface ExerciseCompletionLike {
  date: string;
  completedAt?: Date | string | null;
}

export type ExercisePlanItemWithCompletions = ExercisePlanItem & {
  completions?: ExerciseCompletionLike[];
};

export type ExercisePlanWithCompletions = ExercisePlan & {
  items: ExercisePlanItemWithCompletions[];
};

export interface PlanProgress {
  progress: number;
  itemCount: number;
  completedItemCount: number;
  completed: boolean;
}

/** Monday-based week (dayOfWeek 0 = Monday) containing the reference date. */
export function exerciseWeekKeys(referenceDateKey: string): {
  weekStartKey: string;
  weekEndKey: string;
  dateKeys: string[];
} {
  const mondayOffset = (dayOfWeek(referenceDateKey) + 6) % 7;
  const weekStartKey = addDays(referenceDateKey, -mondayOffset);
  const dateKeys = Array.from({ length: 7 }, (_, index) =>
    addDays(weekStartKey, index),
  );
  return { weekStartKey, weekEndKey: dateKeys[6], dateKeys };
}

export function normalizeExerciseDay(dayOfWeek: number): number {
  if (!Number.isInteger(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6) return 0;
  return dayOfWeek;
}

/** Scheduled date (YYYY-MM-DD) for a plan item in the week of referenceDateKey. */
export function scheduledDateForItemInWeek(
  referenceDateKey: string,
  dayOfWeek: number,
): string {
  return addDays(
    exerciseWeekKeys(referenceDateKey).weekStartKey,
    normalizeExerciseDay(dayOfWeek),
  );
}

export function isExerciseItemCompletedOnDate(
  item: Pick<ExercisePlanItemView, "completedDates">,
  dateKey: string,
): boolean {
  return item.completedDates?.includes(dateKey) ?? false;
}

export const EXERCISE_CATEGORIES = [
  "strength",
  "cardio",
  "flexibility",
  "hiit",
  "mobility",
] as const;
export type ExerciseCategory = (typeof EXERCISE_CATEGORIES)[number];

/** Hidden plan bucket for exercises added directly to the day/week schedule. */
export const STANDALONE_EXERCISE_PLAN_NAME = "Standalone exercises";
export const STANDALONE_EXERCISE_PLAN_DESCRIPTION =
  "Exercises added outside of plans.";

export function isStandaloneExercisePlan(plan: {
  name: string;
  description?: string | null;
}): boolean {
  return (
    plan.name === STANDALONE_EXERCISE_PLAN_NAME &&
    (plan.description ?? null) === STANDALONE_EXERCISE_PLAN_DESCRIPTION
  );
}

export const EXERCISE_FOCUS_TYPES = [
  "Strength",
  "Cardio",
  "Flexibility",
  "High Intensity",
] as const;
export type ExerciseFocus = (typeof EXERCISE_FOCUS_TYPES)[number];

export const EXERCISE_DIFFICULTIES = [
  "Beginner",
  "Intermediate",
  "Advanced",
  "All Levels",
] as const;
export type ExerciseDifficulty = (typeof EXERCISE_DIFFICULTIES)[number];

/** dayOfWeek is 0 = Monday ... 6 = Sunday. */
export const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
export const DAY_LABELS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

export function dayName(dayOfWeek: number): string {
  const index = Number.isInteger(dayOfWeek) ? dayOfWeek : 0;
  return DAY_NAMES[((index % 7) + 7) % 7];
}

export interface ExercisePlanItemView {
  id: string;
  planId: string;
  dayOfWeek: number;
  order: number;
  name: string;
  category: ExerciseCategory;
  muscleGroup: string | null;
  sets: number | null;
  reps: number | null;
  durationMinutes: number | null;
  calories: number | null;
  notes: string | null;
  exerciseId: string | null;
  /** Enriched from the local exercise catalog when `exerciseId` is set. */
  exercise: ExerciseSummary | null;
  completed: boolean;
  completedAt: string | null;
  /** Completion dates inside the Monday-based week of the reference date. */
  completedDates: string[];
}

export interface ExercisePlanView {
  id: string;
  name: string;
  focus: string;
  difficulty: string;
  durationMinutes: number;
  frequencyPerWeek: number;
  description: string | null;
  isActive: boolean;
  completed: boolean;
  progress: number;
  itemCount: number;
  completedItemCount: number;
  items: ExercisePlanItemView[];
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export interface ExercisePlanItemDraft {
  dayOfWeek: number;
  order?: number;
  name: string;
  exerciseId?: string | null;
  category?: ExerciseCategory;
  muscleGroup?: string | null;
  sets?: number | null;
  reps?: number | null;
  durationMinutes?: number | null;
  calories?: number | null;
  notes?: string | null;
}

export interface ExercisePlanDraft {
  name: string;
  focus: ExerciseFocus;
  difficulty: ExerciseDifficulty;
  durationMinutes: number;
  frequencyPerWeek: number;
  description?: string | null;
  isActive?: boolean;
  items: ExercisePlanItemDraft[];
}

export interface ExercisePlanPatchData {
  name?: string;
  focus?: ExerciseFocus;
  difficulty?: ExerciseDifficulty;
  durationMinutes?: number;
  frequencyPerWeek?: number;
  description?: string | null;
  isActive?: boolean;
  completed?: boolean;
  items?: ExercisePlanItemDraft[];
}

export type ExercisePlanPatch = Partial<{
  name: string;
  focus: ExerciseFocus;
  difficulty: ExerciseDifficulty;
  durationMinutes: number;
  frequencyPerWeek: number;
  description: string | null;
  isActive: boolean;
  completed: boolean;
  items: ExercisePlanItemDraft[];
}>;

export interface ExercisePlanItemPatchData {
  completed?: boolean;
  date?: string;
  name?: string;
  exerciseId?: string | null;
  dayOfWeek?: number;
  order?: number;
  sets?: number | null;
  reps?: number | null;
  durationMinutes?: number | null;
  notes?: string | null;
}

export type ExercisePlanItemPatch = Partial<{
  completed: boolean;
  date: string;
  name: string;
  exerciseId: string | null;
  dayOfWeek: number;
  order: number;
  sets: number | null;
  reps: number | null;
  durationMinutes: number | null;
  notes: string | null;
}>;

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function hasOwn(record: Record<string, unknown>, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(record, key);
}

function parseName(value: unknown, field = "name"): string {
  if (typeof value !== "string") {
    throw new ValidationError(`${field} is required`);
  }
  const trimmed = value.trim();
  if (!trimmed) throw new ValidationError(`${field} must not be empty`);
  if (trimmed.length > 120) throw new ValidationError(`${field} is too long`);
  return trimmed;
}

function parseIntInRange(
  value: unknown,
  field: string,
  min: number,
  max: number,
): number {
  if (!isFiniteNumber(value) || !Number.isInteger(value)) {
    throw new ValidationError(`${field} must be an integer`);
  }
  if (value < min || value > max) {
    throw new ValidationError(`${field} must be between ${min} and ${max}`);
  }
  return value;
}

function parseOptionalInt(
  value: unknown,
  field: string,
  min: number,
  max: number,
): number | null {
  if (value === null) return null;
  return parseIntInRange(value, field, min, max);
}

function parseDescription(value: unknown): string | null {
  if (value === null) return null;
  if (typeof value !== "string") {
    throw new ValidationError("description must be a string or null");
  }
  const trimmed = value.trim();
  if (trimmed.length > 500) {
    throw new ValidationError("description must be 500 characters or fewer");
  }
  return trimmed || null;
}

function parseOptionalString(
  value: unknown,
  field: string,
  maxLength: number,
): string | null {
  if (value === null) return null;
  if (typeof value !== "string") {
    throw new ValidationError(`${field} must be a string or null`);
  }
  const trimmed = value.trim();
  if (trimmed.length > maxLength) {
    throw new ValidationError(`${field} must be ${maxLength} characters or fewer`);
  }
  return trimmed || null;
}

function parseFocus(value: unknown): ExerciseFocus {
  if (typeof value !== "string") {
    throw new ValidationError("focus is required");
  }
  const match = EXERCISE_FOCUS_TYPES.find(
    (focus) => focus.toLowerCase() === value.trim().toLowerCase(),
  );
  if (!match) {
    throw new ValidationError(
      `focus must be one of: ${EXERCISE_FOCUS_TYPES.join(", ")}`,
    );
  }
  return match;
}

function parseDifficulty(value: unknown): ExerciseDifficulty {
  if (typeof value !== "string") {
    throw new ValidationError("difficulty is required");
  }
  const match = EXERCISE_DIFFICULTIES.find(
    (difficulty) => difficulty.toLowerCase() === value.trim().toLowerCase(),
  );
  if (!match) {
    throw new ValidationError(
      `difficulty must be one of: ${EXERCISE_DIFFICULTIES.join(", ")}`,
    );
  }
  return match;
}

function isExerciseCategory(value: unknown): value is ExerciseCategory {
  return (
    typeof value === "string" &&
    (EXERCISE_CATEGORIES as readonly string[]).includes(value)
  );
}

function parseCategory(value: unknown): ExerciseCategory {
  if (typeof value !== "string") {
    throw new ValidationError(
      `category must be one of: ${EXERCISE_CATEGORIES.join(", ")}`,
    );
  }
  const normalized = value.trim().toLowerCase();
  if (!isExerciseCategory(normalized)) {
    throw new ValidationError(
      `category must be one of: ${EXERCISE_CATEGORIES.join(", ")}`,
    );
  }
  return normalized;
}

function parseExerciseId(value: unknown, field: string): string | null {
  if (value === null) return null;
  if (typeof value !== "string" || !/^\d{4}$/.test(value.trim())) {
    throw new ValidationError(`${field} must be a 4-digit exercise id or null`);
  }
  return value.trim();
}

function parseItem(raw: unknown, index: number, fallbackOrder: number): ExercisePlanItemDraft {
  if (!isRecord(raw)) {
    throw new ValidationError(`items[${index}] must be an object`);
  }

  const item: ExercisePlanItemDraft = {
    dayOfWeek: parseIntInRange(raw.dayOfWeek, `items[${index}].dayOfWeek`, 0, 6),
    order: hasOwn(raw, "order") && raw.order !== undefined
      ? parseIntInRange(raw.order, `items[${index}].order`, 0, 999)
      : fallbackOrder,
    name: parseName(raw.name, `items[${index}].name`),
    category: hasOwn(raw, "category") && raw.category !== undefined && raw.category !== null
      ? parseCategory(raw.category)
      : "strength",
  };

  if (hasOwn(raw, "exerciseId") && raw.exerciseId !== undefined) {
    item.exerciseId = parseExerciseId(
      raw.exerciseId,
      `items[${index}].exerciseId`,
    );
  }
  if (hasOwn(raw, "muscleGroup") && raw.muscleGroup !== undefined) {
    item.muscleGroup = parseOptionalString(
      raw.muscleGroup,
      `items[${index}].muscleGroup`,
      80,
    );
  }
  if (hasOwn(raw, "sets") && raw.sets !== undefined) {
    item.sets = parseOptionalInt(raw.sets, `items[${index}].sets`, 1, 100);
  }
  if (hasOwn(raw, "reps") && raw.reps !== undefined) {
    item.reps = parseOptionalInt(raw.reps, `items[${index}].reps`, 1, 200);
  }
  if (hasOwn(raw, "durationMinutes") && raw.durationMinutes !== undefined) {
    item.durationMinutes = parseOptionalInt(
      raw.durationMinutes,
      `items[${index}].durationMinutes`,
      1,
      300,
    );
  }
  if (hasOwn(raw, "calories") && raw.calories !== undefined) {
    item.calories = parseOptionalInt(raw.calories, `items[${index}].calories`, 0, 5000);
  }
  if (hasOwn(raw, "notes") && raw.notes !== undefined) {
    item.notes = parseOptionalString(raw.notes, `items[${index}].notes`, 500);
  }

  return item;
}

function parseItems(value: unknown): ExercisePlanItemDraft[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new ValidationError("items must be a non-empty array");
  }
  if (value.length > 50) {
    throw new ValidationError("items has too many entries");
  }
  return value.map((raw, index) => parseItem(raw, index, index));
}

export function parseExercisePlanDraft(body: unknown): ExercisePlanDraft {
  if (!isRecord(body)) {
    throw new ValidationError("Request body must be an object");
  }

  const draft: ExercisePlanDraft = {
    name: parseName(body.name),
    focus: parseFocus(body.focus),
    difficulty: parseDifficulty(body.difficulty),
    durationMinutes: parseIntInRange(
      body.durationMinutes,
      "durationMinutes",
      1,
      300,
    ),
    frequencyPerWeek: parseIntInRange(
      body.frequencyPerWeek,
      "frequencyPerWeek",
      1,
      7,
    ),
    items: parseItems(body.items),
  };

  if (hasOwn(body, "description") && body.description !== undefined) {
    draft.description = parseDescription(body.description);
  }
  if (hasOwn(body, "isActive") && body.isActive !== undefined) {
    if (typeof body.isActive !== "boolean") {
      throw new ValidationError("isActive must be a boolean");
    }
    draft.isActive = body.isActive;
  }

  return draft;
}

export function parseExercisePlanPatch(body: unknown): ExercisePlanPatchData {
  if (!isRecord(body)) {
    throw new ValidationError("Request body must be an object");
  }
  const data: ExercisePlanPatchData = {};

  if (hasOwn(body, "name")) data.name = parseName(body.name);
  if (hasOwn(body, "focus")) data.focus = parseFocus(body.focus);
  if (hasOwn(body, "difficulty")) data.difficulty = parseDifficulty(body.difficulty);
  if (hasOwn(body, "durationMinutes")) {
    data.durationMinutes = parseIntInRange(
      body.durationMinutes,
      "durationMinutes",
      1,
      300,
    );
  }
  if (hasOwn(body, "frequencyPerWeek")) {
    data.frequencyPerWeek = parseIntInRange(
      body.frequencyPerWeek,
      "frequencyPerWeek",
      1,
      7,
    );
  }
  if (hasOwn(body, "description")) {
    data.description = parseDescription(body.description);
  }
  if (hasOwn(body, "isActive")) {
    if (typeof body.isActive !== "boolean") {
      throw new ValidationError("isActive must be a boolean");
    }
    data.isActive = body.isActive;
  }
  if (hasOwn(body, "completed")) {
    if (typeof body.completed !== "boolean") {
      throw new ValidationError("completed must be a boolean");
    }
    data.completed = body.completed;
  }
  if (hasOwn(body, "items")) {
    data.items = parseItems(body.items);
  }

  if (Object.keys(data).length === 0) {
    throw new ValidationError("No valid fields to update");
  }
  return data;
}

export function parseExercisePlanItemPatch(
  body: unknown,
): ExercisePlanItemPatchData {
  if (!isRecord(body)) {
    throw new ValidationError("Request body must be an object");
  }
  const data: ExercisePlanItemPatchData = {};

  if (hasOwn(body, "completed")) {
    if (typeof body.completed !== "boolean") {
      throw new ValidationError("completed must be a boolean");
    }
    data.completed = body.completed;
  }
  if (hasOwn(body, "date")) {
    if (!isDateKey(body.date)) {
      throw new ValidationError("date must be YYYY-MM-DD");
    }
    data.date = body.date;
  }
  if (hasOwn(body, "name")) data.name = parseName(body.name);
  if (hasOwn(body, "exerciseId")) {
    data.exerciseId = parseExerciseId(body.exerciseId, "exerciseId");
  }
  if (hasOwn(body, "dayOfWeek")) {
    data.dayOfWeek = parseIntInRange(body.dayOfWeek, "dayOfWeek", 0, 6);
  }
  if (hasOwn(body, "order")) {
    data.order = parseIntInRange(body.order, "order", 0, 999);
  }
  if (hasOwn(body, "sets")) {
    data.sets = parseOptionalInt(body.sets, "sets", 1, 100);
  }
  if (hasOwn(body, "reps")) {
    data.reps = parseOptionalInt(body.reps, "reps", 1, 200);
  }
  if (hasOwn(body, "durationMinutes")) {
    data.durationMinutes = parseOptionalInt(
      body.durationMinutes,
      "durationMinutes",
      1,
      300,
    );
  }
  if (hasOwn(body, "notes")) {
    data.notes = parseOptionalString(body.notes, "notes", 500);
  }

  if (Object.keys(data).length === 0) {
    throw new ValidationError("No valid fields to update");
  }
  return data;
}

export interface ExercisePlanItemInsertInput {
  item: ExercisePlanItemDraft;
  /** Target insertion index within the day (0-based); omitted appends. */
  order?: number;
}

export function parseExercisePlanItemInsert(
  body: unknown,
): ExercisePlanItemInsertInput {
  if (!isRecord(body)) {
    throw new ValidationError("Request body must be an object");
  }
  const item = parseItem(body, 0, 0);
  if (!hasOwn(body, "order") || body.order === undefined) {
    return { item };
  }
  const order = parseIntInRange(body.order, "order", 0, 999);
  item.order = order;
  return { item, order };
}

export interface ExerciseScheduleUpdate {
  planId: string;
  itemId: string;
  dayOfWeek: number;
  order: number;
}

export function parseExerciseSchedulePatch(body: unknown): ExerciseScheduleUpdate[] {
  if (!isRecord(body)) {
    throw new ValidationError("Request body must be an object");
  }
  if (!Array.isArray(body.items) || body.items.length === 0) {
    throw new ValidationError("items must be a non-empty array");
  }
  if (body.items.length > 200) {
    throw new ValidationError("items has too many entries");
  }
  const seen = new Set<string>();
  return body.items.map((raw, index) => {
    if (!isRecord(raw)) {
      throw new ValidationError(`items[${index}] must be an object`);
    }
    const planId = typeof raw.planId === "string" ? raw.planId.trim() : "";
    const itemId = typeof raw.itemId === "string" ? raw.itemId.trim() : "";
    if (!planId) throw new ValidationError(`items[${index}].planId is required`);
    if (!itemId) throw new ValidationError(`items[${index}].itemId is required`);
    if (seen.has(itemId)) {
      throw new ValidationError(`items[${index}].itemId is duplicated`);
    }
    seen.add(itemId);
    return {
      planId,
      itemId,
      dayOfWeek: parseIntInRange(raw.dayOfWeek, `items[${index}].dayOfWeek`, 0, 6),
      order: parseIntInRange(raw.order, `items[${index}].order`, 0, 999),
    };
  });
}

function numberOrNull(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export function toExercisePlanItemView(
  item: ExercisePlanItemWithCompletions,
  options?: { dateKey?: string },
): ExercisePlanItemView {
  const category = isExerciseCategory(item.category)
    ? item.category
    : "strength";
  const dateKey = options?.dateKey ?? todayDateKey();
  const week = exerciseWeekKeys(dateKey);
  const completionsInWeek = (item.completions ?? [])
    .filter(
      (completion) =>
        typeof completion.date === "string" &&
        completion.date >= week.weekStartKey &&
        completion.date <= week.weekEndKey,
    )
    .sort((a, b) => a.date.localeCompare(b.date));
  const completedDates = Array.from(
    new Set(completionsInWeek.map((completion) => completion.date)),
  );
  const completionOnDate = completionsInWeek.find(
    (completion) => completion.date === dateKey,
  );
  const completedAtValue = completionOnDate?.completedAt;
  const completedAt =
    completedAtValue instanceof Date
      ? completedAtValue.toISOString()
      : typeof completedAtValue === "string" && completedAtValue
        ? completedAtValue
        : null;

  return {
    id: item.id,
    planId: item.planId,
    dayOfWeek: normalizeExerciseDay(item.dayOfWeek),
    order: Number.isInteger(item.order) ? item.order : 0,
    name: item.name,
    category,
    muscleGroup: item.muscleGroup ?? null,
    sets: numberOrNull(item.sets),
    reps: numberOrNull(item.reps),
    durationMinutes: numberOrNull(item.durationMinutes),
    calories: numberOrNull(item.calories),
    notes: item.notes ?? null,
    exerciseId: item.exerciseId ?? null,
    exercise: null,
    completed: Boolean(completionOnDate),
    completedAt,
    completedDates,
  };
}

export function computePlanProgress(
  items: Array<{ completed: boolean }>,
): PlanProgress {
  const itemCount = items.length;
  const completedItemCount = items.filter((item) => item.completed).length;
  const progress =
    itemCount > 0 ? Math.round((completedItemCount / itemCount) * 100) : 0;
  return {
    progress,
    itemCount,
    completedItemCount,
    completed: itemCount > 0 && completedItemCount === itemCount,
  };
}

/**
 * Weekly plan progress: an item counts as done this week when it has a
 * completion on its scheduled weekday within the Monday-based week.
 */
export function computeExerciseWeekProgress(
  items: ExercisePlanItemWithCompletions[],
  weekStartKey: string,
): PlanProgress {
  const itemCount = items.length;
  let completedItemCount = 0;
  for (const item of items) {
    const scheduledDate = addDays(
      weekStartKey,
      normalizeExerciseDay(item.dayOfWeek),
    );
    if (
      (item.completions ?? []).some(
        (completion) => completion.date === scheduledDate,
      )
    ) {
      completedItemCount += 1;
    }
  }
  const progress =
    itemCount > 0 ? Math.round((completedItemCount / itemCount) * 100) : 0;
  return {
    progress,
    itemCount,
    completedItemCount,
    completed: itemCount > 0 && completedItemCount === itemCount,
  };
}

export function toExercisePlanView(
  plan: ExercisePlanWithCompletions,
  options?: { dateKey?: string },
): ExercisePlanView {
  const dateKey = options?.dateKey ?? todayDateKey();
  const sortedItems = [...plan.items].sort((a, b) => {
    if (a.dayOfWeek !== b.dayOfWeek) return a.dayOfWeek - b.dayOfWeek;
    return a.order - b.order;
  });
  const items = sortedItems.map((item) =>
    toExercisePlanItemView(item, { dateKey }),
  );
  const week = exerciseWeekKeys(dateKey);
  const totals = computeExerciseWeekProgress(plan.items, week.weekStartKey);

  return {
    id: plan.id,
    name: plan.name,
    focus: plan.focus,
    difficulty: plan.difficulty,
    durationMinutes: plan.durationMinutes,
    frequencyPerWeek: plan.frequencyPerWeek,
    description: plan.description ?? null,
    isActive: Boolean(plan.isActive),
    completed: Boolean(plan.completed),
    progress: totals.progress,
    itemCount: totals.itemCount,
    completedItemCount: totals.completedItemCount,
    items,
    createdAt: plan.createdAt.toISOString(),
    updatedAt: plan.updatedAt.toISOString(),
    completedAt: plan.completedAt ? plan.completedAt.toISOString() : null,
  };
}
