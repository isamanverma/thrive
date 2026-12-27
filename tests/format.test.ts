import {
  formatKcal,
  formatMediumDate,
  formatNumber,
  formatShortDate,
  formatTime,
  formatWeightKg,
  formatWeightValue,
} from "../src/lib/format";

describe("format helpers", () => {
  it("formats numbers and calories with grouping", () => {
    expect(formatNumber(1250.4)).toBe("1,250");
    expect(formatNumber(Number.NaN)).toBe("—");
    expect(formatKcal(520)).toBe("520 kcal");
    expect(formatKcal(1250)).toBe("1,250 kcal");
    expect(formatKcal(null)).toBe("—");
    expect(formatKcal(undefined)).toBe("—");
  });

  it("formats weights in kg", () => {
    expect(formatWeightKg(72.4)).toBe("72.4 kg");
    expect(formatWeightKg(null)).toBe("—");
    expect(formatWeightValue(72.45, 1)).toBe("72.5");
    expect(formatWeightValue(undefined)).toBe("—");
  });

  it("formats timestamps as local clock time", () => {
    const iso = new Date(2026, 11, 27, 8, 30).toISOString();
    expect(formatTime(iso)).toMatch(/8:30/);
    expect(formatTime("not-a-date")).toBe("not-a-date");
    expect(formatTime(null)).toBe("");
  });

  it("formats date keys (YYYY-MM-DD) consistently in UTC", () => {
    expect(formatShortDate("2026-12-27")).toBe("Dec 27");
    expect(formatMediumDate("2026-12-27")).toBe("Sun, Dec 27");
    expect(formatShortDate(null)).toBe("—");
    expect(formatShortDate("bad-key")).toBe("bad-key");
  });
});
