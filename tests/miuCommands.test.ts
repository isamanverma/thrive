import {
  buildMiuCommands,
  buildWeekStartCommands,
  resolveMiuQuery,
  resolveRecentRows,
} from "../src/lib/miu/commands";
import {
  filterAndRankCommands,
  scoreCommandMatch,
  STRONG_COMMAND_SCORE,
} from "../src/lib/miu/fuzzy";
import { toLocalSlotTimestamp } from "../src/lib/mealDate";
import type { MealEntryView } from "../src/lib/mealEntry";
import {
  buildMealCreatePayload,
  draftFromEntry,
} from "../src/lib/miu/mealDraft";
import { filterPastMeals } from "../src/lib/miu/mealSearch";
import type { MiuPreferences } from "../src/lib/miu/types";

const TODAY = "2026-12-31";

const prefs: MiuPreferences = {
  theme: "system",
  textSize: "default",
  highContrast: false,
  reduceMotion: false,
  underlineLinks: false,
  strongFocus: false,
  emailRecap: true,
  emailReminders: true,
  weekStartDay: 1,
};

function entry(overrides: Partial<MealEntryView> = {}): MealEntryView {
  return {
    id: "meal-1",
    date: TODAY,
    timestamp: "2026-12-31T08:00:00.000Z",
    slot: "breakfast",
    title: "Masala Dosa",
    ingredients: [{ name: "dosa", amount: 1, unit: "piece", calories: 515 }],
    macros: { calories: 515, protein: 9, carbs: 58, fat: 27 },
    assumptions: [],
    visualUrl: null,
    visualMode: "none",
    chatNote: null,
    transcript: null,
    completed: true,
    sourceEntryId: null,
    reviewedAt: "2026-12-31T08:00:00.000Z",
    ...overrides,
  };
}

describe("fuzzy command scoring", () => {
  const commands = buildMiuCommands(prefs);

  const find = (id: string) => commands.find((command) => command.id === id)!;

  it("scores exact and prefix keyword matches as strong", () => {
    expect(scoreCommandMatch("dark", find("theme-dark"))).toBeGreaterThanOrEqual(
      STRONG_COMMAND_SCORE,
    );
    expect(
      scoreCommandMatch("meal plans", find("nav-meal-plans")),
    ).toBeGreaterThanOrEqual(STRONG_COMMAND_SCORE);
    expect(
      scoreCommandMatch("settings", find("nav-settings")),
    ).toBeGreaterThanOrEqual(STRONG_COMMAND_SCORE);
    expect(
      scoreCommandMatch("meal plan", find("nav-meal-plans")),
    ).toBeGreaterThanOrEqual(STRONG_COMMAND_SCORE);
  });

  it("requires every query token to match a command", () => {
    expect(scoreCommandMatch("log 2 eggs", find("log-meal"))).toBe(0);
    expect(scoreCommandMatch("chicken salad", find("log-meal"))).toBe(0);
    expect(scoreCommandMatch("zzzz", find("log-meal"))).toBe(0);
  });

  it("ranks matching commands and filters non-matches", () => {
    const ranked = filterAndRankCommands(commands, "meal plans");
    expect(ranked[0].command.id).toBe("nav-meal-plans");
    expect(filterAndRankCommands(commands, "qqqq")).toEqual([]);
  });
});

describe("buildMiuCommands", () => {
  it("reflects current preferences in setting commands", () => {
    const commands = buildMiuCommands(prefs);
    const highContrast = commands.find(
      (command) => command.id === "toggle-high-contrast",
    )!;
    expect(highContrast.subtitle).toBe("Currently off");
    expect(highContrast.action).toMatchObject({
      type: "setting",
      key: "highContrast",
      value: true,
    });
    const dark = commands.find((command) => command.id === "theme-dark")!;
    expect(dark.subtitle).toBe("Switch appearance");
    const textLarge = commands.find(
      (command) => command.id === "text-size-large",
    )!;
    expect(textLarge.subtitle).toBe("Reading");
    expect(textLarge.action).toMatchObject({ key: "textSize", value: "large" });
    const weekStart = commands.find(
      (command) => command.id === "week-start",
    )!;
    expect(weekStart.subtitle).toBe("Currently Monday");
  });

  it("adds the admin command only for admins", () => {
    expect(buildMiuCommands(prefs).some((c) => c.id === "nav-admin")).toBe(
      false,
    );
    expect(
      buildMiuCommands(prefs, { isAdmin: true }).some(
        (c) => c.id === "nav-admin",
      ),
    ).toBe(true);
  });

  it("builds week start options with current marker", () => {
    const options = buildWeekStartCommands(prefs);
    expect(options).toHaveLength(7);
    const monday = options.find((option) => option.id === "week-start-1")!;
    expect(monday.subtitle).toBe("Current");
    expect(monday.action).toMatchObject({
      type: "setting",
      key: "weekStartDay",
      value: 1,
    });
  });
});

describe("resolveMiuQuery", () => {
  const commands = buildMiuCommands(prefs);
  const recents = resolveRecentRows(commands, ["nav-meal-plans"]);

  const resolve = (rawQuery: string) =>
    resolveMiuQuery({ rawQuery, commands, recents });

  it("defaults to navigation commands first, then recents, then the rest", () => {
    const rows = resolve("");
    expect(rows[0]).toMatchObject({
      id: "nav-dashboard",
      section: "Navigate",
      group: "navigate",
    });
    const firstNonNav = rows.findIndex((row) => row.group !== "navigate");
    expect(firstNonNav).toBeGreaterThan(0);
    expect(rows.slice(0, firstNonNav).every((row) => row.group === "navigate")).toBe(
      true,
    );
    const firstRecent = rows.findIndex(
      (row) => row.id === "recent-nav-meal-plans",
    );
    const firstLog = rows.findIndex((row) => row.id === "log-meal");
    expect(firstRecent).toBeGreaterThanOrEqual(firstNonNav);
    expect(firstRecent).toBeLessThan(firstLog);
    expect(rows.some((row) => row.group === "suggested")).toBe(false);
    expect(rows.some((row) => row.id.startsWith("smart-"))).toBe(false);
  });

  it("filters commands without auto-selecting logging or chat for free text", () => {
    expect(resolve("meal plans")[0].id).toBe("nav-meal-plans");
    expect(resolve("dark")[0].id).toBe("theme-dark");
    expect(resolve("2 eggs")).toEqual([]);
    expect(resolve("weigh 82.4")).toEqual([]);
    expect(resolve("What did I eat yesterday?")).toEqual([]);
    expect(resolve("log").some((row) => row.id === "log-meal")).toBe(true);
  });

  it("supports the > command prefix and tags filtered results", () => {
    const rows = resolve(">meal");
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((row) => row.section === "Commands")).toBe(true);
    expect(rows.some((row) => row.id === "nav-meal-plans")).toBe(true);
    expect(rows.some((row) => row.id.startsWith("smart-"))).toBe(false);
  });
});

describe("past meal search", () => {
  const entries = [
    entry({ id: "a", date: "2026-12-20", title: "Masala Dosa" }),
    entry({ id: "b", date: "2026-12-30", title: "Paneer bowl" }),
    entry({ id: "c", date: "2026-12-30", title: "Masala Dosa" }),
  ];

  it("sorts newest first and filters by title tokens", () => {
    expect(filterPastMeals(entries, "", 2).map((item) => item.id)).toEqual([
      "b",
      "c",
    ]);
    expect(filterPastMeals(entries, "dosa", 5).map((item) => item.id)).toEqual([
      "c",
      "a",
    ]);
    expect(filterPastMeals(entries, "dosa  ")).toHaveLength(2);
    expect(filterPastMeals(entries, "paneer bowl")[0].id).toBe("b");
    expect(filterPastMeals(entries, "sushi")).toEqual([]);
  });
});

describe("meal draft helpers", () => {
  it("copies a past meal into a re-log draft", () => {
    const source = entry({ id: "source-1", title: "Paneer bowl" });
    const draft = draftFromEntry(source, {
      dateKey: TODAY,
      completed: false,
    });
    expect(draft).toMatchObject({
      date: TODAY,
      slot: "breakfast",
      title: "Paneer bowl",
      completed: false,
      sourceEntryId: "source-1",
    });
    expect(draft.transcript?.[0].content).toContain("Paneer bowl");
  });

  it("uses slot anchors for planned meals and now for eaten today", () => {
    const source = entry({ id: "source-1" });
    const planned = draftFromEntry(source, {
      dateKey: "2027-01-01",
      completed: false,
    });
    const now = new Date("2026-12-31T10:15:00.000Z");
    const plannedPayload = buildMealCreatePayload(planned, {
      todayKey: TODAY,
      now,
    });
    expect(plannedPayload.completed).toBe(false);
    expect(plannedPayload.timestamp).toBe(
      toLocalSlotTimestamp("2027-01-01", planned.slot),
    );
    expect(plannedPayload.reviewedAt).toBe(now.toISOString());

    const eatenToday = draftFromEntry(source, {
      dateKey: TODAY,
      completed: true,
    });
    const eatenPayload = buildMealCreatePayload(eatenToday, {
      todayKey: TODAY,
      now,
    });
    expect(eatenPayload.completed).toBe(true);
    expect(eatenPayload.timestamp).toBe(now.toISOString());

    const eatenYesterday = draftFromEntry(source, {
      dateKey: "2026-12-30",
      completed: true,
    });
    const yesterdayPayload = buildMealCreatePayload(eatenYesterday, {
      todayKey: TODAY,
      now,
    });
    expect(yesterdayPayload.timestamp).toBe(
      toLocalSlotTimestamp("2026-12-30", eatenYesterday.slot),
    );
    expect(
      buildMealCreatePayload(eatenToday, {
        todayKey: TODAY,
        completed: false,
        now,
      }).completed,
    ).toBe(false);
  });
});
