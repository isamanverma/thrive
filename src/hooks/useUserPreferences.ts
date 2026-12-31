"use client";

import { logger } from "@/lib/logger";
import { useCallback, useSyncExternalStore } from "react";
import {
  DEFAULT_ACCESSIBILITY_PREFERENCES,
  normalizeAccessibilityPreferences,
  type AccessibilityPreferences,
} from "@/lib/accessibilityPreferences";
import {
  MEAL_SLOT_OPTIONS,
  isThemeOption,
  normalizeMealSlots,
  type MealSlotOption,
} from "@/lib/profileOptions";

export interface UserPreferences extends AccessibilityPreferences {
  weekStartDay: number;
  theme: string;
  timezone: string;
  emailRecap: boolean;
  emailReminders: boolean;
  mealSlots: MealSlotOption[];
}

const DEFAULT_PREFERENCES: UserPreferences = {
  weekStartDay: 1,
  theme: "system",
  timezone: "UTC",
  emailRecap: true,
  emailReminders: true,
  mealSlots: [...MEAL_SLOT_OPTIONS],
  ...DEFAULT_ACCESSIBILITY_PREFERENCES,
};

const PREFS_CACHE_KEY = "user_prefs_cache";
const PREFS_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

interface PreferencesSnapshot {
  preferences: UserPreferences;
  isLoading: boolean;
}

// Module-level store shared by every useUserPreferences consumer in the app.
// One fetch per page load, synchronous cache hydration, and optimistic PATCH
// updates broadcast to AppSidebar, PreferencesSync, Settings, Dashboard, etc.
let snapshot: PreferencesSnapshot = {
  preferences: DEFAULT_PREFERENCES,
  isLoading: true,
};
const SERVER_SNAPSHOT: PreferencesSnapshot = {
  preferences: DEFAULT_PREFERENCES,
  isLoading: true,
};
const listeners = new Set<() => void>();
let initialized = false;
let loadStarted = false;
let inflightLoad: Promise<UserPreferences | null> | null = null;
let updateSeq = 0;
let updateQueue: Promise<boolean> = Promise.resolve(true);

function normalizePreferences(data: Partial<UserPreferences>): UserPreferences {
  return {
    weekStartDay:
      typeof data.weekStartDay === "number" &&
      Number.isInteger(data.weekStartDay) &&
      data.weekStartDay >= 0 &&
      data.weekStartDay <= 6
        ? data.weekStartDay
        : DEFAULT_PREFERENCES.weekStartDay,
    theme: isThemeOption(data.theme)
      ? data.theme
      : DEFAULT_PREFERENCES.theme,
    timezone:
      typeof data.timezone === "string" && data.timezone.trim()
        ? data.timezone.trim()
        : DEFAULT_PREFERENCES.timezone,
    emailRecap:
      typeof data.emailRecap === "boolean"
        ? data.emailRecap
        : DEFAULT_PREFERENCES.emailRecap,
    emailReminders:
      typeof data.emailReminders === "boolean"
        ? data.emailReminders
        : DEFAULT_PREFERENCES.emailReminders,
    mealSlots: normalizeMealSlots(data.mealSlots),
    ...normalizeAccessibilityPreferences(data),
  };
}

function getCachedPreferences(): UserPreferences | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(PREFS_CACHE_KEY);
    if (!raw) return null;
    const { ts, data } = JSON.parse(raw);
    if (Date.now() - ts > PREFS_CACHE_TTL_MS) return null;
    return normalizePreferences(data);
  } catch {
    return null;
  }
}

function setCachedPreferences(prefs: UserPreferences) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(
      PREFS_CACHE_KEY,
      JSON.stringify({ ts: Date.now(), data: prefs }),
    );
  } catch {
    // Ignore storage failures (private mode / quota).
  }
}

function emit() {
  listeners.forEach((listener) => listener());
}

function setSnapshot(next: PreferencesSnapshot) {
  snapshot = next;
  emit();
}

function ensureInitialized() {
  if (initialized) return;
  initialized = true;
  const cached = getCachedPreferences();
  if (cached) {
    snapshot = { preferences: cached, isLoading: false };
  }
}

function getClientSnapshot(): PreferencesSnapshot {
  ensureInitialized();
  return snapshot;
}

function getServerSnapshot(): PreferencesSnapshot {
  return SERVER_SNAPSHOT;
}

async function fetchPreferencesFromServer(): Promise<UserPreferences | null> {
  if (typeof window === "undefined") return null;
  if (inflightLoad) return inflightLoad;

  const request = (async () => {
    try {
      const res = await fetch("/api/user/preferences");
      if (!res.ok) return null;
      const data = await res.json();
      const prefs = normalizePreferences(data);
      setCachedPreferences(prefs);
      return prefs;
    } catch (error) {
      logger.warn("preferences", "Failed to load preferences", error);
      return null;
    }
  })();

  inflightLoad = request;
  request.then(() => {
    if (inflightLoad === request) inflightLoad = null;
  });

  return request;
}

function ensureLoaded() {
  if (loadStarted || typeof window === "undefined") return;
  loadStarted = true;
  const seqAtStart = updateSeq;
  void fetchPreferencesFromServer().then((prefs) => {
    if (prefs && updateSeq === seqAtStart) {
      setSnapshot({ preferences: prefs, isLoading: false });
    } else if (prefs) {
      // A newer optimistic update is already applied; keep it.
      setSnapshot({ ...snapshot, isLoading: false });
    } else {
      setSnapshot({ ...snapshot, isLoading: false });
      loadStarted = false;
    }
  });
}

function subscribe(listener: () => void): () => void {
  ensureInitialized();
  listeners.add(listener);
  ensureLoaded();
  return () => {
    listeners.delete(listener);
  };
}

function valuesEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (Array.isArray(a) && Array.isArray(b)) {
    return (
      a.length === b.length && a.every((item, index) => Object.is(item, b[index]))
    );
  }
  return false;
}

async function sendPatch(
  updates: Partial<UserPreferences>,
): Promise<UserPreferences | null> {
  try {
    const res = await fetch("/api/user/preferences", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      logger.warn(
        "preferences",
        `Failed to update preferences: ${errorData.error ?? res.statusText}`,
      );
      return null;
    }
    const data = await res.json();
    return normalizePreferences(data);
  } catch (error) {
    logger.warn("preferences", "Failed to update preferences", error);
    return null;
  }
}

async function updatePreferences(
  updates: Partial<UserPreferences>,
): Promise<boolean> {
  ensureInitialized();
  const previous = snapshot.preferences;
  const optimistic = normalizePreferences({ ...previous, ...updates });
  const seq = ++updateSeq;
  snapshot = { ...snapshot, preferences: optimistic };
  setCachedPreferences(optimistic);
  emit();

  const run = updateQueue.then(async () => {
    const serverPrefs = await sendPatch(updates);
    if (serverPrefs) {
      if (seq === updateSeq) {
        snapshot = { ...snapshot, preferences: serverPrefs };
        setCachedPreferences(serverPrefs);
        emit();
      }
      return true;
    }

    // Failed: roll back the fields this call touched (unless a newer update
    // already changed that field to something else).
    const current = snapshot.preferences;
    const reverted: UserPreferences = { ...current };
    for (const key of Object.keys(updates) as Array<keyof UserPreferences>) {
      if (valuesEqual(current[key], optimistic[key])) {
        Object.assign(reverted, { [key]: previous[key] });
      }
    }
    snapshot = {
      ...snapshot,
      preferences: normalizePreferences(reverted),
    };
    setCachedPreferences(snapshot.preferences);
    emit();
    return false;
  });

  updateQueue = run.catch(() => false);
  return run;
}

async function refreshPreferences(): Promise<UserPreferences | null> {
  ensureInitialized();
  const seqAtStart = updateSeq;
  setSnapshot({ ...snapshot, isLoading: true });
  const prefs = await fetchPreferencesFromServer();
  if (prefs && updateSeq === seqAtStart) {
    setSnapshot({ preferences: prefs, isLoading: false });
  } else {
    setSnapshot({ ...snapshot, isLoading: false });
  }
  return prefs;
}

export function useUserPreferences() {
  const state = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );
  const refresh = useCallback(() => refreshPreferences(), []);
  return {
    preferences: state.preferences,
    isLoading: state.isLoading,
    updatePreferences,
    refresh,
  };
}
