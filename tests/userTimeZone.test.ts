import {
  DEFAULT_TIMEZONE,
  getIsoWeekKey,
  getLocalDateKey,
  getLocalHour,
  getZonedDateParts,
  isValidTimeZone,
  normalizeTimeZone,
} from "../src/lib/userTimeZone";

describe("isValidTimeZone / normalizeTimeZone", () => {
  it("accepts UTC and real IANA zones and rejects junk", () => {
    expect(isValidTimeZone("UTC")).toBe(true);
    expect(isValidTimeZone("Asia/Kolkata")).toBe(true);
    expect(isValidTimeZone("America/New_York")).toBe(true);
    expect(isValidTimeZone("Europe/London")).toBe(true);
    expect(isValidTimeZone("Invalid/Zone")).toBe(false);
    expect(isValidTimeZone("")).toBe(false);
    expect(isValidTimeZone("   ")).toBe(false);
    expect(isValidTimeZone(123)).toBe(false);
    expect(isValidTimeZone(null)).toBe(false);
  });

  it("normalizes invalid values to UTC", () => {
    expect(normalizeTimeZone("Asia/Tokyo")).toBe("Asia/Tokyo");
    expect(normalizeTimeZone("Nope/Nowhere")).toBe(DEFAULT_TIMEZONE);
    expect(normalizeTimeZone(undefined)).toBe(DEFAULT_TIMEZONE);
  });
});

describe("getZonedDateParts", () => {
  it("computes local date, hour and weekday across the date line", () => {
    // 2026-12-27T23:30Z is already Monday 2026-12-28 05:00 in Kolkata.
    const instant = new Date("2026-12-27T23:30:00.000Z");
    const kolkata = getZonedDateParts(instant, "Asia/Kolkata");
    expect(kolkata).toMatchObject({
      dateKey: "2026-12-28",
      hour: 5,
      minute: 0,
      weekday: 1,
    });
    expect(getLocalDateKey(instant, "Asia/Kolkata")).toBe("2026-12-28");
    expect(getLocalHour(instant, "Asia/Kolkata")).toBe(5);

    // Same instant is Sunday evening in New York (EST = UTC-5).
    const ny = getZonedDateParts(instant, "America/New_York");
    expect(ny).toMatchObject({
      dateKey: "2026-12-27",
      hour: 18,
      minute: 30,
      weekday: 0,
    });
    expect(getLocalDateKey(instant, "UTC")).toBe("2026-12-27");
  });

  it("handles midnight as hour 0 and DST transitions", () => {
    expect(getLocalHour(new Date("2026-12-27T00:00:00.000Z"), "UTC")).toBe(0);

    // US DST starts 2026-03-08 at 02:00 local (07:00Z).
    const before = getZonedDateParts(
      new Date("2026-03-08T06:30:00.000Z"),
      "America/New_York",
    );
    const after = getZonedDateParts(
      new Date("2026-03-08T07:30:00.000Z"),
      "America/New_York",
    );
    expect(before).toMatchObject({ dateKey: "2026-03-08", hour: 1, minute: 30 });
    expect(after).toMatchObject({ dateKey: "2026-03-08", hour: 3, minute: 30 });
  });

  it("falls back to UTC for an invalid timezone", () => {
    const instant = new Date("2026-12-27T23:30:00.000Z");
    expect(getZonedDateParts(instant, "Not/AZone")).toMatchObject({
      dateKey: "2026-12-27",
      hour: 23,
    });
  });
});

describe("getIsoWeekKey", () => {
  it("computes ISO year/week around year boundaries", () => {
    expect(getIsoWeekKey("2026-01-01")).toBe("2026-W01");
    expect(getIsoWeekKey("2025-12-29")).toBe("2026-W01");
    expect(getIsoWeekKey("2026-12-28")).toBe("2026-W53");
    expect(getIsoWeekKey("2024-12-30")).toBe("2025-W01");
    expect(getIsoWeekKey("2026-07-15")).toBe("2026-W29");
  });
});
