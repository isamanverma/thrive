import OpenAI from "openai";

import {
  isSlot,
  type Assumption,
  type ChatTurn,
  type Ingredient,
  type MacroSnapshot,
  type MacroTargets,
  type MealDraft,
  type MealEntryView,
  type Slot,
} from "./mealEntry";
import { isDateKey } from "./mealDate";

export const DEFAULT_OPENCODE_BASE_URL =
  "https://opencode.ai/inference/go/openai/v1";
export const DEFAULT_OPENCODE_MODEL = "iceman-contributor-free";
export const OPENCODE_USER_AGENT = "my-coding-agent/1.0";
export const OPENCODE_TIMEOUT_MS = 20000;
export const MAX_CLARIFYING_TURNS = 2;

export interface ClarifyOption {
  label: string;
  caloriesDelta?: number;
}

export interface ClarifyQuestion {
  id: string;
  question: string;
  options: ClarifyOption[];
}

export interface LlmUserContext {
  goals?: string | null;
  dietPreferences?: string | null;
  activityLevel?: string | null;
  targets?: MacroTargets | null;
}

export interface ParseLlmInput {
  message: string;
  date: string;
  slot?: Slot;
  history: ChatTurn[];
  currentDraft?: Partial<MealDraft> | null;
  recentEntries: MealEntryView[];
  userContext?: LlmUserContext | null;
}

export interface ParseLlmResult {
  draft: MealDraft;
  clarifyingQuestions: ClarifyQuestion[];
  readyToCommit: boolean;
}

export class LlmError extends Error {
  status: number;

  constructor(message: string, status = 502) {
    super(message);
    this.name = "LlmError";
    this.status = status;
  }
}

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function toNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(0, Math.round(value))
    : fallback;
}

function toNonNegativeNumber(value: unknown): number | undefined {
  if (typeof value !== "number" || !Number.isFinite(value)) return undefined;
  return Math.max(0, value);
}

export function countAssistantTurns(history: ChatTurn[]): number {
  return history.filter((turn) => turn.role === "assistant").length;
}

function compactRecentEntries(entries: MealEntryView[]) {
  return entries.map((entry) => ({
    date: entry.date,
    slot: entry.slot,
    title: entry.title,
    ingredients: entry.ingredients,
    macros: entry.macros,
    assumptions: entry.assumptions,
  }));
}

const OUTPUT_SCHEMA = `{
  "title": "string — short meal name",
  "slot": "breakfast | lunch | snack | dinner",
  "ingredients": [
    {
      "name": "string",
      "amount": 0,
      "unit": "string",
      "calories": 0,
      "protein": 0,
      "carbs": 0,
      "fat": 0
    }
  ],
  "macros": { "calories": 0, "protein": 0, "carbs": 0, "fat": 0 },
  "assumptions": [
    { "label": "string", "value": "string", "confidence": "low | medium | high" }
  ],
  "clarifyingQuestions": [
    {
      "question": "string",
      "options": [
        { "label": "string", "caloriesDelta": 0 }
      ]
    }
  ],
  "readyToCommit": true
}`;

const SYSTEM_PROMPT = `You are Thrive's meal-logging assistant. You turn a short free-form description (typed or dictated) of what a person ate into a structured meal entry with estimated nutrition.

Rules:
- Return ONLY a single JSON object matching this schema:
${OUTPUT_SCHEMA}
- Estimate ingredients (name, amount, unit), per-line calories, and per-line protein/carbs/fat grams (0 allowed).
- Estimate macros (calories, protein g, carbs g, fat g) for the whole meal. Use realistic nutrition values; per-ingredient macros should roughly add up to the meal macros.
- Ask clarifying questions ONLY when missing information would materially change calories or macros (roughly ≥10% or ≥80 kcal):
  - Return 0 to 3 questions, never pad to a fixed set. Most meals need 0–2. If the description is detailed enough (portions/counts, cooking fat/method, bread/rice/pasta type and size, sauces/dressings, sugar/drinks, or a standard packaged item), return clarifyingQuestions: [] and readyToCommit: true and record your estimates as assumptions.
  - Never ask filler, generic, preference, health, or "anything else?" questions, and never ask about details already stated, already fixed in Current draft, or already answered in history.
  - Every question must target one high-impact numeric ambiguity and name the exact food from THIS meal (e.g. "Were the 2 spoons of roasted garlic mayo tablespoons or teaspoons?", "Were the eggs fried in oil/butter, or boiled?").
  - Each question needs 2–4 concrete answer options with a unique label and caloriesDelta relative to your current draft estimate (0 for the default assumption, positive for more calories, negative for fewer). Example: { "label": "1 tbsp", "caloriesDelta": 100 }.
  - After the user answers, fold the answers into the draft and ask only if another material calorie ambiguity genuinely remains; otherwise return [] and readyToCommit: true.
- readyToCommit MUST be false when clarifyingQuestions is non-empty, and true when clarifyingQuestions is empty.
- If the user says "same as ..." or references a previous meal, copy the matching meal from Recent meals and apply the stated changes.
- Apply the user's latest message on top of Current draft when one is provided.
- Use User context (goals, diet preferences, activity level, daily targets) only to guide estimates and question options. Respect diet preferences strictly: never suggest or assume foods that conflict with them (for example meat/fish for vegetarian/vegan/pescatarian, gluten for gluten-free, high carbs for keto). Do not restate the context in the draft.
- Keep assumptions for anything you had to estimate, with confidence "low" | "medium" | "high".
- If asked for a final answer (after 2 clarifying turns), set clarifyingQuestions: [] and readyToCommit: true.
- Do not include markdown, commentary, or code fences around the JSON.
- All numbers must be non-negative numbers; ingredients must be an array.`;

export function buildMessages(input: ParseLlmInput): ChatMessage[] {
  const contextParts = [
    `Today's meal date: ${input.date}`,
    `Requested slot: ${input.slot ?? "not specified (infer from the message, default to snack)"}`,
    `Recent meals (most recent first): ${JSON.stringify(compactRecentEntries(input.recentEntries))}`,
    `Current draft: ${JSON.stringify(input.currentDraft ?? null)}`,
  ];

  if (input.userContext) {
    const context = input.userContext;
    const parts: string[] = [];
    if (context.goals?.trim()) parts.push(`goals: ${context.goals.trim()}`);
    if (context.dietPreferences?.trim() && context.dietPreferences.trim().toLowerCase() !== "none") {
      parts.push(`diet preferences: ${context.dietPreferences.trim()}`);
    }
    if (context.activityLevel?.trim()) {
      parts.push(`activity level: ${context.activityLevel.trim()}`);
    }
    if (context.targets) {
      const t = context.targets;
      parts.push(
        `daily targets: ${t.calories} kcal, protein ${t.protein}g, carbs ${t.carbs}g, fat ${t.fat}g`,
      );
    }
    if (parts.length > 0) {
      contextParts.push(`User context (no name/email): ${parts.join("; ")}`);
    }
  }

  const messages: ChatMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "system", content: contextParts.join("\n") },
  ];

  for (const turn of input.history.slice(-10)) {
    messages.push({ role: turn.role, content: turn.content });
  }

  messages.push({ role: "user", content: input.message });
  return messages;
}

export function extractJsonObject(content: string): Record<string, unknown> {
  let text = content.trim();
  if (!text) throw new LlmError("Model returned an empty response", 502);

  if (text.startsWith("```")) {
    text = text.replace(/^```(?:json)?\s*/i, "");
    text = text.replace(/```\s*$/, "");
  }

  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new LlmError("Model response did not contain a JSON object", 502);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text.slice(start, end + 1));
  } catch {
    throw new LlmError("Model returned invalid JSON", 502);
  }
  if (!isRecord(parsed)) {
    throw new LlmError("Model JSON response must be an object", 502);
  }
  return parsed;
}

function normalizeIngredients(
  raw: unknown,
  fallback: Ingredient[],
): Ingredient[] {
  if (!Array.isArray(raw)) return fallback;
  const results: Ingredient[] = [];
  for (const item of raw) {
    if (!isRecord(item)) continue;
    const name = typeof item.name === "string" ? item.name.trim() : "";
    if (!name) continue;
    const amount =
      typeof item.amount === "number" && Number.isFinite(item.amount)
        ? Math.max(0, item.amount)
        : 1;
    const unit =
      typeof item.unit === "string" && item.unit.trim()
        ? item.unit.trim()
        : "serving";
    const ingredient: Ingredient = { name, amount, unit };
    const calories = toNonNegativeNumber(item.calories);
    if (calories !== undefined) ingredient.calories = Math.round(calories);
    for (const key of ["protein", "carbs", "fat"] as const) {
      const macro = toNonNegativeNumber(item[key]);
      if (macro !== undefined) ingredient[key] = Math.round(macro);
    }
    if (typeof item.note === "string" && item.note.trim()) {
      ingredient.note = item.note.trim();
    }
    results.push(ingredient);
  }
  return results.length > 0 ? results : fallback;
}

function normalizeMacros(
  raw: unknown,
  fallback: MacroSnapshot,
  ingredients: Ingredient[],
): MacroSnapshot {
  if (!isRecord(raw)) {
    const ingredientCalories = ingredients.reduce(
      (sum, item) => sum + (item.calories ?? 0),
      0,
    );
    return ingredientCalories > 0
      ? { ...fallback, calories: Math.round(ingredientCalories) }
      : fallback;
  }
  return {
    calories: toNumber(raw.calories, fallback.calories),
    protein: toNumber(raw.protein, fallback.protein),
    carbs: toNumber(raw.carbs, fallback.carbs),
    fat: toNumber(raw.fat, fallback.fat),
  };
}

function normalizeAssumptions(
  raw: unknown,
  fallback: Assumption[],
): Assumption[] {
  if (!Array.isArray(raw)) return fallback;
  const results: Assumption[] = [];
  for (const item of raw) {
    if (!isRecord(item)) continue;
    const label = typeof item.label === "string" ? item.label.trim() : "";
    const value = typeof item.value === "string" ? item.value.trim() : "";
    if (!label || !value) continue;
    const assumption: Assumption = { label, value };
    if (
      item.confidence === "low" ||
      item.confidence === "medium" ||
      item.confidence === "high"
    ) {
      assumption.confidence = item.confidence;
    }
    results.push(assumption);
  }
  return results;
}

export function normalizeClarifyOptions(raw: unknown): ClarifyOption[] {
  if (!Array.isArray(raw)) return [];
  const results: ClarifyOption[] = [];
  for (const item of raw) {
    if (typeof item === "string") {
      const label = item.trim();
      if (label) results.push({ label });
    } else if (isRecord(item)) {
      const label = typeof item.label === "string" ? item.label.trim() : "";
      if (!label) continue;
      const option: ClarifyOption = { label };
      if (
        typeof item.caloriesDelta === "number" &&
        Number.isFinite(item.caloriesDelta)
      ) {
        option.caloriesDelta = Math.round(item.caloriesDelta);
      }
      results.push(option);
    }
    if (results.length >= 4) break;
  }
  return results;
}

export function normalizeClarifyQuestions(raw: unknown): ClarifyQuestion[] {
  if (!Array.isArray(raw)) return [];
  const questions: ClarifyQuestion[] = [];
  for (const item of raw) {
    if (questions.length >= 3) break;
    if (!isRecord(item)) continue;
    const question =
      typeof item.question === "string" ? item.question.trim() : "";
    if (!question) continue;
    questions.push({
      id: `q-${questions.length}`,
      question,
      options: normalizeClarifyOptions(
        isRecord(item) ? item.options : undefined,
      ),
    });
  }
  return questions;
}

export function normalizeParseResponse(
  raw: Record<string, unknown>,
  input: ParseLlmInput,
): ParseLlmResult {
  const existing = input.currentDraft ?? {};
  const fallbackIngredients = Array.isArray(existing.ingredients)
    ? existing.ingredients
    : [];
  const fallbackMacros: MacroSnapshot = existing.macros ?? {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
  };
  const fallbackAssumptions = Array.isArray(existing.assumptions)
    ? existing.assumptions
    : [];

  const ingredients = normalizeIngredients(
    raw.ingredients,
    fallbackIngredients,
  );
  const macros = normalizeMacros(raw.macros, fallbackMacros, ingredients);

  const title =
    (typeof raw.title === "string" && raw.title.trim()) ||
    existing.title ||
    "Meal";

  const slot: Slot =
    isSlot(raw.slot)
      ? raw.slot
      : isSlot(existing.slot)
        ? existing.slot
        : (input.slot ?? "snack");

  const date =
    typeof raw.date === "string" && isDateKey(raw.date)
      ? raw.date
      : existing.date && isDateKey(existing.date)
        ? existing.date
        : input.date;

  let clarifyingQuestions = normalizeClarifyQuestions(
    raw.clarifyingQuestions,
  );
  // Backward-compatible fallback for single-question model output.
  if (
    clarifyingQuestions.length === 0 &&
    typeof raw.clarifyingQuestion === "string" &&
    raw.clarifyingQuestion.trim()
  ) {
    clarifyingQuestions = [
      {
        id: "q-0",
        question: raw.clarifyingQuestion.trim(),
        options: normalizeClarifyOptions(raw.clarifyingOptions),
      },
    ];
  }

  const assistantTurns = countAssistantTurns(input.history);
  const forceCommit = assistantTurns >= MAX_CLARIFYING_TURNS;
  const finalQuestions = forceCommit ? [] : clarifyingQuestions;
  const readyToCommit = forceCommit || finalQuestions.length === 0;

  const draft: MealDraft = {
    date,
    slot,
    title,
    ingredients,
    macros,
    assumptions: normalizeAssumptions(raw.assumptions, fallbackAssumptions),
    visualMode: "none",
  };

  return {
    draft,
    clarifyingQuestions: finalQuestions,
    readyToCommit,
  };
}

function getOpenCodeConfig(): {
  apiKey: string;
  model: string;
  baseUrl: string;
} {
  const apiKey = process.env.OPENCODE_API_KEY?.trim();
  if (!apiKey) {
    throw new LlmError("OPENCODE_API_KEY is not configured", 500);
  }
  const model =
    process.env.OPENCODE_MODEL?.trim() ||
    process.env.OPENAI_MODEL?.trim() ||
    DEFAULT_OPENCODE_MODEL;
  const baseUrl = (
    process.env.OPENCODE_BASE_URL?.trim() ||
    process.env.OPENAI_BASE_URL?.trim() ||
    DEFAULT_OPENCODE_BASE_URL
  ).replace(/\/+$/, "");
  return { apiKey, model, baseUrl };
}

function readProviderErrorMessage(value: unknown): string {
  const record = isRecord(value) ? value : null;
  if (!record) return "";

  if (typeof record.error === "string") return record.error;
  if (isRecord(record.error) && typeof record.error.message === "string") {
    return record.error.message;
  }
  if (typeof record.message === "string") {
    // Some SDK errors prefix the message with the HTTP status.
    return record.message.replace(/^\d{3}\s+/, "").trim();
  }
  return "";
}

function mapOpenCodeError(error: unknown): LlmError {
  if (error instanceof LlmError) return error;

  const record = isRecord(error) ? error : {};
  const status = typeof record.status === "number" ? record.status : undefined;
  const name = typeof record.name === "string" ? record.name : "";
  const message = typeof record.message === "string" ? record.message : "";

  if (
    name === "APIConnectionTimeoutError" ||
    name === "TimeoutError" ||
    name === "AbortError" ||
    /timed out|timeout/i.test(message)
  ) {
    return new LlmError("OpenCode API request timed out", 504);
  }

  if (status === 429) {
    return new LlmError(
      readProviderErrorMessage(error) || "OpenCode API rate limit reached",
      429,
    );
  }
  if (status === 401 || status === 403) {
    return new LlmError("OpenCode API authentication failed", 502);
  }
  if (status !== undefined) {
    const apiMessage = readProviderErrorMessage(error);
    return new LlmError(
      apiMessage
        ? `OpenCode API error: ${apiMessage}`
        : `OpenCode API error (${status})`,
      502,
    );
  }
  return new LlmError(
    message ? `Failed to reach OpenCode API: ${message}` : "Failed to reach OpenCode API",
    502,
  );
}

/**
 * Creates an OpenAI SDK client pointed at OpenCode's OpenAI-compatible
 * inference API. `x-opencode-session` / `User-Agent` are sent as default headers.
 */
function createOpenCodeSessionId(): string {
  const uuid =
    typeof globalThis.crypto?.randomUUID === "function"
      ? globalThis.crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  return `ses_${uuid}`;
}

export function createOpenCodeClient(options?: {
  apiKey?: string;
  baseUrl?: string;
  timeoutMs?: number;
}): OpenAI {
  const config = getOpenCodeConfig();
  return new OpenAI({
    apiKey: options?.apiKey ?? config.apiKey,
    baseURL: options?.baseUrl ?? config.baseUrl,
    timeout: options?.timeoutMs ?? OPENCODE_TIMEOUT_MS,
    maxRetries: 0,
    defaultHeaders: {
      "x-opencode-session": createOpenCodeSessionId(),
      "User-Agent": OPENCODE_USER_AGENT,
    },
  });
}

/**
 * Calls the OpenCode OpenAI-compatible chat completions endpoint via the
 * official `openai` SDK. Returns the raw assistant message text.
 */
export async function callOpenCodeChat(
  messages: ChatMessage[],
  options?: { timeoutMs?: number },
): Promise<string> {
  const { model } = getOpenCodeConfig();
  const client = createOpenCodeClient({ timeoutMs: options?.timeoutMs });

  let completion: OpenAI.Chat.Completions.ChatCompletion;
  try {
    completion = await client.chat.completions.create({
      model,
      messages: messages as OpenAI.Chat.Completions.ChatCompletionMessageParam[],
      temperature: 0.2,
      max_tokens: 2000,
      response_format: { type: "json_object" },
      // Meal parsing is extraction, not deep reasoning. Disabling reasoning keeps
      // responses fast and stops reasoning tokens from crowding out the JSON content.
      reasoning_effort: "none",
    });
  } catch (error) {
    throw mapOpenCodeError(error);
  }

  const content: unknown = completion.choices?.[0]?.message?.content;
  if (typeof content === "string") {
    return content;
  }
  if (Array.isArray(content)) {
    const text = content
      .map((part) =>
        isRecord(part) && typeof part.text === "string" ? part.text : "",
      )
      .join("");
    if (text) return text;
  }
  throw new LlmError("Model returned an empty response", 502);
}

export async function parseMealMessage(
  input: ParseLlmInput,
): Promise<ParseLlmResult> {
  const messages = buildMessages(input);
  const content = await callOpenCodeChat(messages);

  let raw: Record<string, unknown>;
  try {
    raw = extractJsonObject(content);
  } catch {
    // Retry once asking the model to repair its output.
    const repairMessages: ChatMessage[] = [
      ...messages,
      { role: "assistant", content: content.slice(0, 4000) },
      {
        role: "user",
        content:
          "Your previous response was not valid JSON. Return ONLY the JSON object matching the schema, with no markdown or extra text.",
      },
    ];
    const repairedContent = await callOpenCodeChat(repairMessages);
    raw = extractJsonObject(repairedContent);
  }

  return normalizeParseResponse(raw, input);
}
