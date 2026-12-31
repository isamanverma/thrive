import { logger } from "./logger";
import {
  extractNutritionFacts,
  fetchPageEvidence,
  hasNutritionKeyword,
  sanitizeFact,
  type PageEvidence,
} from "./webSearchEvidence";
import {
  searchDuckDuckGoHtml,
  searchGoogleApi,
  searchGoogleHtml,
} from "./webSearchProviders";
import {
  isSafeFetchUrl,
  resolveResultUrl,
  setWebSearchDnsResolver,
} from "./webSearchUrl";

export interface WebSearchResult {
  title: string;
  url: string;
  snippet: string;
}

export interface NutritionEvidence {
  query: string;
  ingredient?: string;
  results: WebSearchResult[];
  facts: {
    url: string;
    title: string;
    snippet: string;
    facts: string[];
  }[];
}

export interface WebSearchOptions {
  limit?: number;
  timeoutMs?: number;
}

export interface SearchNutritionOptions {
  maxQueries?: number;
  resultsPerQuery?: number;
  fetchPages?: boolean;
  timeoutMs?: number;
}

export {
  extractNutritionFacts,
  fetchPageEvidence,
  isSafeFetchUrl,
  resolveResultUrl,
  setWebSearchDnsResolver,
  type PageEvidence,
};

const DEFAULT_SEARCH_LIMIT = 5;
const MAX_SEARCH_LIMIT = 10;
const DEFAULT_SEARCH_TIMEOUT_MS = 6000;
const DEFAULT_EVIDENCE_TIMEOUT_MS = 10_000;
const MAX_EVIDENCE_QUERIES = 4;
const DEFAULT_RESULTS_PER_QUERY = 5;
const MAX_RESULTS_PER_QUERY = 10;
const MAX_TOTAL_PAGE_FETCHES = 5;
const MAX_FACTS = 6;
const CACHE_TTL_MS = 10 * 60 * 1000;
const CACHE_MAX_ENTRIES = 100;

const searchCache = new Map<
  string,
  { expiresAt: number; results: WebSearchResult[] }
>();

export function clearWebSearchCache(): void {
  searchCache.clear();
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.floor(value)));
}

function cacheGet(key: string): WebSearchResult[] | null {
  const entry = searchCache.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    searchCache.delete(key);
    return null;
  }
  searchCache.delete(key);
  searchCache.set(key, entry);
  return entry.results.map((item) => ({ ...item }));
}

function cacheSet(key: string, results: WebSearchResult[]): void {
  if (results.length === 0) return;
  if (searchCache.size >= CACHE_MAX_ENTRIES) {
    const oldest = searchCache.keys().next().value;
    if (oldest !== undefined) searchCache.delete(oldest);
  }
  searchCache.set(key, {
    expiresAt: Date.now() + CACHE_TTL_MS,
    results: results.map((item) => ({ ...item })),
  });
}

/**
 * Search the web for nutrition evidence. Provider precedence: Google Custom
 * Search JSON API (when configured) -> Google basic HTML -> DuckDuckGo HTML,
 * all sharing one overall deadline. Never throws; returns [] on errors/timeouts.
 */
export async function searchWeb(
  query: string,
  options?: WebSearchOptions,
): Promise<WebSearchResult[]> {
  const cleanQuery = String(query ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 300);
  if (!cleanQuery) return [];
  const limit = clamp(
    options?.limit ?? DEFAULT_SEARCH_LIMIT,
    1,
    MAX_SEARCH_LIMIT,
  );
  const timeoutMs = clamp(
    options?.timeoutMs ?? DEFAULT_SEARCH_TIMEOUT_MS,
    1,
    20_000,
  );
  const cacheKey = `${limit}:${cleanQuery.toLowerCase()}`;
  const cached = cacheGet(cacheKey);
  if (cached) return cached;

  const deadlineAt = Date.now() + timeoutMs;
  try {
    const googleKey = process.env.GOOGLE_SEARCH_API_KEY?.trim();
    const googleCx = process.env.GOOGLE_CSE_ID?.trim();
    let results: WebSearchResult[] = [];
    if (googleKey && googleCx) {
      results = await searchGoogleApi(cleanQuery, limit, deadlineAt);
    }
    if (results.length === 0 && Date.now() < deadlineAt) {
      results = await searchGoogleHtml(cleanQuery, limit, deadlineAt);
    }
    if (results.length === 0 && Date.now() < deadlineAt) {
      results = await searchDuckDuckGoHtml(cleanQuery, limit, deadlineAt);
    }
    results = results.slice(0, limit);
    if (results.length > 0) cacheSet(cacheKey, results);
    return results.map((item) => ({ ...item }));
  } catch {
    logger.warn("web-search", "web search failed");
    return [];
  }
}

/**
 * Run up to 4 web queries in parallel and fetch a capped number of top result
 * pages for grounded nutrition facts. Overall work is bounded by one deadline.
 */
export async function searchNutritionEvidence(
  queries: { query: string; ingredient?: string }[],
  options?: SearchNutritionOptions,
): Promise<NutritionEvidence[]> {
  const maxQueries = clamp(
    options?.maxQueries ?? MAX_EVIDENCE_QUERIES,
    1,
    MAX_EVIDENCE_QUERIES,
  );
  const resultsPerQuery = clamp(
    options?.resultsPerQuery ?? DEFAULT_RESULTS_PER_QUERY,
    1,
    MAX_RESULTS_PER_QUERY,
  );
  const fetchPages = options?.fetchPages ?? true;
  const overallTimeoutMs = clamp(
    options?.timeoutMs ?? DEFAULT_EVIDENCE_TIMEOUT_MS,
    1,
    30_000,
  );
  const deadline = Date.now() + overallTimeoutMs;

  const cleanQueries = (Array.isArray(queries) ? queries : [])
    .map((entry) => ({
      query: String(entry?.query ?? "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 300),
      ingredient:
        typeof entry?.ingredient === "string" && entry.ingredient.trim()
          ? entry.ingredient.trim().slice(0, 120)
          : undefined,
    }))
    .filter((entry) => entry.query.length > 0)
    .slice(0, maxQueries);
  if (cleanQueries.length === 0) return [];

  try {
    const searchPhase = await Promise.all(
      cleanQueries.map(async (entry) => {
        const remaining = deadline - Date.now();
        if (remaining <= 0) return { ...entry, results: [] };
        const results = await searchWeb(entry.query, {
          limit: resultsPerQuery,
          timeoutMs: remaining,
        });
        return { ...entry, results };
      }),
    );

    const remainingAfterSearch = deadline - Date.now();
    const plannedByQuery: string[][] = searchPhase.map(() => []);
    const pageFetchUrls: string[] = [];
    const planned = new Set<string>();
    if (fetchPages && remainingAfterSearch > 1) {
      for (let i = 0; i < searchPhase.length; i += 1) {
        for (const result of searchPhase[i].results) {
          if (plannedByQuery[i].length >= 2) break;
          if (!planned.has(result.url)) {
            if (pageFetchUrls.length >= MAX_TOTAL_PAGE_FETCHES) break;
            planned.add(result.url);
            pageFetchUrls.push(result.url);
          }
          if (planned.has(result.url)) {
            plannedByQuery[i].push(result.url);
          }
        }
      }
    }

    const pageMap = new Map<string, PageEvidence>();
    if (pageFetchUrls.length > 0) {
      await Promise.all(
        pageFetchUrls.map(async (url) => {
          const remaining = deadline - Date.now();
          if (remaining <= 1) return;
          const page = await fetchPageEvidence(url, {
            timeoutMs: Math.min(4000, remaining),
          });
          pageMap.set(url, page);
        }),
      );
    }

    const evidences: NutritionEvidence[] = [];
    for (let i = 0; i < searchPhase.length; i += 1) {
      const entry = searchPhase[i];
      if (entry.results.length === 0) continue;
      const facts: NutritionEvidence["facts"] = [];
      const factUrls = new Set<string>();
      for (const url of plannedByQuery[i]) {
        if (facts.length >= 4) break;
        const result = entry.results.find((item) => item.url === url);
        const page = pageMap.get(url);
        const pageFacts = (page?.facts ?? []).slice(0, MAX_FACTS);
        if (pageFacts.length > 0) {
          facts.push({
            url,
            title: page?.title || result?.title || url,
            snippet: result?.snippet ?? "",
            facts: pageFacts,
          });
          factUrls.add(url);
        }
      }
      if (facts.length < 4) {
        for (const result of entry.results) {
          if (facts.length >= 4) break;
          if (factUrls.has(result.url)) continue;
          if (!result.snippet || !hasNutritionKeyword(result.snippet)) continue;
          const fact = sanitizeFact(result.snippet);
          if (!fact) continue;
          facts.push({
            url: result.url,
            title: result.title,
            snippet: result.snippet,
            facts: [fact],
          });
          factUrls.add(result.url);
        }
      }
      evidences.push({
        query: entry.query,
        ...(entry.ingredient ? { ingredient: entry.ingredient } : {}),
        results: entry.results,
        facts,
      });
    }
    return evidences;
  } catch {
    logger.warn("web-search", "web search failed");
    return [];
  }
}
