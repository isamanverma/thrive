"use client";

import { useEffect, useMemo, useRef } from "react";
import { useTheme } from "next-themes";
import { useUserPreferences } from "@/hooks/useUserPreferences";
import {
  applyAccessibilityPreferencesToDocument,
  writeStoredAccessibilityPreferences,
  type AccessibilityPreferences,
} from "@/lib/accessibilityPreferences";

/**
 * Applies the theme saved in UserPreference to next-themes once preferences
 * have loaded, and syncs the browser timezone when it differs.
 */
export function PreferencesSync() {
  const { preferences, isLoading, updatePreferences } = useUserPreferences();
  const { setTheme } = useTheme();
  const lastApplied = useRef<string | null>(null);
  const timezoneChecked = useRef(false);
  const accessibility = useMemo<AccessibilityPreferences>(
    () => ({
      textSize: preferences.textSize,
      highContrast: preferences.highContrast,
      reduceMotion: preferences.reduceMotion,
      underlineLinks: preferences.underlineLinks,
      strongFocus: preferences.strongFocus,
    }),
    [
      preferences.textSize,
      preferences.highContrast,
      preferences.reduceMotion,
      preferences.underlineLinks,
      preferences.strongFocus,
    ],
  );

  useEffect(() => {
    if (isLoading) return;
    applyAccessibilityPreferencesToDocument(accessibility);
    writeStoredAccessibilityPreferences(accessibility);
  }, [isLoading, accessibility]);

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
