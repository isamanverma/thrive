import {
  bumpMealHour,
  bumpMealMinute,
  combineLocalDateTime,
  isLocalSlotAnchor,
  localTimeOf,
  setMealPeriod,
  toLocalSlotTimestamp,
} from "../src/lib/mealDate";

describe("meal time helpers", () => {
  it("wraps hour steps across noon and midnight", () => {
    expect(bumpMealHour("23:41", 1)).toBe("00:41");
    expect(bumpMealHour("11:00", 1)).toBe("12:00");
    expect(bumpMealHour("12:30", 1)).toBe("13:30");
    expect(bumpMealHour("12:00", -1)).toBe("11:00");
    expect(bumpMealHour("00:15", -1)).toBe("23:15");
  });

  it("steps minutes by 5 and carries into the hour/day", () => {
    expect(bumpMealMinute("23:58", 5)).toBe("00:00");
    expect(bumpMealMinute("23:56", 5)).toBe("00:00");
    expect(bumpMealMinute("23:21", 5)).toBe("23:25");
    expect(bumpMealMinute("00:02", -5)).toBe("00:00");
    expect(bumpMealMinute("12:01", -5)).toBe("12:00");
    expect(bumpMealMinute("00:00", -5)).toBe("23:55");
  });

  it("switches AM/PM without changing the 12-hour value or minutes", () => {
    expect(setMealPeriod("23:30", "AM")).toBe("11:30");
    expect(setMealPeriod("11:30", "PM")).toBe("23:30");
    expect(setMealPeriod("00:30", "PM")).toBe("12:30");
    expect(setMealPeriod("12:30", "AM")).toBe("00:30");
  });

  it("combines and reads back local date/time values", () => {
    const iso = combineLocalDateTime("2026-12-29", "09:15");
    expect(localTimeOf(iso)).toBe("09:15");
    expect(isLocalSlotAnchor(iso, "lunch")).toBe(false);
    expect(isLocalSlotAnchor(toLocalSlotTimestamp("2026-12-29", "lunch"), "lunch")).toBe(
      true,
    );
  });
});
