import type { MealEntry } from "../generated/prisma";
import { isDateKey } from "./mealDate";

const MAX_INGREDIENTS = 100;
const MAX_INGREDIENT_NAME = 120;
const MAX_INGREDIENT_UNIT = 40;
const MAX_INGREDIENT_NOTE = 300;
const MAX_INGREDIENT_AMOUNT = 100_000;
const MAX_MACRO_VALUE = 1_000_000;
const MAX_ASSUMPTIONS = 50;
const MAX_ASSUMPTION_LABEL = 120;
const MAX_ASSUMPTION_VALUE = 300;
const MAX_TRANSCRIPT_TURNS = 100;
const MAX_TRANSCRIPT_CONTENT = 4_000;
const MAX_CHAT_NOTE = 2_000;
const MAX_VISUAL_URL = 2_048;
const MAX_SOURCE_ENTRY_ID = 100;

export const MEAL_SLOTS = ["breakfast", "lunch", "snack", "dinner"] as const;
export type Slot = (typeof MEAL_SLOTS)[number];

export const VISUAL_MODES = ["none", "sketch", "photo"] as const;
export type VisualMode = (typeof VISUAL_MODES)[number];

export interface Ingredient {
  name: string;
  amount: number;
  unit: string;
  calories?: number;
  /** Optional per-ingredient macro estimates (grams) for contributor breakdowns. */
  protein?: number;
  carbs?: number;
  fat?: number;
  note?: string;
}

export interface MacroSnapshot {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export type MacroTargets = MacroSnapshot;

export interface Assumption {
  label: string;
  value: string;
  confidence?: "low" | "medium" | "high";
}

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface MealEntryView {
  id: string;
  date: string;
  timestamp: string;
  slot: Slot;
  title: string;
  ingredients: Ingredient[];
  macros: MacroSnapshot;
  assumptions: Assumption[];
  visualUrl: string | null;
  visualMode: VisualMode;
  chatNote: string | null;
  transcript: ChatTurn[] | null;
  completed: boolean;
  sourceEntryId: string | null;
  reviewedAt?: string | null;
}

export interface MealDraft {
  date: string;
  timestamp?: string;
  slot: Slot;
  title: string;
  ingredients: Ingredient[];
  macros: MacroSnapshot;
  assumptions: Assumption[];
  visualMode?: VisualMode;
  chatNote?: string;
  transcript?: ChatTurn[];
  sourceEntryId?: string;
  completed?: boolean;
  reviewedAt?: string | null;
}

export interface MealPatchData {
  date?: string;
  timestamp?: Date;
  slot?: Slot;
  title?: string;
  ingredients?: Ingredient[];
  macros?: MacroSnapshot;
  assumptions?: Assumption[] | null;
  visualUrl?: string | null;
  visualMode?: VisualMode;
  chatNote?: string | null;
  transcript?: ChatTurn[] | null;
  completed?: boolean;
  sourceEntryId?: string | null;
  reviewedAt?: Date | null;
}

export interface ClarifyOption {
  label: string;
  caloriesDelta?: number;
}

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

export function isSlot(value: unknown): value is Slot {
  return (
    typeof value === "string" &&
    (MEAL_SLOTS as readonly string[]).includes(value)
  );
}

export function isVisualMode(value: unknown): value is VisualMode {
  return (
    typeof value === "string" &&
    (VISUAL_MODES as readonly string[]).includes(value)
  );
}

function parseTitle(value: unknown): string {
  if (typeof value !== "string") throw new ValidationError("title is required");
  const title = value.trim();
  if (!title) throw new ValidationError("title must not be empty");
  if (title.length > 200) throw new ValidationError("title is too long");
  return title;
}

function parseIngredients(value: unknown): Ingredient[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new ValidationError("ingredients must be a non-empty array");
  }
  if (value.length > MAX_INGREDIENTS) {
    throw new ValidationError("ingredients has too many items");
  }

  return value.map((raw, index) => {
    if (!isRecord(raw)) {
      throw new ValidationError(`ingredients[${index}] must be an object`);
    }
    if (typeof raw.name !== "string" || !raw.name.trim()) {
      throw new ValidationError(`ingredients[${index}].name is required`);
    }
    if (raw.name.trim().length > MAX_INGREDIENT_NAME) {
      throw new ValidationError(
        `ingredients[${index}].name must be ${MAX_INGREDIENT_NAME} characters or fewer`,
      );
    }
    if (
      !isFiniteNumber(raw.amount) ||
      raw.amount < 0 ||
      raw.amount > MAX_INGREDIENT_AMOUNT
    ) {
      throw new ValidationError(
        `ingredients[${index}].amount must be between 0 and ${MAX_INGREDIENT_AMOUNT}`,
      );
    }
    if (typeof raw.unit !== "string" || !raw.unit.trim()) {
      throw new ValidationError(`ingredients[${index}].unit is required`);
    }
    if (raw.unit.trim().length > MAX_INGREDIENT_UNIT) {
      throw new ValidationError(
        `ingredients[${index}].unit must be ${MAX_INGREDIENT_UNIT} characters or fewer`,
      );
    }

    const ingredient: Ingredient = {
      name: raw.name.trim(),
      amount: raw.amount,
      unit: raw.unit.trim(),
    };
    if (hasOwn(raw, "calories") && raw.calories !== undefined) {
      if (
        !isFiniteNumber(raw.calories) ||
        raw.calories < 0 ||
        raw.calories > MAX_INGREDIENT_AMOUNT
      ) {
        throw new ValidationError(
          `ingredients[${index}].calories must be between 0 and ${MAX_INGREDIENT_AMOUNT}`,
        );
      }
      ingredient.calories = raw.calories;
    }
    for (const field of ["protein", "carbs", "fat"] as const) {
      if (!hasOwn(raw, field) || raw[field] === undefined) continue;
      const value = raw[field];
      if (
        !isFiniteNumber(value) ||
        value < 0 ||
        value > MAX_INGREDIENT_AMOUNT
      ) {
        throw new ValidationError(
          `ingredients[${index}].${field} must be between 0 and ${MAX_INGREDIENT_AMOUNT}`,
        );
      }
      ingredient[field] = Math.round(value);
    }
    if (hasOwn(raw, "note") && raw.note !== undefined) {
      if (typeof raw.note !== "string") {
        throw new ValidationError(
          `ingredients[${index}].note must be a string`,
        );
      }
      if (raw.note.trim().length > MAX_INGREDIENT_NOTE) {
        throw new ValidationError(
          `ingredients[${index}].note must be ${MAX_INGREDIENT_NOTE} characters or fewer`,
        );
      }
      if (raw.note.trim()) ingredient.note = raw.note.trim();
    }
    return ingredient;
  });
}

function parseMacros(value: unknown): MacroSnapshot {
  if (!isRecord(value)) {
    throw new ValidationError("macros must be an object");
  }
  const keys: Array<keyof MacroSnapshot> = [
    "calories",
    "protein",
    "carbs",
    "fat",
  ];
  const result = { calories: 0, protein: 0, carbs: 0, fat: 0 };
  for (const key of keys) {
    const raw = value[key];
    if (!isFiniteNumber(raw) || raw < 0 || raw > MAX_MACRO_VALUE) {
      throw new ValidationError(
        `macros.${key} must be between 0 and ${MAX_MACRO_VALUE}`,
      );
    }
    result[key] = Math.round(raw);
  }
  return result;
}

function parseAssumptions(value: unknown): Assumption[] {
  if (!Array.isArray(value)) {
    throw new ValidationError("assumptions must be an array");
  }
  if (value.length > MAX_ASSUMPTIONS) {
    throw new ValidationError("assumptions has too many items");
  }
  return value.map((raw, index) => {
    if (!isRecord(raw)) {
      throw new ValidationError(`assumptions[${index}] must be an object`);
    }
    if (typeof raw.label !== "string" || !raw.label.trim()) {
      throw new ValidationError(`assumptions[${index}].label is required`);
    }
    if (raw.label.trim().length > MAX_ASSUMPTION_LABEL) {
      throw new ValidationError(
        `assumptions[${index}].label must be ${MAX_ASSUMPTION_LABEL} characters or fewer`,
      );
    }
    if (typeof raw.value !== "string" || !raw.value.trim()) {
      throw new ValidationError(`assumptions[${index}].value is required`);
    }
    if (raw.value.trim().length > MAX_ASSUMPTION_VALUE) {
      throw new ValidationError(
        `assumptions[${index}].value must be ${MAX_ASSUMPTION_VALUE} characters or fewer`,
      );
    }
    const item: Assumption = {
      label: raw.label.trim(),
      value: raw.value.trim(),
    };
    if (
      raw.confidence === "low" ||
      raw.confidence === "medium" ||
      raw.confidence === "high"
    ) {
      item.confidence = raw.confidence;
    }
    return item;
  });
}

function parseTranscript(value: unknown): ChatTurn[] {
  if (!Array.isArray(value)) {
    throw new ValidationError("transcript must be an array");
  }
  if (value.length > MAX_TRANSCRIPT_TURNS) {
    throw new ValidationError("transcript has too many turns");
  }
  return value.map((raw, index) => {
    if (!isRecord(raw)) {
      throw new ValidationError(`transcript[${index}] must be an object`);
    }
    if (raw.role !== "user" && raw.role !== "assistant") {
      throw new ValidationError(
        `transcript[${index}].role must be user or assistant`,
      );
    }
    if (typeof raw.content !== "string") {
      throw new ValidationError(
        `transcript[${index}].content must be a string`,
      );
    }
    if (raw.content.length > MAX_TRANSCRIPT_CONTENT) {
      throw new ValidationError(
        `transcript[${index}].content must be ${MAX_TRANSCRIPT_CONTENT} characters or fewer`,
      );
    }
    return { role: raw.role, content: raw.content };
  });
}

function parseTimestamp(value: unknown): Date {
  if (typeof value !== "string" && !(value instanceof Date)) {
    throw new ValidationError("timestamp must be an ISO date string");
  }
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new ValidationError("timestamp must be a valid ISO date string");
  }
  return date;
}

function parseChatNote(value: unknown): string {
  if (typeof value !== "string") {
    throw new ValidationError("chatNote must be a string");
  }
  if (value.length > MAX_CHAT_NOTE) {
    throw new ValidationError(
      `chatNote must be ${MAX_CHAT_NOTE} characters or fewer`,
    );
  }
  return value;
}

function parseVisualUrl(value: unknown): string | null {
  if (value === null) return null;
  if (typeof value !== "string") {
    throw new ValidationError("visualUrl must be a string or null");
  }
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.length > MAX_VISUAL_URL) {
    throw new ValidationError(
      `visualUrl must be ${MAX_VISUAL_URL} characters or fewer`,
    );
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new ValidationError("visualUrl must be a valid URL");
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new ValidationError("visualUrl must use http or https");
  }
  return parsed.toString();
}

function parseSourceEntryId(
  value: unknown,
  allowedNull: boolean,
): string | null {
  if (allowedNull && value === null) return null;
  if (typeof value !== "string") {
    throw new ValidationError(
      allowedNull
        ? "sourceEntryId must be a string or null"
        : "sourceEntryId must be a string",
    );
  }
  const trimmed = value.trim();
  if (!trimmed) {
    if (allowedNull) return null;
    throw new ValidationError("sourceEntryId must not be empty");
  }
  if (trimmed.length > MAX_SOURCE_ENTRY_ID) {
    throw new ValidationError(
      `sourceEntryId must be ${MAX_SOURCE_ENTRY_ID} characters or fewer`,
    );
  }
  return trimmed;
}

export function parseMealDraft(body: unknown): MealDraft {
  if (!isRecord(body)) throw new ValidationError("Request body must be an object");

  if (!isDateKey(body.date)) {
    throw new ValidationError("date must be YYYY-MM-DD");
  }
  if (!isSlot(body.slot)) {
    throw new ValidationError("slot must be breakfast, lunch, snack, or dinner");
  }

  const draft: MealDraft = {
    date: body.date,
    slot: body.slot,
    title: parseTitle(body.title),
    ingredients: parseIngredients(body.ingredients),
    macros: parseMacros(body.macros),
    assumptions: hasOwn(body, "assumptions")
      ? parseAssumptions(body.assumptions)
      : [],
  };

  if (hasOwn(body, "timestamp") && body.timestamp !== undefined) {
    const timestamp = parseTimestamp(body.timestamp);
    draft.timestamp = timestamp.toISOString();
  }
  if (hasOwn(body, "completed") && body.completed !== undefined) {
    if (typeof body.completed !== "boolean") {
      throw new ValidationError("completed must be a boolean");
    }
    draft.completed = body.completed;
  }
  if (hasOwn(body, "visualMode") && body.visualMode !== undefined) {
    if (!isVisualMode(body.visualMode)) {
      throw new ValidationError("visualMode must be none, sketch, or photo");
    }
    draft.visualMode = body.visualMode;
  }
  if (hasOwn(body, "chatNote") && body.chatNote !== undefined) {
    draft.chatNote = parseChatNote(body.chatNote);
  }
  if (hasOwn(body, "transcript") && body.transcript !== undefined) {
    draft.transcript = parseTranscript(body.transcript);
  }
  if (hasOwn(body, "sourceEntryId") && body.sourceEntryId !== undefined) {
    const sourceEntryId = parseSourceEntryId(body.sourceEntryId, false);
    if (sourceEntryId) draft.sourceEntryId = sourceEntryId;
  }
  if (hasOwn(body, "reviewedAt") && body.reviewedAt !== undefined) {
    draft.reviewedAt =
      body.reviewedAt === null
        ? null
        : parseTimestamp(body.reviewedAt).toISOString();
  }

  return draft;
}

export function parseMealPatch(body: unknown): MealPatchData {
  if (!isRecord(body)) throw new ValidationError("Request body must be an object");
  const data: MealPatchData = {};

  if (hasOwn(body, "date")) {
    if (!isDateKey(body.date)) {
      throw new ValidationError("date must be YYYY-MM-DD");
    }
    data.date = body.date;
  }
  if (hasOwn(body, "timestamp")) {
    data.timestamp = parseTimestamp(body.timestamp);
  }
  if (hasOwn(body, "slot")) {
    if (!isSlot(body.slot)) {
      throw new ValidationError(
        "slot must be breakfast, lunch, snack, or dinner",
      );
    }
    data.slot = body.slot;
  }
  if (hasOwn(body, "title")) {
    data.title = parseTitle(body.title);
  }
  if (hasOwn(body, "ingredients")) {
    data.ingredients = parseIngredients(body.ingredients);
  }
  if (hasOwn(body, "macros")) {
    data.macros = parseMacros(body.macros);
  }
  if (hasOwn(body, "assumptions")) {
    data.assumptions =
      body.assumptions === null ? null : parseAssumptions(body.assumptions);
  }
  if (hasOwn(body, "visualUrl")) {
    data.visualUrl = parseVisualUrl(body.visualUrl);
  }
  if (hasOwn(body, "visualMode")) {
    if (!isVisualMode(body.visualMode)) {
      throw new ValidationError("visualMode must be none, sketch, or photo");
    }
    data.visualMode = body.visualMode;
  }
  if (hasOwn(body, "chatNote")) {
    if (body.chatNote === null) {
      data.chatNote = null;
    } else {
      data.chatNote = parseChatNote(body.chatNote);
    }
  }
  if (hasOwn(body, "transcript")) {
    data.transcript =
      body.transcript === null ? null : parseTranscript(body.transcript);
  }
  if (hasOwn(body, "completed")) {
    if (typeof body.completed !== "boolean") {
      throw new ValidationError("completed must be a boolean");
    }
    data.completed = body.completed;
  }
  if (hasOwn(body, "sourceEntryId")) {
    data.sourceEntryId = parseSourceEntryId(body.sourceEntryId, true);
  }
  if (hasOwn(body, "reviewedAt")) {
    data.reviewedAt =
      body.reviewedAt === null ? null : parseTimestamp(body.reviewedAt);
  }

  if (Object.keys(data).length === 0) {
    throw new ValidationError("No valid fields to update");
  }
  return data;
}

function numberOrZero(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function readMacros(value: unknown): MacroSnapshot {
  const record = isRecord(value) ? value : {};
  return {
    calories: numberOrZero(record.calories),
    protein: numberOrZero(record.protein),
    carbs: numberOrZero(record.carbs),
    fat: numberOrZero(record.fat),
  };
}

function readIngredients(value: unknown): Ingredient[] {
  return Array.isArray(value) ? (value as unknown as Ingredient[]) : [];
}

function readAssumptions(value: unknown): Assumption[] {
  return Array.isArray(value) ? (value as unknown as Assumption[]) : [];
}

function readTranscript(value: unknown): ChatTurn[] | null {
  return Array.isArray(value) ? (value as unknown as ChatTurn[]) : null;
}

/** Map a Prisma MealEntry row to the API/client contract shape. */
export function toMealEntryView(entry: MealEntry): MealEntryView {
  const visualMode = isVisualMode(entry.visualMode) ? entry.visualMode : "none";
  const slot = isSlot(entry.slot) ? entry.slot : "snack";
  return {
    id: entry.id,
    date: entry.date,
    timestamp: entry.timestamp.toISOString(),
    slot,
    title: entry.title,
    ingredients: readIngredients(entry.ingredients),
    macros: readMacros(entry.macros),
    assumptions: readAssumptions(entry.assumptions),
    visualUrl: entry.visualUrl ?? null,
    visualMode,
    chatNote: entry.chatNote ?? null,
    transcript: readTranscript(entry.transcript),
    completed: entry.completed,
    sourceEntryId: entry.sourceEntryId ?? null,
    reviewedAt: entry.reviewedAt ? entry.reviewedAt.toISOString() : null,
  };
}

/** Sum macros per date key over eaten entries only (planned entries excluded). */
export function buildDailyTotals(
  entries: MealEntryView[],
): Record<string, MacroSnapshot> {
  const totals: Record<string, MacroSnapshot> = {};
  for (const entry of entries) {
    if (!entry.completed) continue;
    const current = totals[entry.date] ?? {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
    };
    totals[entry.date] = {
      calories: current.calories + entry.macros.calories,
      protein: current.protein + entry.macros.protein,
      carbs: current.carbs + entry.macros.carbs,
      fat: current.fat + entry.macros.fat,
    };
  }
  return totals;
}
