import type {
  ComposerDraft,
  ComposerSource,
  RefineAnswer,
  RefineQuestion,
  RefineResponse,
  SearchResponse,
} from "./types";

const REFINE_TIMEOUT_MS = 20_000;
const SEARCH_TIMEOUT_MS = 35_000;

interface PostJsonOptions {
  fallback: string;
  timeoutMs: number;
  signal?: AbortSignal;
}

function draftPayload(draft: ComposerDraft) {
  return {
    date: draft.date,
    slot: draft.slot,
    title: draft.title,
    ingredients: draft.ingredients,
    macros: draft.macros,
    assumptions: draft.assumptions,
  };
}

function errorMessage(payload: unknown): string | null {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "error" in payload &&
    typeof (payload as { error?: unknown }).error === "string"
  ) {
    const message = (payload as { error: string }).error.trim();
    if (message) return message;
  }
  return null;
}

function makeAbortError(message: string): Error {
  const error = new Error(message);
  error.name = "AbortError";
  return error;
}

function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === "AbortError";
}

async function postJson<T>(
  url: string,
  body: unknown,
  { fallback, timeoutMs, signal }: PostJsonOptions,
): Promise<T> {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const onExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener("abort", onExternalAbort, { once: true });
  }
  const abortMessage = () =>
    timedOut ? "Request timed out. Try again." : fallback;

  try {
    let res: Response;
    try {
      res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } catch (error) {
      if (controller.signal.aborted || isAbortError(error)) {
        throw makeAbortError(abortMessage());
      }
      throw new Error(fallback);
    }

    const payload: unknown = await res.json().catch(() => null);
    if (controller.signal.aborted) {
      throw makeAbortError(abortMessage());
    }
    if (!res.ok) {
      if (res.status === 429) {
        throw new Error("Too many requests. Try again in a moment.");
      }
      if (res.status === 504) {
        throw new Error("Request timed out. Try again.");
      }
      if (res.status === 400) {
        throw new Error(errorMessage(payload) ?? fallback);
      }
      throw new Error(fallback);
    }
    if (typeof payload !== "object" || payload === null) {
      throw new Error(fallback);
    }
    return payload as T;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onExternalAbort);
  }
}

function normalizeQuestions(raw: unknown): RefineQuestion[] {
  if (!Array.isArray(raw)) return [];
  const questions: RefineQuestion[] = [];
  for (const item of raw) {
    if (typeof item !== "object" || item === null) continue;
    const candidate = item as Partial<RefineQuestion>;
    if (
      typeof candidate.id !== "string" ||
      !candidate.id ||
      typeof candidate.question !== "string" ||
      !candidate.question.trim()
    ) {
      continue;
    }
    const reason =
      candidate.reason === "brand" ||
      candidate.reason === "portion" ||
      candidate.reason === "assumption"
        ? candidate.reason
        : "assumption";
    const options = Array.isArray(candidate.options)
      ? candidate.options
          .filter(
            (option): option is { label: string } =>
              typeof option === "object" &&
              option !== null &&
              typeof (option as { label?: unknown }).label === "string" &&
              Boolean((option as { label: string }).label.trim()),
          )
          .map((option) => ({ label: option.label.trim() }))
      : [];
    questions.push({
      id: candidate.id,
      question: candidate.question.trim(),
      reason,
      ...(typeof candidate.ingredientName === "string" &&
      candidate.ingredientName.trim()
        ? { ingredientName: candidate.ingredientName.trim() }
        : {}),
      options,
      allowCustom: candidate.allowCustom !== false,
    });
    if (questions.length >= 4) break;
  }
  return questions;
}

export function sanitizeSourceUrl(raw: unknown): string | null {
  if (typeof raw !== "string" || !raw.trim()) return null;
  try {
    const url = new URL(raw.trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function sanitizeSources(raw: unknown): ComposerSource[] {
  if (!Array.isArray(raw)) return [];
  const sources: ComposerSource[] = [];
  for (const item of raw) {
    if (typeof item !== "object" || item === null) continue;
    const url = sanitizeSourceUrl((item as { url?: unknown }).url);
    if (!url) continue;
    const rawTitle = (item as { title?: unknown }).title;
    const title =
      typeof rawTitle === "string" && rawTitle.trim()
        ? rawTitle.trim()
        : new URL(url).hostname;
    if (sources.some((existing) => existing.url === url)) continue;
    sources.push({ title, url });
    if (sources.length >= 4) break;
  }
  return sources;
}

export async function requestRefineQuestions(
  draft: ComposerDraft,
  signal?: AbortSignal,
): Promise<RefineQuestion[]> {
  const data = await postJson<RefineResponse>(
    "/api/meals/refine",
    { draft: draftPayload(draft) },
    {
      fallback: "Could not check assumptions",
      timeoutMs: REFINE_TIMEOUT_MS,
      signal,
    },
  );
  return normalizeQuestions(data.questions);
}

export async function requestRefinedMeal(
  draft: ComposerDraft,
  answers: RefineAnswer[],
  signal?: AbortSignal,
): Promise<SearchResponse> {
  const data = await postJson<SearchResponse>(
    "/api/meals/search",
    { draft: draftPayload(draft), answers },
    {
      fallback: "Could not search nutrition data",
      timeoutMs: SEARCH_TIMEOUT_MS,
      signal,
    },
  );
  return {
    draft: data.draft,
    sources: sanitizeSources(data.sources),
    usedSearch: Boolean(data.usedSearch),
  };
}
