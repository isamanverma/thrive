import {
  accessibilityPreferencesEqual,
  DEFAULT_ACCESSIBILITY_PREFERENCES,
  isTextSizeOption,
  normalizeAccessibilityPreferences,
} from "../src/lib/accessibilityPreferences";

describe("accessibility preferences", () => {
  it("recognizes only supported text sizes", () => {
    expect(isTextSizeOption("default")).toBe(true);
    expect(isTextSizeOption("large")).toBe(true);
    expect(isTextSizeOption("xlarge")).toBe(true);
    expect(isTextSizeOption("huge")).toBe(false);
    expect(isTextSizeOption(2)).toBe(false);
  });

  it("normalizes partial or invalid payloads to safe defaults", () => {
    expect(normalizeAccessibilityPreferences(null)).toEqual(
      DEFAULT_ACCESSIBILITY_PREFERENCES,
    );
    expect(normalizeAccessibilityPreferences("bad")).toEqual(
      DEFAULT_ACCESSIBILITY_PREFERENCES,
    );
    expect(
      normalizeAccessibilityPreferences({
        textSize: "large",
        highContrast: true,
        reduceMotion: "yes",
        underlineLinks: false,
        strongFocus: true,
      }),
    ).toEqual({
      textSize: "large",
      highContrast: true,
      reduceMotion: false,
      underlineLinks: false,
      strongFocus: true,
    });
  });

  it("compares every accessibility field", () => {
    const base = { ...DEFAULT_ACCESSIBILITY_PREFERENCES };
    expect(accessibilityPreferencesEqual(base, { ...base })).toBe(true);
    expect(
      accessibilityPreferencesEqual(base, { ...base, highContrast: true }),
    ).toBe(false);
    expect(
      accessibilityPreferencesEqual(base, { ...base, textSize: "xlarge" }),
    ).toBe(false);
  });
});
