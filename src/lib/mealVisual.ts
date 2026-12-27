import { logger } from "./logger";
import { cacheGet, cacheSet } from "./redis";

const MEMORY_TTL_MS = 12 * 60 * 60 * 1000;
const POSITIVE_REDIS_TTL_SECONDS = 30 * 24 * 60 * 60;
const NEGATIVE_REDIS_TTL_SECONDS = 6 * 60 * 60;
const LOOKUP_TIMEOUT_MS = 2_000;
const LOOKUP_DEADLINE_MS = 2_500;
const REDIS_PREFIX = "meal-visual:v1:";

const CONNECTOR_WORDS = new Set([
  "with",
  "and",
  "plus",
  "or",
  "on",
  "over",
  "topped",
  "served",
]);

const DESCRIPTOR_WORDS = new Set([
  ...CONNECTOR_WORDS,
  "a",
  "an",
  "the",
  "of",
  "in",
  "for",
  "to",
  "my",
  "our",
  "some",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "large",
  "small",
  "medium",
  "big",
  "little",
  "fresh",
  "homemade",
  "home",
  "made",
  "quick",
  "easy",
  "instant",
  "healthy",
  "high",
  "protein",
  "low",
  "calorie",
  "calories",
  "spicy",
  "crispy",
  "creamy",
  "roasted",
  "grilled",
  "fried",
  "baked",
  "boiled",
  "steamed",
  "overnight",
  "bowl",
  "bowls",
  "plate",
  "plates",
  "cup",
  "glass",
  "meal",
  "breakfast",
  "lunch",
  "dinner",
  "snack",
  "serving",
  "servings",
  "style",
  "recipe",
  "combo",
  "platter",
  "extra",
  "very",
  "super",
  "delicious",
  "tasty",
  "best",
  "simple",
  "classic",
  "special",
  "loaded",
  "side",
  "plain",
  "dry",
  "hot",
  "cold",
  "warm",
  "iced",
  "mix",
]);

const GENERIC_SINGLE_WORDS = new Set([
  "mix",
  "food",
  "meal",
  "dish",
  "snack",
  "breakfast",
  "lunch",
  "dinner",
  "special",
  "combo",
  "platter",
  "homemade",
]);

const NON_FOOD_DESCRIPTION =
  /\b(film|movie|album|song|single|musician|singer|rapper|band|actor|actress|director|producer|book|novel|author|writer|video game|television|series|episode|company|brand|person|politician|cricketer|player|village|city|town|river|magazine|comic|character|artist|painter|composer|show|channel|website|software|dj)\b/i;

const FOOD_DESCRIPTION =
  /\b(food|dish|cuisine|snack|dessert|drink|beverage|meal|breakfast|curry|bread|rice|soup|salad|sandwich|cake|pie|pastry|sweet|cheese|sauce|baked|fried|roasted|grilled|cooked|recipe|porridge|oatmeal|cereal|bean|beans|lentil|paneer|chicken|beef|pork|fish|egg|eggs|fruit|vegetable|noodle|pasta|pizza|burger|wrap|roll|dosa|idli|vada|biryani|roti|naan|dal|dhal|stew|dumpling|pancake|crepe|toast|omelette|omelet|yogurt|smoothie)\b/i;

interface WikiPage {
  index?: number;
  title?: string;
  description?: string;
  thumbnail?: { source?: string };
}

interface WikiResponse {
  query?: {
    pages?: Record<string, WikiPage>;
  };
}

interface CachedVisual {
  url: string | null;
}

const memoryCache = new Map<string, { ts: number; url: string | null }>();
const inFlight = new Map<string, Promise<string | null>>();

function tokenize(value: string): string[] {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function cleanTokens(tokens: string[]): string[] {
  return tokens.filter(
    (token) => !/^\d+$/.test(token) && !DESCRIPTOR_WORDS.has(token),
  );
}

function cacheKey(title: string): string {
  return tokenize(title).join(" ");
}

/**
 * Produce progressively broader search phrases from a meal title.
 * Examples:
 * - "Masala Dosa with 3 Large Mendu Vada" -> "masala dosa", ...
 * - "Overnight High-Protein Coffee Oats Bowl" -> "coffee oats", "oats", ...
 * - "2 Egg Sandwich with Roasted Garlic Mayo & Ketchup" -> "egg sandwich", ...
 */
export function buildMealVisualQueries(title: string): string[] {
  const raw = tokenize(title);
  if (raw.length === 0) return [];

  const connectorIndex = raw.findIndex((token) =>
    CONNECTOR_WORDS.has(token),
  );
  const core =
    connectorIndex > 0 ? raw.slice(0, connectorIndex) : raw;
  const cleanCore = cleanTokens(core);
  const cleanAll = cleanTokens(raw);

  const candidates: string[] = [];
  const add = (parts: string[]) => {
    const query = parts.join(" ").trim();
    if (query && query.length >= 2 && !candidates.includes(query)) {
      candidates.push(query);
    }
  };

  add(cleanCore);
  add(cleanAll);

  const meaningful = cleanCore.length > 0 ? cleanCore : cleanAll;
  const maxSuffix = Math.min(3, meaningful.length);
  for (let length = 1; length <= maxSuffix; length++) {
    const suffix = meaningful.slice(-length);
    if (length === 1) {
      const token = suffix[0];
      if (token.length < 3 || GENERIC_SINGLE_WORDS.has(token)) continue;
    }
    add(suffix);
  }
  add(meaningful.slice(0, 1));

  return candidates.slice(0, 6);
}

function tokensOverlap(queryTokens: Set<string>, pageTitle: string): boolean {
  const pageTokens = tokenize(pageTitle);
  for (const pageToken of pageTokens) {
    for (const queryToken of queryTokens) {
      if (pageToken === queryToken) return true;
      if (pageToken.length >= 4 && queryToken.length >= 4) {
        if (
          pageToken.startsWith(queryToken) ||
          queryToken.startsWith(pageToken)
        ) {
          return true;
        }
      }
    }
  }
  return false;
}

function chooseThumbnail(
  pages: Record<string, WikiPage> | undefined,
  query: string,
  excludeUrls: string[] = [],
): string | null {
  if (!pages) return null;
  const queryTokens = new Set(tokenize(query));
  const excluded = new Set(excludeUrls);
  const sorted = Object.values(pages).sort(
    (a, b) => (a.index ?? 99) - (b.index ?? 99),
  );

  for (const page of sorted) {
    const source = page.thumbnail?.source;
    if (!source) continue;

    const description = (page.description ?? "").trim();
    if (description && NON_FOOD_DESCRIPTION.test(description)) continue;

    const overlap = tokensOverlap(queryTokens, page.title ?? "");
    const isTop = (page.index ?? 99) === 1;
    const looksLikeFood = FOOD_DESCRIPTION.test(description);

    const accepted =
      isTop && (description.length > 0 || overlap)
        ? true
        : overlap && (looksLikeFood || description.length === 0);

    if (!accepted) continue;

    try {
      const url = new URL(source);
      if (url.protocol !== "https:") continue;
      const host = url.hostname.toLowerCase();
      const allowedHost =
        ["wikimedia.org", "wikipedia.org"].some(
          (domain) => host === domain || host.endsWith(`.${domain}`),
        );
      if (!allowedHost) {
        continue;
      }
      const resolved = url.toString();
      if (excluded.has(resolved)) continue;
      return resolved;
    } catch {
      // Ignore malformed URLs from the upstream response.
    }
  }

  return null;
}

async function searchWikipediaImage(
  query: string,
  timeoutMs = LOOKUP_TIMEOUT_MS,
  excludeUrls: string[] = [],
): Promise<string | null> {
  const params = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: query,
    gsrlimit: "6",
    gsrnamespace: "0",
    prop: "pageimages|description",
    piprop: "thumbnail",
    pithumbsize: "640",
    format: "json",
    origin: "*",
  });

  const controller = new AbortController();
  const timer = setTimeout(
    () => controller.abort(),
    Math.max(1, Math.min(LOOKUP_TIMEOUT_MS, timeoutMs)),
  );
  try {
    const response = await fetch(
      `https://en.wikipedia.org/w/api.php?${params.toString()}`,
      {
        headers: {
          Accept: "application/json",
          "User-Agent": "ThriveMealPlanner/1.0 (meal visual lookup)",
        },
        signal: controller.signal,
        cache: "no-store",
      },
    );
    if (!response.ok) return null;

    const data = (await response.json()) as WikiResponse;
    return chooseThumbnail(data.query?.pages, query, excludeUrls);
  } catch (error) {
    logger.warn("meal-visual", "Wikipedia image lookup failed", error);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

interface LookupMealVisualOptions {
  excludeUrls?: string[];
}

async function lookupMealVisualUrl(
  title: string,
  options: LookupMealVisualOptions = {},
): Promise<string | null> {
  const normalized = cacheKey(title);
  if (!normalized) return null;
  const excludeUrls = [...new Set((options.excludeUrls ?? []).filter(Boolean))];
  const isAlternative = excludeUrls.length > 0;

  if (!isAlternative) {
    const memory = memoryCache.get(normalized);
    if (memory && Date.now() - memory.ts < MEMORY_TTL_MS) {
      return memory.url;
    }

    const redisKey = `${REDIS_PREFIX}${normalized}`;
    const cached = await cacheGet<CachedVisual>(redisKey);
    if (
      cached &&
      typeof cached === "object" &&
      "url" in cached &&
      (cached.url === null || typeof cached.url === "string")
    ) {
      memoryCache.set(normalized, { ts: Date.now(), url: cached.url });
      return cached.url;
    }
  }

  let resolved: string | null = null;
  const deadline = Date.now() + LOOKUP_DEADLINE_MS;
  for (const query of buildMealVisualQueries(title)) {
    const remainingMs = deadline - Date.now();
    if (remainingMs <= 0) break;
    resolved = await searchWikipediaImage(query, remainingMs, excludeUrls);
    if (resolved) break;
  }

  // For an alternative-image request, never replace a good cached image with
  // a miss. Only refresh the cache once a different image is found.
  if (!isAlternative || resolved) {
    memoryCache.set(normalized, { ts: Date.now(), url: resolved });
    const redisKey = `${REDIS_PREFIX}${normalized}`;
    await cacheSet(
      redisKey,
      { url: resolved } satisfies CachedVisual,
      {
        ex: resolved
          ? POSITIVE_REDIS_TTL_SECONDS
          : NEGATIVE_REDIS_TTL_SECONDS,
      },
    );
  }

  if (memoryCache.size > 500) {
    const oldestKey = memoryCache.keys().next().value;
    if (oldestKey !== undefined) memoryCache.delete(oldestKey);
  }

  return resolved;
}

/**
 * Resolve a representative food photo for any meal title. Results (including
 * misses) are cached in memory and Redis so each meal title is looked up once.
 * Pass `excludeUrls` to force an alternative image distinct from rejected ones.
 */
export async function resolveMealVisualUrl(
  title: string,
  options: LookupMealVisualOptions = {},
): Promise<string | null> {
  const normalized = cacheKey(title);
  if (!normalized) return null;
  const excludeUrls = [...new Set((options.excludeUrls ?? []).filter(Boolean))];
  const flightKey =
    excludeUrls.length > 0
      ? `${normalized}|alt:${excludeUrls.join("|")}`
      : normalized;

  const existing = inFlight.get(flightKey);
  if (existing) return existing;

  const request = lookupMealVisualUrl(title, options).finally(() => {
    inFlight.delete(flightKey);
  });
  inFlight.set(flightKey, request);
  return request;
}
