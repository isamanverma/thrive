import type {
  ProgressEntryView,
  ProgressOverview,
} from "./progress";

const PROGRESS_CACHE_TTL_MS = 60_000;
const progressCache = new Map<
  string,
  { ts: number; data: ProgressOverview }
>();
const progressInflight = new Map<string, Promise<ProgressOverview>>();
let progressCacheVersion = 0;

function progressKey(dateKey: string, days: number): string {
  return `${dateKey}|${days}`;
}

/** Synchronous cache read for instant back-navigation paint. */
export function peekCachedProgressOverview(
  dateKey: string,
  days = 56,
): ProgressOverview | null {
  const cached = progressCache.get(progressKey(dateKey, days));
  if (!cached) return null;
  if (Date.now() - cached.ts > PROGRESS_CACHE_TTL_MS) {
    progressCache.delete(progressKey(dateKey, days));
    return null;
  }
  return cached.data;
}

export function setCachedProgressOverview(
  dateKey: string,
  days: number,
  data: ProgressOverview,
): void {
  progressCache.set(progressKey(dateKey, days), { ts: Date.now(), data });
}

export function invalidateProgressCache(): void {
  progressCacheVersion += 1;
  progressCache.clear();
}

async function safeJson(res: Response): Promise<unknown> {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function extractError(payload: unknown, fallback: string): string {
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

export async function fetchProgressOverview(
  dateKey: string,
  days = 56,
  options?: { force?: boolean },
): Promise<ProgressOverview> {
  const key = progressKey(dateKey, days);
  if (!options?.force) {
    const cached = progressCache.get(key);
    if (cached && Date.now() - cached.ts <= PROGRESS_CACHE_TTL_MS) {
      return cached.data;
    }
    const existing = progressInflight.get(key);
    if (existing) return existing;
  }

  const params = new URLSearchParams({
    date: dateKey,
    days: String(days),
  });
  const versionAtStart = progressCacheVersion;
  let request: Promise<ProgressOverview> | null = null;
  request = (async () => {
    const res = await fetch(`/api/progress?${params.toString()}`);
    const payload = await safeJson(res);
    if (!res.ok) {
      throw new Error(extractError(payload, "Failed to load progress"));
    }
    const data = payload as ProgressOverview;
    if (progressCacheVersion === versionAtStart) {
      progressCache.set(key, { ts: Date.now(), data });
    }
    return data;
  })().finally(() => {
    if (request && progressInflight.get(key) === request) {
      progressInflight.delete(key);
    }
  });
  progressInflight.set(key, request);
  return request;
}

export async function logWeightEntry(input: {
  date: string;
  weight: number;
  notes?: string | null;
}): Promise<ProgressEntryView> {
  const res = await fetch("/api/progress", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const payload = await safeJson(res);
  if (!res.ok) {
    throw new Error(extractError(payload, "Failed to save weight entry"));
  }
  invalidateProgressCache();
  if (
    typeof payload === "object" &&
    payload !== null &&
    "entry" in payload
  ) {
    return (payload as { entry: ProgressEntryView }).entry;
  }
  return payload as ProgressEntryView;
}

export async function updateWeightEntry(
  id: string,
  patch: { date?: string; weight?: number; notes?: string | null },
): Promise<ProgressEntryView> {
  const res = await fetch(`/api/progress/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });
  const payload = await safeJson(res);
  if (!res.ok) {
    throw new Error(extractError(payload, "Failed to update weight entry"));
  }
  invalidateProgressCache();
  if (
    typeof payload === "object" &&
    payload !== null &&
    "entry" in payload
  ) {
    return (payload as { entry: ProgressEntryView }).entry;
  }
  return payload as ProgressEntryView;
}

export async function deleteWeightEntry(id: string): Promise<void> {
  const res = await fetch(`/api/progress/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  const payload = await safeJson(res);
  if (!res.ok) {
    throw new Error(extractError(payload, "Failed to delete weight entry"));
  }
  invalidateProgressCache();
}
