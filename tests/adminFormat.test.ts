import {
  average,
  clampPage,
  escapeLikePattern,
  formatPercent,
  formatUtcCompact,
  formatUtcDate,
  formatUtcDateTime,
  initialsFor,
  parsePageParam,
  readEnumParam,
  readStringParam,
} from "../src/lib/admin/format";
import {
  addUtcDays,
  buildUtcDayKeys,
  fillDaySeries,
  fillMealSeries,
  peakBy,
  startOfUtcDay,
  sumBy,
  toUtcDateKey,
} from "../src/lib/admin/series";
import { buildAdminHref } from "../src/lib/admin/url";

describe("admin format helpers", () => {
  it("reads page params safely with a hard cap", () => {
    expect(parsePageParam(undefined)).toBe(1);
    expect(parsePageParam("")).toBe(1);
    expect(parsePageParam("abc")).toBe(1);
    expect(parsePageParam("0")).toBe(1);
    expect(parsePageParam("-3")).toBe(1);
    expect(parsePageParam("12")).toBe(12);
    expect(parsePageParam(["7", "9"])).toBe(7);
    expect(parsePageParam("999999999")).toBe(50_000);
    expect(parsePageParam("1e3")).toBe(1);
  });

  it("reads trimmed, bounded strings and enum values", () => {
    expect(readStringParam(undefined)).toBe("");
    expect(readStringParam(["  hello  ", "world"])).toBe("hello");
    expect(readStringParam("abcdef", 3)).toBe("abc");
    expect(readEnumParam("error", ["all", "error", "warn"] as const, "all")).toBe(
      "error",
    );
    expect(readEnumParam("nope", ["all", "error", "warn"] as const, "all")).toBe(
      "all",
    );
    expect(readEnumParam(undefined, ["all", "error"] as const, "all")).toBe(
      "all",
    );
  });

  it("clamps pages to the available range", () => {
    expect(clampPage(5, 0, 20)).toBe(1);
    expect(clampPage(5, 45, 20)).toBe(3);
    expect(clampPage(0, 45, 20)).toBe(1);
    expect(clampPage(99, 45, 20)).toBe(3);
    expect(clampPage(2, 20, 20)).toBe(1);
  });

  it("escapes LIKE wildcards", () => {
    expect(escapeLikePattern("50% off_now\\path")).toBe(
      "50\\% off\\_now\\\\path",
    );
    expect(escapeLikePattern("plain")).toBe("plain");
  });

  it("builds hrefs while skipping empty values", () => {
    expect(buildAdminHref("/admin/logs", {})).toBe("/admin/logs");
    expect(
      buildAdminHref("/admin/logs", {
        q: "meal logged",
        level: "",
        page: undefined,
        scope: null,
        range: "7d",
      }),
    ).toBe("/admin/logs?q=meal+logged&range=7d");
  });

  it("formats UTC timestamps deterministically", () => {
    const date = new Date("2026-12-28T15:14:09.000Z");
    expect(formatUtcDateTime(date)).toBe("Dec 28, 2026, 15:14 UTC");
    expect(formatUtcCompact(date)).toBe("Dec 28, 15:14 UTC");
    expect(formatUtcDate(date)).toBe("Dec 28, 2026 UTC");
    expect(formatUtcDateTime(null)).toBe("—");
    expect(formatUtcCompact("not-a-date")).toBe("—");
  });

  it("derives initials and safe ratios", () => {
    expect(initialsFor("Ada Lovelace", "ada@example.com")).toBe("AL");
    expect(initialsFor(null, "ada@example.com")).toBe("AD");
    expect(initialsFor("", "")).toBe("?");
    expect(initialsFor("  ", "x")).toBe("X");
    expect(average(10, 4)).toBe("2.5");
    expect(average(10, 0)).toBe("—");
    expect(formatPercent(1, 4)).toBe("25%");
    expect(formatPercent(0, 0)).toBe("—");
  });
});

describe("admin day series helpers", () => {
  const now = new Date("2026-12-28T18:45:12.000Z");

  it("builds ascending UTC day keys ending today", () => {
    const keys = buildUtcDayKeys(3, now);
    expect(keys).toEqual(["2026-12-26", "2026-12-27", "2026-12-28"]);
    expect(buildUtcDayKeys(1, now)).toEqual(["2026-12-28"]);
    expect(buildUtcDayKeys(0, now)).toEqual(["2026-12-28"]);
    expect(toUtcDateKey(startOfUtcDay(now))).toBe("2026-12-28");
    expect(toUtcDateKey(addUtcDays(startOfUtcDay(now), -1))).toBe(
      "2026-12-27",
    );
  });

  it("fills missing days and coerces bigint/invalid values", () => {
    const keys = ["2026-12-26", "2026-12-27", "2026-12-28"];
    expect(
      fillDaySeries(keys, [
        { day: "2026-12-26", count: BigInt(4) },
        { day: "2026-12-28", count: 9 },
        { day: "2026-12-20", count: 99 },
        { day: "bad", count: 3 },
      ]),
    ).toEqual([
      { day: "2026-12-26", count: 4 },
      { day: "2026-12-27", count: 0 },
      { day: "2026-12-28", count: 9 },
    ]);

    expect(
      fillMealSeries(keys, [
        { day: "2026-12-27", eaten: 5, planned: "2" as unknown as number },
        { day: "2026-12-28", eaten: NaN, planned: 1 },
      ]),
    ).toEqual([
      { day: "2026-12-26", eaten: 0, planned: 0 },
      { day: "2026-12-27", eaten: 5, planned: 2 },
      { day: "2026-12-28", eaten: 0, planned: 1 },
    ]);
  });

  it("sums and peaks", () => {
    const rows = [{ n: 2 }, { n: 7 }, { n: 3 }];
    expect(sumBy(rows, (row) => row.n)).toBe(12);
    expect(peakBy(rows, (row) => row.n)).toBe(7);
    expect(sumBy([], (row: { n: number }) => row.n)).toBe(0);
  });
});
