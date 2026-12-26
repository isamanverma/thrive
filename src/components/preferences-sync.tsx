"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import { useUserPreferences } from "@/hooks/useUserPreferences";

/**
 * Applies the theme saved in UserPreference to next-themes once preferences
 * have loaded. Keeps the database as the source of truth across devices.
 */
export function PreferencesSync() {
  const { preferences, isLoading } = useUserPreferences();
  const { setTheme } = useTheme();
  const lastApplied = useRef<string | null>(null);

  useEffect(() => {
    if (isLoading) return;
    if (lastApplied.current === preferences.theme) return;
    lastApplied.current = preferences.theme;
    setTheme(preferences.theme);
  }, [isLoading, preferences.theme, setTheme]);

  return null;
}
