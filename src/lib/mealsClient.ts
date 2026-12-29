import { logger } from "@/lib/logger";
import type {
  Assumption,
  ChatTurn,
  Ingredient,
  MacroSnapshot,
  MacroTargets,
  MealDraft,
  MealEntryView,
  Slot,
  VisualMode,
} from "./mealEntry";

export type {
  Assumption,
  ChatTurn,
  Ingredient,
  MacroSnapshot,
  MacroTargets,
  MealDraft,
  MealEntryView,
  Slot,
  VisualMode,
};

export interface GetMealsResponse {
  entries: MealEntryView[];
  targets: MacroTargets;
  dailyTotals: Record<string, MacroSnapshot>;
}

export type MealUpdate = Partial<{
  date: string;
  timestamp: string;
  slot: Slot;
  title: string;
  ingredients: Ingredient[];
  macros: MacroSnapshot;
  assumptions: Assumption[] | null;
  visualUrl: string | null;
  visualMode: VisualMode;
  chatNote: string | null;
  transcript: ChatTurn[] | null;
  completed: boolean;
  sourceEntryId: string | null;
  reviewedAt: string | null;
}>;

const MEALS_CACHE_TTL_MS = 5 * 60 * 1000;
const SESSION_PREFIX = "meals_cache_";

const memoryCache = new Map<string, { ts: number; data: GetMealsResponse }>();
const inflight = new Map<string, Promise<GetMealsResponse | null>>();
let cacheVersion = 0;

function cacheKey(from: string, to: string): string {
  return `${from}|${to}`;
}

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof sessionStorage !== "undefined";
}

function getSessionCache(
  key: string,
): { ts: number; data: GetMealsResponse } | null {
  if (!isBrowser()) return null;
  try {
    const raw = sessionStorage.getItem(SESSION_PREFIX + key);
    if (!raw) return null;
    return JSON.parse(raw) as { ts: number; data: GetMealsResponse };
  } catch {
    return null;
  }
}

function setSessionCache(
  key: string,
  entry: { ts: number; data: GetMealsResponse },
): void {
  if (!isBrowser()) return;
  try {
    sessionStorage.setItem(SESSION_PREFIX + key, JSON.stringify(entry));
  } catch {
    // Storage unavailable/full — ignore.
  }
}

function removeSessionCache(key: string): void {
  if (!isBrowser()) return;
  try {
    sessionStorage.removeItem(SESSION_PREFIX + key);
  } catch {
    // ignore
  }
}

function clearSessionCache(): void {
  if (!isBrowser()) return;
  try {
    const keys: string[] = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i);
      if (key?.startsWith(SESSION_PREFIX)) keys.push(key);
    }
    keys.forEach((key) => sessionStorage.removeItem(key));
  } catch {
    // ignore
  }
}

export function invalidateMealsClientCache(from?: string, to?: string): void {
  cacheVersion += 1;
  if (!from || !to) {
    memoryCache.clear();
    clearSessionCache();
    return;
  }
  const key = cacheKey(from, to);
  memoryCache.delete(key);
  removeSessionCache(key);
}

/**
 * Synchronous cache read for instant range switches (memory, then
 * sessionStorage). Returns null when missing or expired.
 */
export function peekMealsCache(
  from: string,
  to: string,
): GetMealsResponse | null {
  const key = cacheKey(from, to);
  const cached = memoryCache.get(key);
  if (cached && Date.now() - cached.ts < MEALS_CACHE_TTL_MS) {
    return cached.data;
  }
  const sessionCached = getSessionCache(key);
  if (
    sessionCached &&
    Date.now() - sessionCached.ts < MEALS_CACHE_TTL_MS
  ) {
    memoryCache.set(key, sessionCached);
    return sessionCached.data;
  }
  return null;
}

async function safeJson(res: Response): Promise<unknown> {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export async function fetchMeals(
  from: string,
  to: string,
  options?: { force?: boolean },
): Promise<GetMealsResponse | null> {
  const key = cacheKey(from, to);
  const force = Boolean(options?.force);

  if (!force) {
    const cached = memoryCache.get(key);
    if (cached && Date.now() - cached.ts < MEALS_CACHE_TTL_MS) {
      return cached.data;
    }
    const sessionCached = getSessionCache(key);
    if (
      sessionCached &&
      Date.now() - sessionCached.ts < MEALS_CACHE_TTL_MS
    ) {
      memoryCache.set(key, sessionCached);
      return sessionCached.data;
    }
  }

  const existing = inflight.get(key);
  if (existing && !force) return existing;

  const versionAtStart = cacheVersion;
  let request: Promise<GetMealsResponse | null> | null = null;
  request = (async () => {
    try {
      const params = new URLSearchParams({ from, to });
      const res = await fetch(`/api/meals?${params.toString()}`);
      const payload = await safeJson(res);
      if (!res.ok) {
        logger.warn("meals-client", "fetchMeals failed");
        return null;
      }
      const data = payload as GetMealsResponse;
      if (cacheVersion === versionAtStart) {
        const entry = { ts: Date.now(), data };
        memoryCache.set(key, entry);
        setSessionCache(key, entry);
      }
      return data;
    } catch (error) {
      logger.warn("meals-client", "fetchMeals error", error);
      return null;
    } finally {
      if (inflight.get(key) === request) inflight.delete(key);
    }
  })();

  inflight.set(key, request);
  return request;
}

function errorMessage(payload: unknown, fallback: string): string {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "error" in payload &&
    typeof (payload as { error?: unknown }).error === "string"
  ) {
    return (payload as { error: string }).error;
  }
  return fallback;
}

export async function createMeal(draft: MealDraft): Promise<MealEntryView> {
  const res = await fetch("/api/meals", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(draft),
  });
  const payload = await safeJson(res);
  if (!res.ok) throw new Error(errorMessage(payload, "Failed to create meal"));
  invalidateMealsClientCache();
  return payload as MealEntryView;
}

export async function updateMeal(
  id: string,
  patch: MealUpdate,
): Promise<MealEntryView> {
  const res = await fetch(`/api/meals/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });
  const payload = await safeJson(res);
  if (!res.ok) throw new Error(errorMessage(payload, "Failed to update meal"));
  invalidateMealsClientCache();
  return payload as MealEntryView;
}

export async function duplicateMeal(
  id: string,
  options?: { asPlanned?: boolean },
): Promise<MealEntryView> {
  const asPlanned = options?.asPlanned === true;
  const res = await fetch(`/api/meals/${encodeURIComponent(id)}/duplicate`, {
    method: "POST",
    ...(asPlanned
      ? {
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ asPlanned: true }),
        }
      : {}),
  });
  const payload = await safeJson(res);
  if (!res.ok) throw new Error(errorMessage(payload, "Failed to duplicate meal"));
  invalidateMealsClientCache();
  return payload as MealEntryView;
}

export interface ImportMealsResponse {
  created: MealEntryView[];
  skipped: number;
}

export async function importMeals(
  meals: MealDraft[],
): Promise<ImportMealsResponse> {
  const res = await fetch("/api/meals/import", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ meals }),
  });
  const payload = await safeJson(res);
  if (!res.ok) throw new Error(errorMessage(payload, "Failed to import meals"));
  invalidateMealsClientCache();
  return payload as ImportMealsResponse;
}

export async function deleteMeal(id: string): Promise<void> {
  const res = await fetch(`/api/meals/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  const payload = await safeJson(res);
  if (!res.ok) throw new Error(errorMessage(payload, "Failed to delete meal"));
  invalidateMealsClientCache();
}
