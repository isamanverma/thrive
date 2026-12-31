import type { MealDraft, MacroSnapshot } from "./mealEntry";
import {
  isRecord,
  normalizeAssumptions,
  normalizeIngredients,
  normalizeMacros,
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
import type { RefineAnswers } from "./llmRefine";
import { isSafeFetchUrl } from "./webSearchUrl";
import type { NutritionEvidence } from "./webSearch";

export interface MealSource {
  title: string;
  url: string;
}

export interface SearchedMealUpdate {
  draft: Pick<MealDraft, "title" | "ingredients" | "macros" | "assumptions">;
  sources: MealSource[];
  usedSearch?: boolean;
}

export interface UpdateMealFromSearchInput {
  draft: Partial<MealDraft>;
  answers: RefineAnswers;
  evidence: NutritionEvidence[];
  userContext?: LlmUserContext | null;
}

const MAX_FACT_SNIPPET = 240;
const MAX_EVIDENCE_SOURCES = 4;

const SEARCH_UPDATE_SCHEMA = `{
  "title": "string",
  "ingredients": [
    {
      "name": "string",
      "amount": 0,
      "unit": "string",
      "calories": 0,
      "protein": 0,
      "carbs": 0,
      "fat": 0,
      "note": "string (optional)"
    }
  ],
  "macros": { "calories": 0, "protein": 0, "carbs": 0, "fat": 0 },
  "assumptions": [
    { "label": "string", "value": "string", "confidence": "low | medium | high" }
  ],
  "sources": [{ "title": "string", "url": "string" }]
}`;

const SEARCH_UPDATE_SYSTEM_PROMPT = `You are Thrive's meal estimate updater. Update a meal draft using the user's answers and the provided web nutrition evidence.

Rules:
- Return ONLY a single JSON object matching this schema:
${SEARCH_UPDATE_SCHEMA}
- ${UNTRUSTED_DATA_RULE}
- Use the user's answers as authoritative (brand/type, portion, cooking method, etc.) and use the search evidence for nutrition values. Prefer official brand pages and clearly labeled nutrition facts. Use per-100g or per-serving values and scale them to the ingredient's amount and unit.
- Keep the ingredient structure from Current draft. Update names/amounts/units only as needed. Note the brand/type in the ingredient name or optional note (e.g. name "Greek yogurt (Fage 2%)" or note "Fage 2%").
- For ingredients without matching evidence or answers, keep the existing estimated values from Current draft.
- Return updated macros for the whole meal (calories, protein g, carbs g, fat g); per-ingredient macros should roughly add up to the meal macros.
- Keep assumptions short and record what you relied on, with confidence "low" | "medium" | "high". When a value comes from a specific brand or source, add a short assumption such as label "Greek yogurt", value "Fage 2% · per 170g cup", confidence "high".
- sources: include ONLY URLs that appear in the provided Evidence and that you actually used (or that directly support an updated value), max 4, each with title and url copied from Evidence. Never invent URLs; return [] if no evidence URL was used.
- If the user's answers conflict with evidence, follow the user's answers for brand/type/portion and use the best matching evidence.
- Respect user diet preferences strictly: never introduce foods that conflict with them.
- Do not include personal identifiers. All numbers must be non-negative.
- Do not include markdown, commentary, or code fences.`;

function compactEvidence(evidence: NutritionEvidence[]) {
  return (Array.isArray(evidence) ? evidence : [])
    .slice(0, 4)
    .map((entry) => ({
      query: cleanText(entry?.query, 160),
      ...(entry?.ingredient
        ? { ingredient: cleanText(entry.ingredient, 120) }
        : {}),
      results: (Array.isArray(entry?.results) ? entry.results : [])
        .slice(0, 4)
        .map((result) => ({
          title: cleanText(result?.title, 200),
          url: cleanText(result?.url, 500),
          snippet: cleanText(result?.snippet, MAX_FACT_SNIPPET),
        })),
      facts: (Array.isArray(entry?.facts) ? entry.facts : [])
        .slice(0, 3)
        .map((item) => ({
          url: cleanText(item?.url, 500),
          title: cleanText(item?.title, 200),
          facts: (Array.isArray(item?.facts) ? item.facts : [])
            .slice(0, 5)
            .map((fact) => cleanText(fact, MAX_FACT_SNIPPET)),
        })),
    }));
}

function buildSearchUpdateMessages(
  input: UpdateMealFromSearchInput,
): ChatMessage[] {
  const draft = input.draft ?? {};
  const safeAnswers = (Array.isArray(input.answers) ? input.answers : [])
    .slice(0, 8)
    .map((item) => ({
      question: cleanText(item?.question, 300),
      answer: cleanText(item?.answer, 300),
    }))
    .filter((item) => item.question && item.answer);
  const blocks = [
    untrustedBlock("meal_draft", {
      title: draft.title ?? "",
      ingredients: draft.ingredients ?? [],
      macros: draft.macros ?? null,
      assumptions: draft.assumptions ?? [],
    }),
    untrustedBlock("user_answers", safeAnswers),
    untrustedBlock("web_evidence", compactEvidence(input.evidence)),
  ];
  const userContext = formatUserContextForPrompt(input.userContext);
  if (userContext) blocks.push(untrustedBlock("user_context", userContext));
  return [
    { role: "system", content: SEARCH_UPDATE_SYSTEM_PROMPT },
    {
      role: "user",
      content: `${blocks.join("\n")}\n\nUpdate the meal draft using my answers and the provided nutrition evidence.`,
    },
  ];
}

function normalizeSourceUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 2048) return null;
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  return url.toString();
}

function isAllowedSourceUrl(value: string): boolean {
  const normalized = normalizeSourceUrl(value);
  return Boolean(normalized && isSafeFetchUrl(normalized));
}

function hostnameFromUrl(url: string): string {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return "source";
  }
}

function collectEvidenceUrls(
  evidence: NutritionEvidence[],
): Map<string, string> {
  const allowed = new Map<string, string>();
  for (const entry of Array.isArray(evidence) ? evidence : []) {
    for (const result of Array.isArray(entry?.results) ? entry.results : []) {
      const url = normalizeSourceUrl(result?.url);
      if (url && isAllowedSourceUrl(url) && !allowed.has(url)) {
        allowed.set(url, cleanText(result?.title, 200) || hostnameFromUrl(url));
      }
    }
    for (const item of Array.isArray(entry?.facts) ? entry.facts : []) {
      const url = normalizeSourceUrl(item?.url);
      if (url && isAllowedSourceUrl(url) && !allowed.has(url)) {
        allowed.set(url, cleanText(item?.title, 200) || hostnameFromUrl(url));
      }
    }
  }
  return allowed;
}

function normalizeSources(
  raw: unknown,
  evidence: NutritionEvidence[],
): MealSource[] {
  const allowed = collectEvidenceUrls(evidence);
  if (allowed.size === 0) return [];
  const sources: MealSource[] = [];
  const seen = new Set<string>();

  if (!Array.isArray(raw)) {
    // Only fall back to available evidence URLs when the model omitted sources.
    for (const [url, title] of allowed) {
      if (sources.length >= 2) break;
      seen.add(url);
      sources.push({ title: title || hostnameFromUrl(url), url });
    }
    return sources;
  }

  for (const item of raw) {
    if (sources.length >= MAX_EVIDENCE_SOURCES) break;
    const url = normalizeSourceUrl(
      typeof item === "string"
        ? item
        : isRecord(item)
          ? item.url
          : undefined,
    );
    if (!url || !isAllowedSourceUrl(url) || !allowed.has(url) || seen.has(url)) {
      continue;
    }
    const title =
      (isRecord(item) ? cleanText(item.title, 200) : "") ||
      allowed.get(url) ||
      hostnameFromUrl(url);
    seen.add(url);
    sources.push({ title, url });
  }
  return sources;
}

function hasUsableUpdateFields(raw: Record<string, unknown>): boolean {
  const hasTitle =
    typeof raw.title === "string" && raw.title.trim().length > 0;
  const hasIngredients =
    Array.isArray(raw.ingredients) && raw.ingredients.length > 0;
  const hasMacros = isRecord(raw.macros);
  const hasAssumptions =
    Array.isArray(raw.assumptions) && raw.assumptions.length > 0;
  return hasTitle || hasIngredients || hasMacros || hasAssumptions;
}

function normalizeSearchedUpdate(
  raw: Record<string, unknown>,
  input: UpdateMealFromSearchInput,
): SearchedMealUpdate {
  const existing = input.draft ?? {};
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
  const fallbackTitle = cleanText(existing.title, 200) || "Meal";

  if (!hasUsableUpdateFields(raw)) {
    return {
      draft: {
        title: fallbackTitle,
        ingredients: normalizeIngredients(
          fallbackIngredients,
          fallbackIngredients,
        ),
        macros: normalizeMacros(
          fallbackMacros,
          fallbackMacros,
          fallbackIngredients,
        ),
        assumptions: normalizeAssumptions(
          fallbackAssumptions,
          fallbackAssumptions,
        ),
      },
      sources: [],
      usedSearch: false,
    };
  }

  const ingredients = normalizeIngredients(
    raw.ingredients,
    fallbackIngredients,
  );
  const macros = normalizeMacros(raw.macros, fallbackMacros, ingredients);
  const title = cleanText(raw.title, 200) || fallbackTitle;
  const assumptions = normalizeAssumptions(raw.assumptions, fallbackAssumptions);
  const sources = normalizeSources(raw.sources, input.evidence ?? []);
  const evidenceHasFacts = (
    Array.isArray(input.evidence) ? input.evidence : []
  ).some((entry) => Array.isArray(entry?.facts) && entry.facts.length > 0);

  return {
    draft: { title, ingredients, macros, assumptions },
    sources,
    usedSearch: evidenceHasFacts,
  };
}

export async function updateMealFromSearch(
  input: UpdateMealFromSearchInput,
  options?: { timeoutMs?: number },
): Promise<SearchedMealUpdate> {
  const messages = buildSearchUpdateMessages(input);
  const raw = await callJsonWithRepair(messages, undefined, options);
  return normalizeSearchedUpdate(raw, input);
}
