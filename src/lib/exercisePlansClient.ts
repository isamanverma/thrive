import { logger } from "@/lib/logger";

import type {
  ExerciseCategory,
  ExerciseDifficulty,
  ExerciseFocus,
  ExercisePlanDraft,
  ExercisePlanItemDraft,
  ExercisePlanItemPatch,
  ExercisePlanItemView,
  ExercisePlanPatch,
  ExercisePlanView,
  ExerciseScheduleUpdate,
} from "./exercisePlans";
import type {
  ExercisePlanTemplate,
  ExercisePlanTemplateItem,
} from "./exercisePlanTemplates";

export type {
  ExerciseCategory,
  ExerciseDifficulty,
  ExerciseFocus,
  ExercisePlanDraft,
  ExercisePlanItemDraft,
  ExercisePlanItemPatch,
  ExercisePlanItemView,
  ExercisePlanPatch,
  ExercisePlanView,
  ExerciseScheduleUpdate,
  ExercisePlanTemplate,
  ExercisePlanTemplateItem,
};

export interface GetExercisePlansResponse {
  plans: ExercisePlanView[];
}

export interface SeedExercisePlansResponse {
  plans: ExercisePlanView[];
  created: number;
}

const EXERCISE_PLANS_CACHE_TTL_MS = 5 * 60 * 1000;
const CACHE_KEY = "plans";
const SESSION_PREFIX = "exercise_plans_cache_";

interface CacheEntry {
  ts: number;
  data: GetExercisePlansResponse;
}

const memoryCache = new Map<string, CacheEntry>();
const inflight = new Map<string, Promise<GetExercisePlansResponse | null>>();
let requestCounter = 0;
const latestRequestIdByKey = new Map<string, number>();

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof sessionStorage !== "undefined";
}

function isPlansPayload(value: unknown): value is GetExercisePlansResponse {
  if (typeof value !== "object" || value === null) return false;
  return Array.isArray((value as { plans?: unknown }).plans);
}

function isCacheEntry(value: unknown): value is CacheEntry {
  if (typeof value !== "object" || value === null) return false;
  const entry = value as { ts?: unknown; data?: unknown };
  return typeof entry.ts === "number" && isPlansPayload(entry.data);
}

function getSessionCache(key: string): CacheEntry | null {
  if (!isBrowser()) return null;
  try {
    const raw = sessionStorage.getItem(SESSION_PREFIX + key);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isCacheEntry(parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function setSessionCache(key: string, entry: CacheEntry): void {
  if (!isBrowser()) return;
  try {
    sessionStorage.setItem(SESSION_PREFIX + key, JSON.stringify(entry));
  } catch {
    // Storage unavailable/full — ignore.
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

export function invalidateExercisePlansClientCache(): void {
  memoryCache.clear();
  latestRequestIdByKey.clear();
  clearSessionCache();
}

/** Synchronous cache read for instant first paint when navigating back. */
export function peekCachedExercisePlans(
  dateKey?: string,
  options?: { memoryOnly?: boolean },
): ExercisePlanView[] | null {
  const key = dateKey ? `${CACHE_KEY}:${dateKey}` : CACHE_KEY;
  const cached = memoryCache.get(key);
  if (cached && Date.now() - cached.ts < EXERCISE_PLANS_CACHE_TTL_MS) {
    return cached.data.plans;
  }
  if (options?.memoryOnly) return null;
  const sessionCached = getSessionCache(key);
  if (
    sessionCached &&
    Date.now() - sessionCached.ts < EXERCISE_PLANS_CACHE_TTL_MS
  ) {
    memoryCache.set(key, sessionCached);
    return sessionCached.data.plans;
  }
  return null;
}

/** Write the full current plans list into the cache for a week/date key. */
export function setCachedExercisePlans(
  plans: ExercisePlanView[],
  dateKey?: string,
): void {
  const key = dateKey ? `${CACHE_KEY}:${dateKey}` : CACHE_KEY;
  const entry: CacheEntry = { ts: Date.now(), data: { plans } };
  memoryCache.set(key, entry);
  setSessionCache(key, entry);
}

/** Update one cached week's copy of a plan (used after optimistic toggle). */
export function replaceCachedExercisePlan(
  plan: ExercisePlanView,
  dateKey?: string,
): void {
  const key = dateKey ? `${CACHE_KEY}:${dateKey}` : CACHE_KEY;
  const memoryEntry = memoryCache.get(key);
  if (memoryEntry) {
    const data: GetExercisePlansResponse = {
      plans: memoryEntry.data.plans.map((item) =>
        item.id === plan.id ? plan : item,
      ),
    };
    memoryCache.set(key, { ts: Date.now(), data });
    setSessionCache(key, { ts: Date.now(), data });
    return;
  }
  const sessionEntry = getSessionCache(key);
  if (sessionEntry) {
    const data: GetExercisePlansResponse = {
      plans: sessionEntry.data.plans.map((item) =>
        item.id === plan.id ? plan : item,
      ),
    };
    memoryCache.set(key, { ts: Date.now(), data });
    setSessionCache(key, { ts: Date.now(), data });
  }
}

async function safeJson(res: Response): Promise<unknown> {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export function errorMessage(payload: unknown, fallback: string): string {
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

export async function fetchExercisePlans(options?: {
  force?: boolean;
  date?: string;
}): Promise<GetExercisePlansResponse | null> {
  const key = options?.date ? `${CACHE_KEY}:${options.date}` : CACHE_KEY;
  const force = Boolean(options?.force);

  if (!force) {
    const cached = memoryCache.get(key);
    if (cached && Date.now() - cached.ts < EXERCISE_PLANS_CACHE_TTL_MS) {
      return cached.data;
    }
    const sessionCached = getSessionCache(key);
    if (
      sessionCached &&
      Date.now() - sessionCached.ts < EXERCISE_PLANS_CACHE_TTL_MS
    ) {
      memoryCache.set(key, sessionCached);
      return sessionCached.data;
    }
  }

  const existing = inflight.get(key);
  if (existing && !force) return existing;

  const requestId = ++requestCounter;
  latestRequestIdByKey.set(key, requestId);

  let request: Promise<GetExercisePlansResponse | null> | null = null;
  request = (async () => {
    try {
      const params = options?.date
        ? `?date=${encodeURIComponent(options.date)}`
        : "";
      const res = await fetch(`/api/exercise-plans${params}`);
      const payload = await safeJson(res);
      if (!res.ok) {
        logger.warn("exercise-plans-client", "fetchExercisePlans failed");
        return null;
      }
      if (!isPlansPayload(payload)) {
        logger.warn(
          "exercise-plans-client",
          "fetchExercisePlans returned an invalid payload",
        );
        return null;
      }
      const data: GetExercisePlansResponse = { plans: payload.plans };
      if (latestRequestIdByKey.get(key) === requestId) {
        const entry: CacheEntry = { ts: Date.now(), data };
        memoryCache.set(key, entry);
        setSessionCache(key, entry);
      }
      return data;
    } catch (error) {
      logger.warn("exercise-plans-client", "fetchExercisePlans error", error);
      return null;
    } finally {
      if (inflight.get(key) === request) inflight.delete(key);
    }
  })();

  inflight.set(key, request);
  return request;
}

export async function createExercisePlan(
  draft: ExercisePlanDraft,
): Promise<ExercisePlanView> {
  const res = await fetch("/api/exercise-plans", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(draft),
  });
  const payload = await safeJson(res);
  if (!res.ok) {
    throw new Error(errorMessage(payload, "Failed to create exercise plan"));
  }
  invalidateExercisePlansClientCache();
  return payload as ExercisePlanView;
}

function templateToDraft(template: ExercisePlanTemplate): ExercisePlanDraft {
  const draft: ExercisePlanDraft = {
    name: template.name,
    focus: template.focus,
    difficulty: template.difficulty,
    durationMinutes: template.durationMinutes,
    frequencyPerWeek: template.frequencyPerWeek,
    description: template.description,
    isActive: true,
    items: template.items.map((item) => ({
      dayOfWeek: item.dayOfWeek,
      order: item.order,
      name: item.name,
      exerciseId: item.exerciseId ?? null,
      category: item.category,
      muscleGroup: item.muscleGroup ?? null,
      sets: item.sets ?? null,
      reps: item.reps ?? null,
      durationMinutes: item.durationMinutes ?? null,
      notes: item.notes ?? null,
    })),
  };
  return draft;
}

export async function createExercisePlanFromTemplate(
  template: ExercisePlanTemplate,
): Promise<ExercisePlanView> {
  return createExercisePlan(templateToDraft(template));
}

export async function updateExercisePlan(
  id: string,
  patch: ExercisePlanPatch,
  options?: { date?: string },
): Promise<ExercisePlanView> {
  const params = options?.date
    ? `?date=${encodeURIComponent(options.date)}`
    : "";
  const res = await fetch(
    `/api/exercise-plans/${encodeURIComponent(id)}${params}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    },
  );
  const payload = await safeJson(res);
  if (!res.ok) {
    throw new Error(errorMessage(payload, "Failed to update exercise plan"));
  }
  invalidateExercisePlansClientCache();
  return payload as ExercisePlanView;
}

export async function deleteExercisePlan(id: string): Promise<void> {
  const res = await fetch(`/api/exercise-plans/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  const payload = await safeJson(res);
  if (!res.ok) {
    throw new Error(errorMessage(payload, "Failed to delete exercise plan"));
  }
  invalidateExercisePlansClientCache();
}

export async function updateExercisePlanItem(
  planId: string,
  itemId: string,
  patch: ExercisePlanItemPatch,
  options?: { invalidateCache?: boolean },
): Promise<ExercisePlanView> {
  const res = await fetch(
    `/api/exercise-plans/${encodeURIComponent(planId)}/items/${encodeURIComponent(itemId)}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    },
  );
  const payload = await safeJson(res);
  if (!res.ok) {
    throw new Error(errorMessage(payload, "Failed to update exercise item"));
  }
  if (options?.invalidateCache !== false) {
    invalidateExercisePlansClientCache();
  }
  return payload as ExercisePlanView;
}

export interface AddExercisePlanItemResponse {
  plans: ExercisePlanView[];
  itemId: string;
}

export async function addExercisePlanItem(
  planId: string,
  item: ExercisePlanItemDraft,
  options?: { date?: string },
): Promise<AddExercisePlanItemResponse> {
  const params = options?.date
    ? `?date=${encodeURIComponent(options.date)}`
    : "";
  const res = await fetch(
    `/api/exercise-plans/${encodeURIComponent(planId)}/items${params}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    },
  );
  const payload = await safeJson(res);
  if (!res.ok) {
    throw new Error(errorMessage(payload, "Failed to add exercise item"));
  }
  invalidateExercisePlansClientCache();
  const record =
    typeof payload === "object" && payload !== null
      ? (payload as { plans?: unknown; itemId?: unknown })
      : {};
  return {
    plans: Array.isArray(record.plans)
      ? (record.plans as ExercisePlanView[])
      : [],
    itemId:
      typeof record.itemId === "string" ? record.itemId : "",
  };
}

export async function deleteExercisePlanItem(
  planId: string,
  itemId: string,
  options?: { date?: string },
): Promise<{ plans: ExercisePlanView[] }> {
  const params = options?.date
    ? `?date=${encodeURIComponent(options.date)}`
    : "";
  const res = await fetch(
    `/api/exercise-plans/${encodeURIComponent(planId)}/items/${encodeURIComponent(itemId)}${params}`,
    { method: "DELETE" },
  );
  const payload = await safeJson(res);
  if (!res.ok) {
    throw new Error(errorMessage(payload, "Failed to delete exercise item"));
  }
  invalidateExercisePlansClientCache();
  const record =
    typeof payload === "object" && payload !== null
      ? (payload as { plans?: unknown })
      : {};
  return {
    plans: Array.isArray(record.plans)
      ? (record.plans as ExercisePlanView[])
      : [],
  };
}

export function toggleExercisePlanItem(
  planId: string,
  itemId: string,
  completed: boolean,
  date?: string,
  options?: { invalidateCache?: boolean },
): Promise<ExercisePlanView> {
  return updateExercisePlanItem(
    planId,
    itemId,
    {
      completed,
      ...(date ? { date } : {}),
    },
    options,
  );
}

export async function updateExerciseSchedule(
  updates: ExerciseScheduleUpdate[],
): Promise<void> {
  const res = await fetch("/api/exercise-plans/schedule", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items: updates }),
  });
  if (!res.ok) {
    const payload = await safeJson(res);
    throw new Error(errorMessage(payload, "Failed to update exercise schedule"));
  }
}

export async function seedStarterExercisePlans(): Promise<SeedExercisePlansResponse> {
  const res = await fetch("/api/exercise-plans/seed", { method: "POST" });
  const payload = await safeJson(res);
  if (!res.ok) {
    throw new Error(
      errorMessage(payload, "Failed to add starter exercise plans"),
    );
  }
  invalidateExercisePlansClientCache();
  if (typeof payload === "object" && payload !== null) {
    const record = payload as { plans?: unknown; created?: unknown };
    return {
      plans: Array.isArray(record.plans)
        ? (record.plans as ExercisePlanView[])
        : [],
      created:
        typeof record.created === "number" && Number.isFinite(record.created)
          ? record.created
          : 0,
    };
  }
  return { plans: [], created: 0 };
}
