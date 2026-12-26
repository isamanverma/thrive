"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import { useUserPreferences } from "@/hooks/useUserPreferences";

/**
 * Applies the theme saved in UserPreference to next-themes once preferences
 * have loaded, and syncs the browser timezone when it differs.
 */
export function PreferencesSync() {
  const { preferences, isLoading, updatePreferences } = useUserPreferences();
  const { setTheme } = useTheme();
  const lastApplied = useRef<string | null>(null);
  const timezoneChecked = useRef(false);

  useEffect(() => {
    if (isLoading) return;
    if (lastApplied.current === preferences.theme) return;
    lastApplied.current = preferences.theme;
    setTheme(preferences.theme);
  }, [isLoading, preferences.theme, setTheme]);

  useEffect(() => {
    if (isLoading || timezoneChecked.current) return;
    timezoneChecked.current = true;
    let detected: string | undefined;
    try {
      detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      detected = undefined;
    }
    if (!detected || detected === preferences.timezone) return;
    void updatePreferences({ timezone: detected }).then((ok) => {
      if (!ok) timezoneChecked.current = false;
    });
  }, [isLoading, preferences.timezone, updatePreferences]);

  return null;
}
