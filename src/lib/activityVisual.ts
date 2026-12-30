import { logger } from "./logger";
import { cacheGet, cacheSet } from "./redis";

const MEMORY_TTL_MS = 12 * 60 * 60 * 1000;
const POSITIVE_REDIS_TTL_SECONDS = 30 * 24 * 60 * 60;
const NEGATIVE_REDIS_TTL_SECONDS = 6 * 60 * 60;
const LOOKUP_TIMEOUT_MS = 2_500;
const IMAGE_FETCH_TIMEOUT_MS = 2_500;
const MAX_IMAGE_BYTES = 1_000_000;
const REDIS_PREFIX = "activity-visual:v1:";

const DESCRIPTOR_WORDS = new Set([
  "a",
  "an",
  "the",
  "my",
  "our",
  "some",
  "morning",
  "evening",
  "afternoon",
  "night",
  "daily",
  "quick",
  "short",
  "long",
  "indoor",
  "outdoor",
  "session",
  "workout",
  "exercise",
  "training",
  "practice",
  "game",
  "match",
  "today",
  "yesterday",
  "did",
  "went",
  "for",
  "of",
  "at",
  "in",
  "on",
]);

const ACTIVITY_ALIASES: Record<string, string> = {
  run: "running",
  ran: "running",
  runs: "running",
  jog: "jogging",
  jogged: "jogging",
  walk: "walking",
  walked: "walking",
  cycle: "cycling",
  cycled: "cycling",
  bike: "cycling",
  biking: "cycling",
  swim: "swimming",
  swam: "swimming",
  gym: "gym",
  lift: "weight training",
  lifted: "weight training",
  lifting: "weight training",
  weights: "weight training",
  badminton: "badminton",
  cricket: "cricket",
  football: "football",
  soccer: "association football",
  tennis: "tennis",
  yoga: "yoga",
  pilates: "pilates",
  dance: "dancing",
  dancing: "dancing",
  hike: "hiking",
  hiking: "hiking",
  trek: "hiking",
  trekking: "hiking",
  skipping: "skipping rope",
  rope: "skipping rope",
  pushups: "push-up",
  pushup: "push-up",
  squats: "squat (exercise)",
  squat: "squat (exercise)",
  stretching: "stretching",
  stretch: "stretching",
  cardio: "aerobic exercise",
  aerobics: "aerobic exercise",
  basketball: "basketball",
  volleyball: "volleyball",
  table: "table tennis",
  chess: "chess",
  boxing: "boxing",
  climbing: "climbing",
  rows: "rowing",
  rowing: "rowing",
  elliptical: "elliptical trainer",
  treadmill: "treadmill",
};

const NON_ACTIVITY_DESCRIPTION =
  /\b(film|movie|album|song|single|musician|singer|rapper|band|actor|actress|director|producer|book|novel|author|writer|video game|television|series|episode|company|brand|person|politician|village|city|town|river|magazine|comic|character|artist|painter|composer|show|channel|website|software|disambiguation)\b/i;

const ACTIVITY_DESCRIPTION =
  /\b(sport|sports|exercise|fitness|workout|training|activity|physical|athletic|game|pastime|recreation|recreational|running|jogging|walking|cycling|swimming|hiking|dancing|boxing|climbing|rowing|yoga|pilates|gym|martial|dance|ski|skating|surfing|skipping|racket|racquet|ball|football|soccer|cricket|tennis|badminton|basketball|volleyball|hockey|golf|athletics|gymnastics|weights|weightlifting|cardio|aerobic|stretch|squat|push-up|muscle|outdoor|trail|mountain|track|field|pool|court)\b/i;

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

interface CachedActivityVisual {
  dataUrl: string | null;
}

const memoryCache = new Map<
  string,
  { ts: number; dataUrl: string | null }
>();
const inFlight = new Map<string, Promise<string | null>>();

function tokenize(value: string): string[] {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
}

export function activityVisualCacheKey(title: string): string {
  return tokenize(title).join(" ");
}

function cleanTokens(tokens: string[]): string[] {
  return tokens.filter(
    (token) => !/^\d+$/.test(token) && !DESCRIPTOR_WORDS.has(token),
  );
}

/**
 * Produce progressively broader Wikipedia search phrases for an activity.
 * "Morning run" -> "running", "run", "morning run".
 */
export function buildActivityVisualQueries(title: string): string[] {
  const raw = tokenize(title);
  if (raw.length === 0) return [];
  const cleaned = cleanTokens(raw);
  const source = cleaned.length > 0 ? cleaned : raw;
  const normalized = source.join(" ");
  const alias = ACTIVITY_ALIASES[normalized];
  const candidates: string[] = [];
  const add = (value: string) => {
    const query = value.trim();
    if (query.length >= 2 && !candidates.includes(query)) {
      candidates.push(query);
    }
  };

  if (alias) add(alias);
  const first = source[0];
  if (first) {
    const firstAlias = ACTIVITY_ALIASES[first];
    if (firstAlias) add(firstAlias);
    add(first);
  }
  add(normalized);
  if (source.length > 1) add(source.slice(-1).join(" "));
  return candidates.slice(0, 5);
}

function tokensOverlap(queryTokens: Set<string>, title: string): boolean {
  for (const pageToken of tokenize(title)) {
    for (const queryToken of queryTokens) {
      if (pageToken === queryToken) return true;
      if (
        pageToken.length >= 4 &&
        queryToken.length >= 4 &&
        (pageToken.startsWith(queryToken) || queryToken.startsWith(pageToken))
      ) {
        return true;
      }
    }
  }
  return false;
}

function chooseActivityThumbnail(
  pages: Record<string, WikiPage> | undefined,
  query: string,
): string | null {
  if (!pages) return null;
  const queryTokens = new Set(tokenize(query));
  const sorted = Object.values(pages).sort(
    (a, b) => (a.index ?? 99) - (b.index ?? 99),
  );
  for (const page of sorted) {
    const source = page.thumbnail?.source;
    if (!source) continue;
    const description = (page.description ?? "").trim();
    if (description && NON_ACTIVITY_DESCRIPTION.test(description)) continue;
    const title = page.title ?? "";
    const overlap = tokensOverlap(queryTokens, title);
    const looksActivity =
      ACTIVITY_DESCRIPTION.test(description) ||
      ACTIVITY_DESCRIPTION.test(title);
    const isTop = (page.index ?? 99) === 1;
    const accepted = isTop
      ? looksActivity || (overlap && description.length === 0)
      : overlap && looksActivity;
    if (!accepted) continue;
    try {
      const url = new URL(source);
      if (url.protocol !== "https:") continue;
      const host = url.hostname.toLowerCase();
      const allowedHost = ["wikimedia.org", "wikipedia.org"].some(
        (domain) => host === domain || host.endsWith(`.${domain}`),
      );
      if (!allowedHost) continue;
      return url.toString();
    } catch {
      // Ignore malformed upstream URLs.
    }
  }
  return null;
}

async function searchWikipediaActivityImage(
  query: string,
  timeoutMs = LOOKUP_TIMEOUT_MS,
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
          "User-Agent": "ThriveActivityLogger/1.0 (activity visual lookup)",
        },
        signal: controller.signal,
        cache: "no-store",
      },
    );
    if (!response.ok) return null;
    const data = (await response.json()) as WikiResponse;
    return chooseActivityThumbnail(data.query?.pages, query);
  } catch (error) {
    logger.warn("activity-visual", "Wikipedia image lookup failed", error);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchImageAsDataUrl(url: string): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), IMAGE_FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      headers: {
        Accept: "image/*",
        "User-Agent": "ThriveActivityLogger/1.0 (activity visual lookup)",
      },
      signal: controller.signal,
      cache: "no-store",
    });
    if (!response.ok) return null;
    const contentType = (response.headers.get("content-type") ?? "")
      .split(";")[0]
      .trim()
      .toLowerCase();
    if (
      !["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"].includes(
        contentType,
      )
    ) {
      return null;
    }
    const lengthHeader = response.headers.get("content-length");
    if (lengthHeader) {
      const length = Number(lengthHeader);
      if (Number.isFinite(length) && length > MAX_IMAGE_BYTES) return null;
    }
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (bytes.byteLength === 0 || bytes.byteLength > MAX_IMAGE_BYTES) {
      return null;
    }
    return `data:${contentType};base64,${Buffer.from(bytes).toString("base64")}`;
  } catch (error) {
    logger.warn("activity-visual", "Activity image fetch failed", error);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function lookupActivityVisualDataUrl(
  title: string,
): Promise<string | null> {
  const normalized = activityVisualCacheKey(title);
  if (!normalized) return null;

  const memory = memoryCache.get(normalized);
  if (memory && Date.now() - memory.ts < MEMORY_TTL_MS) {
    return memory.dataUrl;
  }
  const redisKey = `${REDIS_PREFIX}${normalized}`;
  const cached = await cacheGet<CachedActivityVisual>(redisKey);
  if (
    cached &&
    typeof cached === "object" &&
    "dataUrl" in cached &&
    (cached.dataUrl === null || typeof cached.dataUrl === "string")
  ) {
    memoryCache.set(normalized, { ts: Date.now(), dataUrl: cached.dataUrl });
    return cached.dataUrl;
  }

  let dataUrl: string | null = null;
  for (const query of buildActivityVisualQueries(title)) {
    const imageUrl = await searchWikipediaActivityImage(query);
    if (!imageUrl) continue;
    dataUrl = await fetchImageAsDataUrl(imageUrl);
    if (dataUrl) break;
  }

  memoryCache.set(normalized, { ts: Date.now(), dataUrl });
  if (memoryCache.size > 200) {
    const oldestKey = memoryCache.keys().next().value;
    if (oldestKey !== undefined) memoryCache.delete(oldestKey);
  }
  await cacheSet(
    redisKey,
    { dataUrl } satisfies CachedActivityVisual,
    { ex: dataUrl ? POSITIVE_REDIS_TTL_SECONDS : NEGATIVE_REDIS_TTL_SECONDS },
  );
  return dataUrl;
}

/**
 * Resolve a base64 data URL image for an activity title. Results (including
 * misses) are cached in memory and Redis so the pipeline does not run again.
 */
export async function resolveActivityVisualDataUrl(
  title: string,
): Promise<string | null> {
  const normalized = activityVisualCacheKey(title);
  if (!normalized) return null;
  const existing = inFlight.get(normalized);
  if (existing) return existing;
  const request = lookupActivityVisualDataUrl(title).finally(() => {
    inFlight.delete(normalized);
  });
  inFlight.set(normalized, request);
  return request;
}
