import type { MealEntryView } from "../src/components/dashboard/meal-plans/types";
import {
  locateEntry,
  nextEntryTimestamp,
  planSlotDuplicate,
  planSlotMove,
} from "../src/components/dashboard/meal-plans/mealPlanMutations";

function entry(
  id: string,
  overrides: Partial<MealEntryView> = {},
): MealEntryView {
  return {
    id,
    date: "2026-12-21",
    timestamp: `2026-12-21T08:0${id.slice(-1)}:00.000Z`,
    slot: "breakfast",
    title: `Meal ${id}`,
    ingredients: [{ name: "oats", amount: 50, unit: "g" }],
    macros: { calories: 300, protein: 12, carbs: 45, fat: 8 },
    assumptions: [],
    visualUrl: null,
    visualMode: "none",
    chatNote: null,
    transcript: null,
    completed: true,
    sourceEntryId: null,
    ...overrides,
  };
}

describe("meal plan mutations", () => {
  it("locates entries by id across days and slots", () => {
    const weekly = {
      0: { breakfast: [entry("a1")] },
      2: { dinner: [entry("b1", { date: "2026-12-23", slot: "dinner" })] },
    };

    expect(locateEntry(weekly, "b1")).toMatchObject({
      dayIndex: 2,
      slot: "dinner",
      index: 0,
    });
    expect(locateEntry(weekly, "missing")).toBeNull();
  });

  it("duplicates a whole card in the same slot, keeping one grouped card", () => {
    const source = entry("a1");
    const weekly = { 0: { breakfast: [source] } };
    const now = Date.parse("2026-12-26T10:00:00.000Z");

    const next = planSlotDuplicate(weekly, 0, "breakfast", now, "temp-copy");
    const entries = next[0].breakfast ?? [];

    expect(entries).toHaveLength(2);
    expect(entries[0].id).toBe("a1");
    expect(entries[1]).toMatchObject({
      id: "temp-copy-0",
      title: "Meal a1",
      date: "2026-12-21",
      slot: "breakfast",
      macros: source.macros,
      completed: true,
      sourceEntryId: "a1",
      timestamp: "2026-12-26T10:00:00.000Z",
    });
    // Still one slot/card in the grouped structure.
    expect(Object.keys(next[0])).toEqual(["breakfast"]);
    // Original grouped state is not mutated.
    expect(weekly[0].breakfast).toHaveLength(1);
  });

  it("duplicates every entry in a multi-entry card with append timestamps", () => {
    const weekly = {
      0: {
        lunch: [
          entry("a1", { slot: "lunch", timestamp: "2026-12-21T12:00:00.000Z" }),
          entry("a2", { slot: "lunch", timestamp: "2026-12-21T12:30:00.000Z" }),
        ],
      },
    };
    const now = Date.parse("2026-12-26T10:00:00.000Z");

    const next = planSlotDuplicate(weekly, 0, "lunch", now, "copy");
    const entries = next[0].lunch ?? [];

    expect(entries.map((item) => item.id)).toEqual([
      "a1",
      "a2",
      "copy-0",
      "copy-1",
    ]);
    expect(entries[2].timestamp).toBe("2026-12-26T10:00:00.000Z");
    expect(entries[3].timestamp).toBe("2026-12-26T10:00:00.001Z");
  });

  it("moves a whole card to another day/slot and stacks it on the target", () => {
    const breakfast = entry("a1", { timestamp: "2026-12-21T08:00:00.000Z" });
    const existingDinner = entry("d1", {
      date: "2026-12-23",
      slot: "dinner",
      timestamp: "2026-12-23T19:00:00.000Z",
    });
    const weekly = {
      0: { breakfast: [breakfast] },
      2: { dinner: [existingDinner] },
    };
    const now = Date.parse("2026-12-26T10:00:00.000Z");

    const plan = planSlotMove(
      weekly,
      0,
      "breakfast",
      2,
      "dinner",
      "2026-12-23",
      now,
    );
    expect(plan).not.toBeNull();

    expect(plan!.weeklyMeals[0].breakfast).toEqual([]);
    expect(plan!.weeklyMeals[2].dinner?.map((item) => item.id)).toEqual([
      "d1",
      "a1",
    ]);
    expect(plan!.weeklyMeals[2].dinner?.[1]).toMatchObject({
      date: "2026-12-23",
      slot: "dinner",
      timestamp: "2026-12-26T10:00:00.000Z",
      macros: breakfast.macros,
    });
    expect(plan!.updates).toEqual([
      { id: "a1", timestamp: "2026-12-26T10:00:00.000Z" },
    ]);
    // Original grouped state is not mutated.
    expect(weekly[0].breakfast).toHaveLength(1);
    expect(weekly[2].dinner).toHaveLength(1);
  });

  it("moves all entries of a multi-entry card and keeps the target card grouped", () => {
    const weekly = {
      0: {
        breakfast: [entry("a1"), entry("a2")],
        lunch: [entry("l1", { slot: "lunch" })],
      },
    };
    const now = Date.parse("2026-12-26T10:00:00.000Z");

    const plan = planSlotMove(
      weekly,
      0,
      "breakfast",
      0,
      "lunch",
      "2026-12-21",
      now,
    );

    expect(plan!.weeklyMeals[0].breakfast).toEqual([]);
    expect(plan!.weeklyMeals[0].lunch?.map((item) => item.id)).toEqual([
      "l1",
      "a1",
      "a2",
    ]);
    expect(plan!.updates).toEqual([
      { id: "a1", timestamp: "2026-12-26T10:00:00.000Z" },
      { id: "a2", timestamp: "2026-12-26T10:00:00.001Z" },
    ]);
  });

  it("returns null for an empty source card or a move onto itself", () => {
    const empty = { 0: {} };
    expect(
      planSlotMove(empty, 0, "breakfast", 1, "lunch", "2026-12-22"),
    ).toBeNull();

    const weekly = { 0: { breakfast: [entry("a1")] } };
    expect(
      planSlotMove(weekly, 0, "breakfast", 0, "breakfast", "2026-12-21"),
    ).toBeNull();
  });

  it("generates a timestamp after the latest entry in the target slot", () => {
    const entries = [
      entry("a1", { timestamp: "2026-12-21T08:00:00.000Z" }),
      entry("a2", { timestamp: "2030-01-01T00:00:00.000Z" }),
    ];
    expect(
      nextEntryTimestamp(entries, Date.parse("2026-12-26T00:00:00.000Z")),
    ).toBe("2030-01-01T00:00:00.001Z");
  });
});
