import type { MealEntryView } from "../src/components/dashboard/meal-plans/types";
import {
  buildCardPasteDrafts,
  buildCopyDayDrafts,
  buildCopyDayDraftsToDates,
  collectBoardEntries,
  collectPlannedEntries,
  locateEntry,
  nextEntryTimestamp,
  planSlotDuplicate,
  planSlotEat,
  planSlotMove,
  removeEntryIds,
  upsertEntries,
} from "../src/components/dashboard/meal-plans/mealPlanMutations";
import { resolveDropTargetFromPoint } from "../src/components/dashboard/meal-plans/dropTarget";
import {
  combineLocalDateTime,
  toLocalSlotTimestamp,
} from "../src/lib/mealDate";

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

  it("moves a whole card to another day/slot while keeping a custom time", () => {
    const breakfast = entry("a1", {
      timestamp: combineLocalDateTime("2026-12-21", "09:15"),
    });
    const existingDinner = entry("d1", {
      date: "2026-12-23",
      slot: "dinner",
      timestamp: combineLocalDateTime("2026-12-23", "08:00"),
    });
    const weekly = {
      0: { breakfast: [breakfast] },
      2: { dinner: [existingDinner] },
    };

    const plan = planSlotMove(
      weekly,
      0,
      "breakfast",
      2,
      "dinner",
      "2026-12-23",
    );
    expect(plan).not.toBeNull();

    const movedTimestamp = combineLocalDateTime("2026-12-23", "09:15");
    expect(plan!.weeklyMeals[0].breakfast).toEqual([]);
    expect(plan!.weeklyMeals[2].dinner?.map((item) => item.id)).toEqual([
      "d1",
      "a1",
    ]);
    expect(plan!.weeklyMeals[2].dinner?.[1]).toMatchObject({
      date: "2026-12-23",
      slot: "dinner",
      timestamp: movedTimestamp,
      macros: breakfast.macros,
    });
    expect(plan!.updates).toEqual([{ id: "a1", timestamp: movedTimestamp }]);
    // Original grouped state is not mutated.
    expect(weekly[0].breakfast).toHaveLength(1);
    expect(weekly[2].dinner).toHaveLength(1);
  });

  it("re-anchors an untouched planned card to the target slot time", () => {
    const breakfast = entry("p1", {
      completed: false,
      timestamp: toLocalSlotTimestamp("2026-12-21", "breakfast"),
    });
    const weekly = { 0: { breakfast: [breakfast] } };

    const plan = planSlotMove(
      weekly,
      0,
      "breakfast",
      1,
      "dinner",
      "2026-12-22",
    );
    const expected = toLocalSlotTimestamp("2026-12-22", "dinner");
    expect(plan!.updates).toEqual([{ id: "p1", timestamp: expected }]);
    expect(plan!.weeklyMeals[1].dinner?.[0].timestamp).toBe(expected);
  });

  it("moves all entries of a multi-entry card and keeps the target card grouped", () => {
    const weekly = {
      0: {
        breakfast: [
          entry("a1", { timestamp: combineLocalDateTime("2026-12-21", "09:00") }),
          entry("a2", {
            timestamp: combineLocalDateTime("2026-12-21", "10:15"),
          }),
        ],
        lunch: [
          entry("l1", {
            slot: "lunch",
            timestamp: combineLocalDateTime("2026-12-21", "08:00"),
          }),
        ],
      },
    };

    const plan = planSlotMove(
      weekly,
      0,
      "breakfast",
      0,
      "lunch",
      "2026-12-21",
    );

    expect(plan!.weeklyMeals[0].breakfast).toEqual([]);
    expect(plan!.weeklyMeals[0].lunch?.map((item) => item.id)).toEqual([
      "l1",
      "a1",
      "a2",
    ]);
    expect(plan!.updates).toEqual([
      { id: "a1", timestamp: combineLocalDateTime("2026-12-21", "09:00") },
      { id: "a2", timestamp: combineLocalDateTime("2026-12-21", "10:15") },
    ]);
  });

  it("moves one entry out of a stacked card when entry ids are provided", () => {
    const a1 = entry("a1", {
      timestamp: combineLocalDateTime("2026-12-21", "09:00"),
    });
    const a2 = entry("a2", {
      timestamp: combineLocalDateTime("2026-12-21", "09:05"),
    });
    const weekly = { 0: { breakfast: [a1, a2] } };

    const plan = planSlotMove(
      weekly,
      0,
      "breakfast",
      1,
      "lunch",
      "2026-12-22",
      { entryIds: ["a1"] },
    );
    const movedTime = combineLocalDateTime("2026-12-22", "09:00");
    expect(plan).not.toBeNull();
    expect(plan!.weeklyMeals[0].breakfast?.map((item) => item.id)).toEqual([
      "a2",
    ]);
    expect(plan!.weeklyMeals[1].lunch?.map((item) => item.id)).toEqual(["a1"]);
    expect(plan!.updates).toEqual([{ id: "a1", timestamp: movedTime }]);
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

describe("planned/eaten board mutations", () => {
  const today = "2026-12-27";
  const now = new Date("2026-12-27T15:45:00.000Z");

  it("duplicates a card as planned (completed false, no reviewed receipt)", () => {
    const source = entry("a1", {
      reviewedAt: "2026-12-27T08:00:00.000Z",
      completed: true,
    });
    const weekly = { 0: { breakfast: [source] } };
    const next = planSlotDuplicate(weekly, 0, "breakfast", 123, "copy-planned", {
      asPlanned: true,
    });
    const copied = next[0].breakfast?.find((item) => item.id === "copy-planned-0");
    expect(copied).toMatchObject({
      id: "copy-planned-0",
      completed: false,
      reviewedAt: null,
      sourceEntryId: "a1",
      date: source.date,
      slot: "breakfast",
    });
    expect(copied?.timestamp).toBe(
      toLocalSlotTimestamp(source.date, "breakfast"),
    );
  });

  it("marks a same-cell card eaten on today with the drop time", () => {
    const planned = entry("p1", {
      date: today,
      slot: "lunch",
      completed: false,
      timestamp: toLocalSlotTimestamp(today, "lunch"),
    });
    const weekly = { 0: { lunch: [planned] } };
    const plan = planSlotEat(weekly, 0, "lunch", 0, "lunch", today, today, now);
    expect(plan).not.toBeNull();
    expect(plan!.updates).toEqual([
      {
        id: "p1",
        date: today,
        slot: "lunch",
        timestamp: now.toISOString(),
        completed: true,
      },
    ]);
    expect(plan!.weeklyMeals[0].lunch?.[0]).toMatchObject({
      completed: true,
      timestamp: now.toISOString(),
    });
  });

  it("keeps a custom time when marking a planned card eaten", () => {
    const customTime = combineLocalDateTime(today, "13:15");
    const planned = entry("p1", {
      date: today,
      slot: "lunch",
      completed: false,
      timestamp: customTime,
    });
    const weekly = { 0: { lunch: [planned] } };
    const plan = planSlotEat(weekly, 0, "lunch", 0, "lunch", today, today, now);
    expect(plan!.updates[0].timestamp).toBe(customTime);
    expect(plan!.weeklyMeals[0].lunch?.[0].timestamp).toBe(customTime);
  });

  it("keeps the existing anchor for a same-cell drop on a future day", () => {
    const future = "2026-12-30";
    const anchor = toLocalSlotTimestamp(future, "dinner");
    const planned = entry("p2", {
      date: future,
      slot: "dinner",
      completed: false,
      timestamp: anchor,
    });
    const weekly = { 2: { dinner: [planned] } };
    const plan = planSlotEat(weekly, 2, "dinner", 2, "dinner", future, today, now);
    expect(plan!.updates[0].timestamp).toBe(anchor);
    expect(plan!.weeklyMeals[2].dinner?.[0].completed).toBe(true);
  });

  it("moves a planned card to another cell, marks it eaten, and anchors it", () => {
    const targetDate = "2026-12-29";
    const planned = entry("p3", {
      date: "2026-12-28",
      slot: "breakfast",
      completed: false,
      timestamp: toLocalSlotTimestamp("2026-12-28", "breakfast"),
    });
    const existing = entry("e1", {
      date: targetDate,
      slot: "snack",
      completed: true,
      timestamp: "2026-12-29T00:00:00.000Z",
    });
    const weekly = {
      0: { breakfast: [planned] },
      1: { snack: [existing] },
    };
    const plan = planSlotEat(weekly, 0, "breakfast", 1, "snack", targetDate, today, now);
    expect(plan).not.toBeNull();
    expect(plan!.weeklyMeals[0].breakfast).toEqual([]);
    expect(plan!.weeklyMeals[1].snack?.map((item) => item.id)).toEqual([
      "e1",
      "p3",
    ]);
    expect(plan!.weeklyMeals[1].snack?.[1]).toMatchObject({
      date: targetDate,
      slot: "snack",
      completed: true,
      timestamp: toLocalSlotTimestamp(targetDate, "snack"),
    });
    expect(plan!.updates[0]).toMatchObject({
      id: "p3",
      date: targetDate,
      slot: "snack",
      completed: true,
    });
  });

  it("marks only planned entries in a mixed same-cell card", () => {
    const eaten = entry("e1", {
      date: today,
      slot: "lunch",
      completed: true,
      timestamp: "2026-12-27T12:30:00.000Z",
    });
    const planned = entry("p1", {
      date: today,
      slot: "lunch",
      completed: false,
      timestamp: toLocalSlotTimestamp(today, "lunch"),
    });
    const weekly = { 0: { lunch: [eaten, planned] } };
    const plan = planSlotEat(weekly, 0, "lunch", 0, "lunch", today, today, now);
    expect(plan).not.toBeNull();
    expect(plan!.updates.map((item) => item.id)).toEqual(["p1"]);
    const entries = plan!.weeklyMeals[0].lunch ?? [];
    expect(entries.find((item) => item.id === "e1")?.timestamp).toBe(
      "2026-12-27T12:30:00.000Z",
    );
    expect(entries.find((item) => item.id === "p1")?.timestamp).toBe(
      now.toISOString(),
    );
  });

  it("returns null when trying to eat an empty card", () => {
    expect(
      planSlotEat({ 0: {} }, 0, "breakfast", 0, "breakfast", today, today, now),
    ).toBeNull();
  });

  it("collects only planned entries for clear plans (never eaten)", () => {
    const weekly = {
      0: {
        breakfast: [
          entry("p1", { completed: false }),
          entry("e1", { completed: true }),
        ],
      },
      1: { dinner: [entry("p2", { completed: false, slot: "dinner" })] },
    };
    expect(collectPlannedEntries(weekly).map((item) => item.id)).toEqual([
      "p1",
      "p2",
    ]);
    expect(collectBoardEntries(weekly)).toHaveLength(3);
  });

  it("builds copy-day drafts as planned and skips duplicates", () => {
    const source = [
      entry("a1", {
        date: "2026-12-21",
        slot: "lunch",
        title: "Dal bowl",
        chatNote: "dal and rice",
      }),
      entry("a2", {
        date: "2026-12-21",
        slot: "dinner",
        title: "Paneer curry",
      }),
    ];
    const existing = [
      entry("target-existing", {
        date: "2026-12-22",
        slot: "lunch",
        title: "dal bowl",
      }),
    ];
    const target = "2026-12-22";
    const drafts = buildCopyDayDrafts(source, target, existing);
    expect(drafts.map((draft) => draft.slot)).toEqual(["dinner"]);
    expect(drafts[0]).toMatchObject({
      date: target,
      slot: "dinner",
      title: "Paneer curry",
      completed: false,
      sourceEntryId: "a2",
      visualMode: "none",
    });
    expect(drafts[0].timestamp).toBe(toLocalSlotTimestamp(target, "dinner"));
    // Running again with the new draft present adds nothing (idempotent).
    const again = buildCopyDayDrafts(source, target, [
      ...existing,
      { ...entry("new", { date: target, slot: "dinner", title: "Paneer curry" }) },
    ]);
    expect(again).toEqual([]);
  });

  it("copies a day to multiple target dates and dedupes each day separately", () => {
    const source = [
      entry("a1", {
        date: "2026-12-21",
        slot: "breakfast",
        title: "Oats",
      }),
      entry("a2", {
        date: "2026-12-21",
        slot: "dinner",
        title: "Paneer curry",
      }),
    ];
    const existing = [
      entry("existing", {
        date: "2026-12-23",
        slot: "breakfast",
        title: "oats",
      }),
    ];
    const drafts = buildCopyDayDraftsToDates(
      source,
      ["2026-12-22", "2026-12-23", "2026-12-22"],
      existing,
    );
    expect(drafts.map((draft) => `${draft.date}|${draft.title}`)).toEqual([
      "2026-12-22|Oats",
      "2026-12-22|Paneer curry",
      "2026-12-23|Paneer curry",
    ]);
    expect(
      drafts.every((draft) => draft.completed === false),
    ).toBe(true);
  });

  it("builds card paste drafts into a target day/slot as planned and skips duplicates", () => {
    const source = [
      entry("a1", {
        date: "2026-12-21",
        slot: "breakfast",
        title: "Oats",
        completed: true,
      }),
      entry("a2", {
        date: "2026-12-21",
        slot: "breakfast",
        title: "Dal toast",
        completed: true,
      }),
    ];
    const existing = [
      entry("existing", {
        date: "2026-12-29",
        slot: "lunch",
        title: "oats",
      }),
    ];
    const drafts = buildCardPasteDrafts(
      source,
      "2026-12-29",
      "lunch",
      existing,
    );
    expect(drafts).toHaveLength(1);
    expect(drafts[0]).toMatchObject({
      date: "2026-12-29",
      slot: "lunch",
      title: "Dal toast",
      completed: false,
      sourceEntryId: "a2",
      visualMode: "none",
    });
    expect(drafts[0].timestamp).toBe(
      toLocalSlotTimestamp("2026-12-29", "lunch"),
    );
    // Pasting again with the target entry present is idempotent.
    const again = buildCardPasteDrafts(source, "2026-12-29", "lunch", [
      ...existing,
      entry("pasted", {
        date: "2026-12-29",
        slot: "lunch",
        title: "Dal toast",
      }),
    ]);
    expect(again).toEqual([]);
  });

  it("removes entry ids across days/slots without mutating the input", () => {
    const weekly = {
      0: { breakfast: [entry("a1"), entry("a2")] },
      1: { lunch: [entry("b1", { date: "2026-12-22", slot: "lunch" })] },
    };
    const removed = removeEntryIds(weekly, ["a1", "b1"]);
    expect(removed[0].breakfast?.map((item) => item.id)).toEqual(["a2"]);
    expect(removed[1].lunch).toEqual([]);
    expect(weekly[0].breakfast).toHaveLength(2);
    expect(removeEntryIds(weekly, [])).toBe(weekly);
  });

  it("reconciles server entries in place, re-slotting moved rows", () => {
    const weekly = {
      0: { breakfast: [entry("a1"), entry("temp-0")] },
      1: { lunch: [entry("b1", { date: "2026-12-22", slot: "lunch" })] },
    };
    const dayKeys = ["2026-12-21", "2026-12-22"];
    const moved = entry("a1", {
      date: "2026-12-22",
      slot: "lunch",
      timestamp: "2026-12-22T13:00:00.000Z",
    });
    const fresh = entry("c1", {
      date: "2026-12-22",
      slot: "lunch",
      timestamp: "2026-12-22T12:00:00.000Z",
    });

    const next = upsertEntries(
      removeEntryIds(weekly, ["temp-0"]),
      dayKeys,
      [moved, fresh],
    );
    expect(next[0].breakfast).toEqual([]);
    // Existing unrelated row stays; moved/fresh rows are inserted in order.
    expect(next[1].lunch?.map((item) => item.id)).toEqual(["b1", "c1", "a1"]);
  });

  it("drops reconciled entries outside the visible range", () => {
    const weekly = {
      0: { breakfast: [entry("a1")] },
    };
    const moved = entry("a1", { date: "2026-12-30" });
    const next = upsertEntries(weekly, ["2026-12-21"], [moved]);
    expect(next[0].breakfast).toEqual([]);
  });
});

describe("drop target resolution", () => {
  it("prefers the eat strip over the card area", () => {
    expect(
      resolveDropTargetFromPoint({
        eatStripDayIndex: "2",
        eatStripSlot: "lunch",
        cardDayIndex: "0",
        cardSlot: "lunch",
      }),
    ).toEqual({ dayIndex: 2, slot: "lunch", action: "eat" });
  });

  it("resolves card areas as moves", () => {
    expect(
      resolveDropTargetFromPoint({ cardDayIndex: 1, cardSlot: "dinner" }),
    ).toEqual({ dayIndex: 1, slot: "dinner", action: "move" });
  });

  it("rejects invalid day indexes or slots", () => {
    expect(
      resolveDropTargetFromPoint({ cardDayIndex: "-1", cardSlot: "lunch" }),
    ).toBeNull();
    expect(
      resolveDropTargetFromPoint({ cardDayIndex: "x", cardSlot: "lunch" }),
    ).toBeNull();
    expect(
      resolveDropTargetFromPoint({ cardDayIndex: "0", cardSlot: "brunch" }),
    ).toBeNull();
    expect(resolveDropTargetFromPoint({})).toBeNull();
  });
});
