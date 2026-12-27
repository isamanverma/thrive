import { MACRO_COLORS, MACRO_KEYS, STATUS_COLORS } from "../src/lib/macroColors";
import {
  eatenCardClass,
  isReceiptConfirmed,
  kcalConfidenceClass,
  plannedCardClass,
} from "../src/components/meals/mealState";

describe("macro color tokens", () => {
  it("defines the four nutrition tokens with distinct colors", () => {
    expect(MACRO_KEYS).toEqual(["protein", "carbs", "fat", "calories"]);
    for (const key of MACRO_KEYS) {
      const token = MACRO_COLORS[key];
      expect(token.text).toBeTruthy();
      expect(token.bg).toBeTruthy();
      expect(token.softBg).toBeTruthy();
      expect(token.border).toBeTruthy();
      expect(token.chart).toBeTruthy();
      expect(token.hex).toMatch(/^#[0-9a-f]{6}$/i);
    }
    expect(MACRO_COLORS.protein.bg).toBe("bg-sky-500");
    expect(MACRO_COLORS.carbs.bg).toBe("bg-amber-500");
    expect(MACRO_COLORS.fat.bg).toBe("bg-rose-500");
    expect(MACRO_COLORS.calories.bg).toBe("bg-orange-500");
  });

  it("exposes semantic status colors", () => {
    expect(STATUS_COLORS.good.text).toContain("emerald");
    expect(STATUS_COLORS.warning.text).toContain("amber");
    expect(STATUS_COLORS.over.text).toContain("rose");
  });
});

describe("meal card states", () => {
  it("treats reviewedAt as confirmed and styles kcal dashed vs solid", () => {
    const iso = "2026-12-27T10:00:00.000Z";
    expect(isReceiptConfirmed(iso)).toBe(true);
    expect(isReceiptConfirmed(null)).toBe(false);
    expect(isReceiptConfirmed(undefined)).toBe(false);

    expect(kcalConfidenceClass(iso)).toContain("decoration-solid");
    expect(kcalConfidenceClass(null)).toContain("decoration-dashed");
    expect(kcalConfidenceClass(undefined)).toContain("decoration-dashed");
  });

  it("uses dashed ghost styling for planned cards and solid for eaten", () => {
    expect(plannedCardClass).toContain("border-dashed");
    expect(eatenCardClass).toContain("border-solid");
  });
});
