import OpenAI from "openai";

import type {
  Assumption,
  ChatTurn,
  Ingredient,
  MacroSnapshot,
  MacroTargets,
} from "./mealEntry";

export const DEFAULT_OPENCODE_BASE_URL =
  "https://opencode.ai/inference/go/openai/v1";
export const DEFAULT_OPENCODE_MODEL = "iceman-contributor-free";
export const OPENCODE_USER_AGENT = "my-coding-agent/1.0";
export const OPENCODE_TIMEOUT_MS = 20000;

export interface LlmUserContext {
  goals?: string | null;
  dietPreferences?: string | null;
  activityLevel?: string | null;
  targets?: MacroTargets | null;
}

export class LlmError extends Error {
  status: number;

  constructor(message: string, status = 502) {
    super(message);
    this.name = "LlmError";
    this.status = status;
  }
}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

const MAX_INGREDIENTS = 100;
const MAX_INGREDIENT_NAME = 120;
const MAX_INGREDIENT_UNIT = 40;
const MAX_INGREDIENT_NOTE = 300;
const MAX_INGREDIENT_AMOUNT = 100_000;
const MAX_MACRO_VALUE = 1_000_000;
const MAX_ASSUMPTIONS = 50;
const MAX_ASSUMPTION_LABEL = 120;
const MAX_ASSUMPTION_VALUE = 300;

export function isRecord(value: unknown): value is Record<string, unknown> {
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

function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function countAssistantTurns(history: ChatTurn[]): number {
  return history.filter((turn) => turn.role === "assistant").length;
}

export function normalizeIngredients(
  raw: unknown,
  fallback: Ingredient[],
): Ingredient[] {
  if (!Array.isArray(raw)) return fallback;
  const results: Ingredient[] = [];
  for (const item of raw) {
    if (results.length >= MAX_INGREDIENTS) break;
    if (!isRecord(item)) continue;
    const name =
      typeof item.name === "string"
        ? item.name.trim().slice(0, MAX_INGREDIENT_NAME).trim()
        : "";
    if (!name) continue;
    const rawAmount =
      typeof item.amount === "number" && Number.isFinite(item.amount)
        ? item.amount
        : 1;
    const amount = Math.min(MAX_INGREDIENT_AMOUNT, Math.max(0, rawAmount));
    const unit =
      typeof item.unit === "string" && item.unit.trim()
        ? item.unit.trim().slice(0, MAX_INGREDIENT_UNIT).trim()
        : "serving";
    const ingredient: Ingredient = { name, amount, unit };
    const calories = toNonNegativeNumber(item.calories);
    if (calories !== undefined) {
      ingredient.calories = clampInt(calories, 0, MAX_INGREDIENT_AMOUNT);
    }
    for (const key of ["protein", "carbs", "fat"] as const) {
      const macro = toNonNegativeNumber(item[key]);
      if (macro !== undefined) {
        ingredient[key] = clampInt(macro, 0, MAX_INGREDIENT_AMOUNT);
      }
    }
    if (typeof item.note === "string") {
      const note = item.note.trim().slice(0, MAX_INGREDIENT_NOTE).trim();
      if (note) ingredient.note = note;
    }
    results.push(ingredient);
  }
  return results.length > 0 ? results : fallback;
}

export function normalizeMacros(
  raw: unknown,
  fallback: MacroSnapshot,
  ingredients: Ingredient[],
): MacroSnapshot {
  const fallbackMacros: MacroSnapshot = {
    calories: clampInt(fallback.calories, 0, MAX_MACRO_VALUE),
    protein: clampInt(fallback.protein, 0, MAX_MACRO_VALUE),
    carbs: clampInt(fallback.carbs, 0, MAX_MACRO_VALUE),
    fat: clampInt(fallback.fat, 0, MAX_MACRO_VALUE),
  };
  if (!isRecord(raw)) {
    const ingredientCalories = ingredients.reduce(
      (sum, item) => sum + (item.calories ?? 0),
      0,
    );
    return ingredientCalories > 0
      ? {
          ...fallbackMacros,
          calories: clampInt(ingredientCalories, 0, MAX_MACRO_VALUE),
        }
      : fallbackMacros;
  }
  return {
    calories: clampInt(
      toNumber(raw.calories, fallbackMacros.calories),
      0,
      MAX_MACRO_VALUE,
    ),
    protein: clampInt(
      toNumber(raw.protein, fallbackMacros.protein),
      0,
      MAX_MACRO_VALUE,
    ),
    carbs: clampInt(
      toNumber(raw.carbs, fallbackMacros.carbs),
      0,
      MAX_MACRO_VALUE,
    ),
    fat: clampInt(toNumber(raw.fat, fallbackMacros.fat), 0, MAX_MACRO_VALUE),
  };
}

export function normalizeAssumptions(
  raw: unknown,
  fallback: Assumption[],
): Assumption[] {
  if (!Array.isArray(raw)) return fallback;
  const results: Assumption[] = [];
  for (const item of raw) {
    if (results.length >= MAX_ASSUMPTIONS) break;
    if (!isRecord(item)) continue;
    const label =
      typeof item.label === "string"
        ? item.label.trim().slice(0, MAX_ASSUMPTION_LABEL).trim()
        : "";
    const value =
      typeof item.value === "string"
        ? item.value.trim().slice(0, MAX_ASSUMPTION_VALUE).trim()
        : "";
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

/**
 * Stream a plain-text chat completion from OpenCode. Yields text deltas as
 * they arrive; errors are mapped to LlmError like callOpenCodeChat.
 */
export async function* streamOpenCodeChat(
  messages: ChatMessage[],
  options?: { timeoutMs?: number; maxTokens?: number },
): AsyncGenerator<string, void, unknown> {
  const { model } = getOpenCodeConfig();
  const client = createOpenCodeClient({ timeoutMs: options?.timeoutMs });

  let stream: AsyncIterable<OpenAI.Chat.Completions.ChatCompletionChunk>;
  try {
    stream = await client.chat.completions.create({
      model,
      messages: messages as OpenAI.Chat.Completions.ChatCompletionMessageParam[],
      temperature: 0.3,
      max_tokens: options?.maxTokens ?? 600,
      reasoning_effort: "none",
      stream: true,
    });
  } catch (error) {
    throw mapOpenCodeError(error);
  }

  try {
    for await (const chunk of stream) {
      const content = chunk.choices?.[0]?.delta?.content;
      if (typeof content === "string" && content) {
        yield content;
      }
    }
  } catch (error) {
    throw mapOpenCodeError(error);
  }
}
