export const TEXT_SIZE_OPTIONS = ["default", "large", "xlarge"] as const;

export type TextSizeOption = (typeof TEXT_SIZE_OPTIONS)[number];

export interface AccessibilityPreferences {
  textSize: TextSizeOption;
  highContrast: boolean;
  reduceMotion: boolean;
  underlineLinks: boolean;
  strongFocus: boolean;
}

export const DEFAULT_ACCESSIBILITY_PREFERENCES: AccessibilityPreferences = {
  textSize: "default",
  highContrast: false,
  reduceMotion: false,
  underlineLinks: false,
  strongFocus: false,
};

export const ACCESSIBILITY_STORAGE_KEY = "thrive_accessibility";
export const ACCESSIBILITY_CHANGE_EVENT = "thrive-accessibility-change";

export function isTextSizeOption(value: unknown): value is TextSizeOption {
  return (
    typeof value === "string" &&
    (TEXT_SIZE_OPTIONS as readonly string[]).includes(value)
  );
}

export function normalizeAccessibilityPreferences(
  value: unknown,
): AccessibilityPreferences {
  const source =
    typeof value === "object" && value !== null && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {};
  return {
    textSize: isTextSizeOption(source.textSize)
      ? source.textSize
      : DEFAULT_ACCESSIBILITY_PREFERENCES.textSize,
    highContrast:
      typeof source.highContrast === "boolean"
        ? source.highContrast
        : DEFAULT_ACCESSIBILITY_PREFERENCES.highContrast,
    reduceMotion:
      typeof source.reduceMotion === "boolean"
        ? source.reduceMotion
        : DEFAULT_ACCESSIBILITY_PREFERENCES.reduceMotion,
    underlineLinks:
      typeof source.underlineLinks === "boolean"
        ? source.underlineLinks
        : DEFAULT_ACCESSIBILITY_PREFERENCES.underlineLinks,
    strongFocus:
      typeof source.strongFocus === "boolean"
        ? source.strongFocus
        : DEFAULT_ACCESSIBILITY_PREFERENCES.strongFocus,
  };
}

export function accessibilityPreferencesEqual(
  a: AccessibilityPreferences,
  b: AccessibilityPreferences,
): boolean {
  return (
    a.textSize === b.textSize &&
    a.highContrast === b.highContrast &&
    a.reduceMotion === b.reduceMotion &&
    a.underlineLinks === b.underlineLinks &&
    a.strongFocus === b.strongFocus
  );
}

export function shouldReduceMotion(): boolean {
  if (typeof window === "undefined") return false;
  if (
    typeof document !== "undefined" &&
    document.documentElement.getAttribute("data-reduce-motion") === "true"
  ) {
    return true;
  }
  return (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function readStoredAccessibilityPreferences(): AccessibilityPreferences | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ACCESSIBILITY_STORAGE_KEY);
    if (!raw) return null;
    return normalizeAccessibilityPreferences(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function writeStoredAccessibilityPreferences(
  preferences: AccessibilityPreferences,
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      ACCESSIBILITY_STORAGE_KEY,
      JSON.stringify(preferences),
    );
  } catch {
    // Ignore storage failures (private mode / quota).
  }
  window.dispatchEvent(new Event(ACCESSIBILITY_CHANGE_EVENT));
}

export function applyAccessibilityPreferencesToDocument(
  preferences: AccessibilityPreferences,
): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;

  if (preferences.textSize === "default") {
    root.removeAttribute("data-text-size");
  } else {
    root.setAttribute("data-text-size", preferences.textSize);
  }

  if (preferences.highContrast) root.setAttribute("data-contrast", "high");
  else root.removeAttribute("data-contrast");

  if (preferences.reduceMotion) {
    root.setAttribute("data-reduce-motion", "true");
  } else {
    root.removeAttribute("data-reduce-motion");
  }

  if (preferences.underlineLinks) {
    root.setAttribute("data-underline-links", "true");
  } else {
    root.removeAttribute("data-underline-links");
  }

  if (preferences.strongFocus) {
    root.setAttribute("data-strong-focus", "true");
  } else {
    root.removeAttribute("data-strong-focus");
  }
}
