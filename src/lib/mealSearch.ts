import {
  parseMealPatch,
  ValidationError,
  type Assumption,
  type Ingredient,
  type MacroSnapshot,
} from "./mealEntry";
import type { RefineAnswers } from "./llmRefine";

export interface SearchQuerySeed {
  query: string;
  ingredient?: string;
}

export interface ComposerDraftInput {
  title: string;
  ingredients: Ingredient[];
  assumptions: Assumption[];
  macros?: MacroSnapshot;
}

export const MAX_SEARCH_QUERIES = 4;
export const MAX_REFINE_ANSWERS = 8;
export const MAX_ANSWER_LENGTH = 300;
export const MAX_SEARCH_QUERY_LENGTH = 160;

const SEARCH_KEYWORDS_SUFFIX = " calories protein carbs fat";
const GENERIC_ANSWER_RE =
  /^(?:less|more|about the same|same|skip|none|no extras|small amount|generous amount|generic(?:\s*\/\s*homemade)?|homemade|store brand|restaurant|estimated portion|smaller portion|larger portion|not sure|no|yes|ok|okay)$/i;
const PORTION_UNIT_RE =
  /\b(?:\d+(?:[.,/]\d+)?|half|quarter|one|two|three|four|small|medium|large|larger|smaller|double|single|extra)\s*(?:g|kg|mg|oz|ml|l|cups?|tbsp|tablespoons?|tsp|teaspoons?|slices?|pieces?|servings?|portions?|bowls?|cans?|bottles?|packs?|packets?|bars?|eggs?|handfuls?)\b/i;
const SINGLE_NUMBER_RE = /^\d+(?:[.,/]\d+)?$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function collapseWhitespace(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

export function isGenericAnswer(answer: string): boolean {
  const clean = collapseWhitespace(String(answer ?? ""));
  if (!clean) return true;
  return GENERIC_ANSWER_RE.test(clean);
}

function sanitizeComponent(value: unknown, maxLength: number): string {
  const clean = String(value ?? "")
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/https?:\/\/\S+/gi, " ")
    .replace(/www\.\S+/gi, " ")
    .replace(/[<>{}"`]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return clean.slice(0, maxLength).trim();
}

/** Strip URLs/control chars, condense whitespace, and cap query length. */
export function sanitizeSearchQuery(value: string): string {
  const clean = sanitizeComponent(value, MAX_SEARCH_QUERY_LENGTH);
  return clean;
}

export function looksLikePortionAnswer(answer: string): boolean {
  const clean = collapseWhitespace(String(answer ?? ""));
  if (!clean) return false;
  if (PORTION_UNIT_RE.test(clean)) return true;
  if (SINGLE_NUMBER_RE.test(clean)) return true;
  return /\b(?:portion|portions|serving|servings|smaller|larger|half|quarter)\b/i.test(
    clean,
  );
}

/**
 * Compose a query from clamped components so the nutrition keyword suffix is
 * always preserved and the resulting query stays <=160 chars.
 */
function composeSearchQuery(
  parts: Array<{ value: unknown; max: number }>,
): string {
  const maxBody = MAX_SEARCH_QUERY_LENGTH - SEARCH_KEYWORDS_SUFFIX.length;
  const pieces: string[] = [];
  let used = 0;
  for (const part of parts) {
    const cleaned = sanitizeComponent(part.value, part.max);
    if (!cleaned) continue;
    const separator = pieces.length > 0 ? 1 : 0;
    const remaining = maxBody - used - separator;
    if (remaining <= 0) break;
    const piece =
      cleaned.length > remaining
        ? cleaned.slice(0, remaining).trim()
        : cleaned;
    if (!piece) continue;
    pieces.push(piece);
    used += separator + piece.length;
  }
  const body = pieces.join(" ").trim();
  if (!body) return "";
  return sanitizeSearchQuery(`${body}${SEARCH_KEYWORDS_SUFFIX}`);
}

function normalizeForMatch(value: string): string {
  return collapseWhitespace(value).toLowerCase();
}

function findMatchingIngredient(
  ingredients: Ingredient[],
  question: string,
  answer: string,
): Ingredient | undefined {
  const haystack = `${normalizeForMatch(question)} ${normalizeForMatch(answer)}`;
  let best: Ingredient | undefined;
  let bestLength = 0;
  for (const ingredient of ingredients) {
    const name = normalizeForMatch(ingredient.name);
    if (!name) continue;
    if (haystack.includes(name) && name.length > bestLength) {
      best = ingredient;
      bestLength = name.length;
    }
  }
  return best;
}

function ingredientQuery(ingredient: Ingredient): string {
  return composeSearchQuery([
    { value: ingredient.name, max: 90 },
    { value: ingredient.amount, max: 20 },
    { value: ingredient.unit, max: 20 },
  ]);
}

/**
 * Deterministically derive up to 4 concise search queries from the draft and
 * the user's refine answers. Custom non-generic answers (brand/type or portion)
 * are paired with their matched ingredient; remaining slots cover ingredients.
 */
export function buildSearchQueries(
  draft: Partial<Pick<ComposerDraftInput, "title" | "ingredients">>,
  answers: RefineAnswers = [],
): SearchQuerySeed[] {
  const queries: SearchQuerySeed[] = [];
  const seen = new Set<string>();
  const pushQuery = (query: string, ingredient?: string): boolean => {
    if (queries.length >= MAX_SEARCH_QUERIES) return false;
    const clean = sanitizeSearchQuery(query);
    if (!clean) return false;
    const key = clean.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    queries.push(ingredient ? { query: clean, ingredient } : { query: clean });
    return true;
  };

  const ingredients = Array.isArray(draft?.ingredients)
    ? draft.ingredients.filter(
        (item) =>
          item &&
          typeof item.name === "string" &&
          item.name.trim().length > 0,
      )
    : [];

  const cleanTitle = sanitizeComponent(draft?.title, 80);

  const safeAnswers = Array.isArray(answers)
    ? answers.slice(0, MAX_REFINE_ANSWERS)
    : [];
  const answerQueries: SearchQuerySeed[] = [];
  for (const item of safeAnswers) {
    if (!isRecord(item)) continue;
    const question =
      typeof item.question === "string" ? collapseWhitespace(item.question) : "";
    const answer =
      typeof item.answer === "string" ? collapseWhitespace(item.answer) : "";
    if (!question || !answer || answer.length < 2 || isGenericAnswer(answer)) {
      continue;
    }
    const matched = findMatchingIngredient(ingredients, question, answer);
    if (matched) {
      const ingredientName = sanitizeComponent(matched.name, 90);
      const answerComponent = sanitizeComponent(answer, 80);
      const portionLike = looksLikePortionAnswer(answer);
      const parts = portionLike
        ? [
            { value: answerComponent, max: 80 },
            { value: ingredientName, max: 90 },
          ]
        : [
            { value: answerComponent, max: 80 },
            { value: ingredientName, max: 90 },
            { value: matched.amount, max: 20 },
            { value: matched.unit, max: 20 },
          ];
      const query = composeSearchQuery(parts);
      if (query) {
        answerQueries.push({
          query,
          ingredient: matched.name.trim().slice(0, 120),
        });
      }
    } else if (cleanTitle) {
      const query = composeSearchQuery([
        { value: answer, max: 80 },
        { value: cleanTitle, max: 80 },
      ]);
      if (query) answerQueries.push({ query });
    }
    if (answerQueries.length >= 2) break;
  }
  for (const seed of answerQueries) {
    pushQuery(seed.query, seed.ingredient);
  }

  const ranked = ingredients
    .map((ingredient, index) => ({ ingredient, index }))
    .sort((a, b) => {
      const calorieDiff =
        (b.ingredient.calories ?? 0) - (a.ingredient.calories ?? 0);
      if (calorieDiff !== 0) return calorieDiff;
      const amountDiff = (b.ingredient.amount ?? 0) - (a.ingredient.amount ?? 0);
      if (amountDiff !== 0) return amountDiff;
      return a.index - b.index;
    })
    .map((entry) => entry.ingredient);

  for (const ingredient of ranked) {
    if (queries.length >= MAX_SEARCH_QUERIES) break;
    pushQuery(ingredientQuery(ingredient), ingredient.name.trim().slice(0, 120));
  }

  return queries.slice(0, MAX_SEARCH_QUERIES);
}

/** Validate and normalize `{ question, answer }` refine answers (max 8). */
export function parseRefineAnswers(raw: unknown): RefineAnswers {
  if (!Array.isArray(raw)) {
    throw new ValidationError("answers must be an array");
  }
  if (raw.length > MAX_REFINE_ANSWERS) {
    throw new ValidationError(
      `answers must have at most ${MAX_REFINE_ANSWERS} items`,
    );
  }
  return raw.map((item, index) => {
    if (!isRecord(item)) {
      throw new ValidationError(`answers[${index}] must be an object`);
    }
    if (typeof item.question !== "string" || !item.question.trim()) {
      throw new ValidationError(`answers[${index}].question is required`);
    }
    if (typeof item.answer !== "string" || !item.answer.trim()) {
      throw new ValidationError(`answers[${index}].answer is required`);
    }
    const question = collapseWhitespace(item.question);
    const answer = collapseWhitespace(item.answer);
    if (question.length > MAX_ANSWER_LENGTH) {
      throw new ValidationError(
        `answers[${index}].question must be ${MAX_ANSWER_LENGTH} characters or fewer`,
      );
    }
    if (answer.length > MAX_ANSWER_LENGTH) {
      throw new ValidationError(
        `answers[${index}].answer must be ${MAX_ANSWER_LENGTH} characters or fewer`,
      );
    }
    return { question, answer };
  });
}

/**
 * Tolerantly validate a composer draft for refine/search routes. Requires a
 * non-empty title and ingredients; assumptions default to []; macros optional.
 */
export function parseComposerDraft(raw: unknown): ComposerDraftInput {
  if (!isRecord(raw)) {
    throw new ValidationError("draft must be an object");
  }
  if (raw.title === undefined) {
    throw new ValidationError("draft.title is required");
  }
  if (raw.ingredients === undefined) {
    throw new ValidationError("draft.ingredients is required");
  }
  const filtered: Record<string, unknown> = {
    title: raw.title,
    ingredients: raw.ingredients,
  };
  if (
    Object.prototype.hasOwnProperty.call(raw, "assumptions") &&
    raw.assumptions !== undefined &&
    raw.assumptions !== null
  ) {
    filtered.assumptions = raw.assumptions;
  }
  if (
    Object.prototype.hasOwnProperty.call(raw, "macros") &&
    raw.macros !== undefined &&
    raw.macros !== null
  ) {
    filtered.macros = raw.macros;
  }
  const patch = parseMealPatch(filtered);
  if (!patch.title || !patch.ingredients) {
    throw new ValidationError("draft.title and draft.ingredients are required");
  }
  const result: ComposerDraftInput = {
    title: patch.title,
    ingredients: patch.ingredients,
    assumptions: patch.assumptions ?? [],
  };
  if (patch.macros) result.macros = patch.macros;
  return result;
}
