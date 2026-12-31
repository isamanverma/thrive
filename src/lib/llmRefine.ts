import type { MealDraft } from "./mealEntry";
import {
  isRecord,
  LlmError,
  type ChatMessage,
  type LlmUserContext,
} from "./llmCore";
import {
  callJsonWithRepair,
  cleanText,
  formatUserContextForPrompt,
  UNTRUSTED_DATA_RULE,
  untrustedBlock,
} from "./llmPrompt";

export type RefineReason = "assumption" | "brand" | "portion";

export interface RefineQuestion {
  id: string;
  question: string;
  reason: RefineReason;
  ingredientName?: string;
  options: { label: string }[];
  allowCustom: boolean;
}

export type RefineAnswers = { question: string; answer: string }[];

export interface RefineQuestionsInput {
  draft: Partial<MealDraft>;
  userContext?: LlmUserContext | null;
}

const MAX_REFINE_QUESTIONS = 4;
const MAX_REFINE_OPTIONS = 4;

export function buildFallbackRefineQuestions(
  draft: Partial<MealDraft>,
): RefineQuestion[] {
  const questions: Array<Omit<RefineQuestion, "id">> = [];
  const seen = new Set<string>();
  const addQuestion = (question: Omit<RefineQuestion, "id">): void => {
    if (questions.length >= MAX_REFINE_QUESTIONS) return;
    const key = question.question.toLowerCase();
    if (!question.question || seen.has(key)) return;
    seen.add(key);
    questions.push(question);
  };

  const assumptions = Array.isArray(draft?.assumptions)
    ? draft.assumptions
    : [];
  for (const assumption of assumptions) {
    if (questions.length >= 2) break;
    const label = cleanText(assumption?.label, 120);
    const value = cleanText(assumption?.value, 120);
    if (!label || !value) continue;
    const numeric = /\d/.test(value);
    addQuestion({
      question: `Was ${label} closer to ${value}?`.slice(0, 300),
      reason: "assumption",
      options: numeric
        ? [{ label: value }, { label: "Less" }, { label: "More" }]
        : [{ label: value }, { label: "Different" }, { label: "Not sure" }],
      allowCustom: false,
    });
  }

  const ingredients = Array.isArray(draft?.ingredients)
    ? draft.ingredients.filter(
        (item) =>
          item &&
          typeof item.name === "string" &&
          item.name.trim().length > 0,
      )
    : [];
  const ranked = ingredients
    .map((ingredient, index) => ({ ingredient, index }))
    .sort((a, b) => {
      const calorieDiff =
        (b.ingredient.calories ?? 0) - (a.ingredient.calories ?? 0);
      if (calorieDiff !== 0) return calorieDiff;
      return a.index - b.index;
    })
    .map((entry) => entry.ingredient);

  const maxBrandQuestions = questions.length >= 2 ? 2 : 3;
  let brandQuestions = 0;
  for (const ingredient of ranked) {
    if (
      questions.length >= MAX_REFINE_QUESTIONS ||
      brandQuestions >= maxBrandQuestions
    ) {
      break;
    }
    const name = cleanText(ingredient.name, 120);
    if (!name) continue;
    const before = questions.length;
    addQuestion({
      question: `Which brand or type of ${name}?`.slice(0, 300),
      reason: "brand",
      ingredientName: name,
      options: [
        { label: "Generic / homemade" },
        { label: "Store brand" },
        { label: "Restaurant" },
      ],
      allowCustom: true,
    });
    if (questions.length > before) brandQuestions += 1;
  }

  const title = cleanText(draft?.title, 80) || "this meal";
  if (questions.length < 2) {
    addQuestion({
      question: `Was the portion of ${title} about the size you usually eat?`,
      reason: "portion",
      options: [
        { label: "Estimated portion" },
        { label: "Smaller portion" },
        { label: "Larger portion" },
      ],
      allowCustom: false,
    });
  }
  if (questions.length < 2) {
    addQuestion({
      question: `Did ${title} include cooking oil, butter, sauce, or a drink?`,
      reason: "assumption",
      options: [
        { label: "No extras" },
        { label: "Small amount" },
        { label: "Generous amount" },
      ],
      allowCustom: false,
    });
  }

  return questions
    .slice(0, MAX_REFINE_QUESTIONS)
    .map((question, index) => ({ id: `q-${index}`, ...question }));
}

function normalizeRefineOptions(raw: unknown): { label: string }[] {
  if (!Array.isArray(raw)) return [];
  const options: { label: string }[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (options.length >= MAX_REFINE_OPTIONS) break;
    const label =
      typeof item === "string"
        ? cleanText(item, 80)
        : isRecord(item)
          ? cleanText(item.label, 80)
          : "";
    if (!label) continue;
    const key = label.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    options.push({ label });
  }
  return options;
}

export function normalizeRefineQuestions(raw: unknown): RefineQuestion[] {
  if (!Array.isArray(raw)) return [];
  const questions: RefineQuestion[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (questions.length >= MAX_REFINE_QUESTIONS) break;
    if (!isRecord(item)) continue;
    const question = cleanText(item.question, 300);
    if (!question) continue;
    const key = question.toLowerCase();
    if (seen.has(key)) continue;
    const rawReason =
      typeof item.reason === "string"
        ? item.reason.trim().toLowerCase()
        : "";
    const reason: RefineReason =
      rawReason === "brand" || rawReason === "portion"
        ? rawReason
        : "assumption";
    const options = normalizeRefineOptions(item.options);
    if (options.length === 0) continue;
    if (options.length === 1) options.push({ label: "Not sure" });
    const normalized: RefineQuestion = {
      id: `q-${questions.length}`,
      question,
      reason,
      options: options.slice(0, MAX_REFINE_OPTIONS),
      allowCustom: reason === "brand" ? true : item.allowCustom === true,
    };
    const ingredientName = cleanText(item.ingredientName, 120);
    if (ingredientName) normalized.ingredientName = ingredientName;
    seen.add(key);
    questions.push(normalized);
  }
  return questions;
}

const REFINE_SCHEMA = `{
  "questions": [
    {
      "question": "string",
      "reason": "assumption | brand | portion",
      "ingredientName": "string (optional, exact ingredient name from the draft)",
      "options": [{ "label": "string" }],
      "allowCustom": false
    }
  ]
}`;

const REFINE_SYSTEM_PROMPT = `You are Thrive's meal estimate reviewer. The meal draft already has estimated ingredients, macros, and assumptions. Ask the user only the most useful questions to verify or correct assumptions and brand/type details that could materially change calories or macros.

Rules:
- Return ONLY a single JSON object matching this schema:
${REFINE_SCHEMA}
- ${UNTRUSTED_DATA_RULE}
- Ask 2 to 4 questions (never more than 4). Never pad with generic, preference, health, or "anything else?" questions.
- Prefer questions about the draft's assumptions: confirm the estimated portion/value or offer less/more. Ask about brand or type only for the 1–3 most calorie-relevant ingredients where the brand/type materially changes calories (e.g. Greek yogurt, protein powder, milk, bread, cheese, sauces, packaged snacks, restaurant items).
- Every question must name the exact food from THIS draft and target one high-impact ambiguity (roughly >=10% or >=80 kcal).
- Do not ask about details already fixed in the draft.
- Each question needs 2–4 concrete short option labels; the first option may be the current estimate. Set allowCustom true ONLY for brand/type questions (so the user can type a brand); otherwise false.
- Include ingredientName for ingredient-specific questions, copied from the draft ingredient name.
- Set reason to "assumption", "brand", or "portion".
- Respect user diet preferences strictly: never suggest or assume foods that conflict.
- Do not include markdown, commentary, or code fences.`;

function buildRefineMessages(input: RefineQuestionsInput): ChatMessage[] {
  const draft = input.draft ?? {};
  const blocks = [
    untrustedBlock("meal_draft", {
      title: draft.title ?? "",
      ingredients: draft.ingredients ?? [],
      macros: draft.macros ?? null,
      assumptions: draft.assumptions ?? [],
    }),
  ];
  const userContext = formatUserContextForPrompt(input.userContext);
  if (userContext) blocks.push(untrustedBlock("user_context", userContext));
  return [
    { role: "system", content: REFINE_SYSTEM_PROMPT },
    { role: "user", content: blocks.join("\n") },
  ];
}

export async function generateRefineQuestions(
  input: RefineQuestionsInput,
  options?: { timeoutMs?: number },
): Promise<RefineQuestion[]> {
  const messages = buildRefineMessages(input);
  const raw = await callJsonWithRepair(
    messages,
    (value) => Array.isArray(value.questions) && value.questions.length > 0,
    options,
  );
  if (!Array.isArray(raw.questions)) {
    throw new LlmError("Model returned invalid refine questions", 502);
  }
  const questions = normalizeRefineQuestions(raw.questions);
  if (questions.length === 0) {
    throw new LlmError("Model returned no refine questions", 502);
  }
  return questions;
}
