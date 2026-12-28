import { logger } from "@/lib/logger";
import { useState, useEffect, useCallback } from "react";
import {
  MEAL_SLOT_OPTIONS,
  isThemeOption,
  normalizeMealSlots,
  type MealSlotOption,
} from "@/lib/profileOptions";

export interface UserPreferences {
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
};

const PREFS_CACHE_KEY = "user_prefs_cache";
const PREFS_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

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
    // ignore
  }
}

let inflightLoad: Promise<UserPreferences | null> | null = null;

async function fetchPreferences(): Promise<UserPreferences | null> {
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

export function useUserPreferences() {
  const [preferences, setPreferences] = useState<UserPreferences>(() => {
    // Hydrate from sessionStorage immediately to avoid loading state flash
    return getCachedPreferences() ?? DEFAULT_PREFERENCES;
  });
  const [isLoading, setIsLoading] = useState(() => !getCachedPreferences());

  useEffect(() => {
    let active = true;
    // Always revalidate with the server so changes made on another page
    // (e.g. Settings) are picked up immediately.
    fetchPreferences()
      .then((prefs) => {
        if (active && prefs) setPreferences(prefs);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    const prefs = await fetchPreferences();
    if (prefs) setPreferences(prefs);
    setIsLoading(false);
    return prefs;
  }, []);

  const updatePreferences = useCallback(
    async (updates: Partial<UserPreferences>): Promise<boolean> => {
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
          return false;
        }
        const data = await res.json();
        const prefs = normalizePreferences(data);
        setPreferences(prefs);
        setCachedPreferences(prefs);
        return true;
      } catch (error) {
        logger.warn("preferences", "Failed to update preferences", error);
        return false;
      }
    },
    [],
  );

  return { preferences, isLoading, updatePreferences, refresh };
}
