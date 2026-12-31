import {
  callOpenCodeChat,
  countAssistantTurns,
  extractJsonObject,
  isRecord,
  normalizeAssumptions,
  normalizeIngredients,
  normalizeMacros,
  type ChatMessage,
  type LlmUserContext,
} from "./llmCore";
import {
  isSlot,
  type ChatTurn,
  type MacroSnapshot,
  type MealDraft,
  type MealEntryView,
  type Slot,
} from "./mealEntry";
import { isDateKey } from "./mealDate";

export {
  callOpenCodeChat,
  streamOpenCodeChat,
  countAssistantTurns,
  createOpenCodeClient,
  DEFAULT_OPENCODE_BASE_URL,
  DEFAULT_OPENCODE_MODEL,
  extractJsonObject,
  LlmError,
  OPENCODE_TIMEOUT_MS,
  OPENCODE_USER_AGENT,
  type LlmUserContext,
} from "./llmCore";

export {
  buildFallbackRefineQuestions,
  generateRefineQuestions,
  normalizeRefineQuestions,
  type RefineAnswers,
  type RefineQuestion,
  type RefineQuestionsInput,
  type RefineReason,
} from "./llmRefine";

export {
  updateMealFromSearch,
  type MealSource,
  type SearchedMealUpdate,
  type UpdateMealFromSearchInput,
} from "./llmMealSearch";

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

export async function parseMealMessage(
  input: ParseLlmInput,
): Promise<ParseLlmResult> {
  const messages = buildMessages(input);
  const content = await callOpenCodeChat(messages);

  let raw: Record<string, unknown>;
  try {
    raw = extractJsonObject(content);
  } catch {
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
