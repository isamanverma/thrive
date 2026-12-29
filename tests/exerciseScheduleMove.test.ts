import { computeExerciseScheduleMove } from "../src/components/dashboard/exercise-plans/exerciseScheduleMove";
import {
  parseExercisePlanItemPatch,
  parseExerciseSchedulePatch,
  ValidationError,
  type ExercisePlanView,
} from "../src/lib/exercisePlans";

function item(
  id: string,
  dayOfWeek: number,
  order: number,
): ExercisePlanView["items"][number] {
  return {
    id,
    planId: "plan-1",
    dayOfWeek,
    order,
    name: `Exercise ${id}`,
    category: "strength",
    muscleGroup: null,
    sets: 3,
    reps: 10,
    durationMinutes: 5,
    calories: null,
    notes: null,
    exerciseId: null,
    exercise: null,
    completed: false,
    completedAt: null,
    completedDates: [],
  };
}

function plan(items: ExercisePlanView["items"]): ExercisePlanView {
  return {
    id: "plan-1",
    name: "Plan",
    focus: "Strength",
    difficulty: "Beginner",
    durationMinutes: 30,
    frequencyPerWeek: 3,
    description: null,
    isActive: true,
    completed: false,
    progress: 0,
    itemCount: items.length,
    completedItemCount: 0,
    items,
    createdAt: "2026-12-20T08:00:00.000Z",
    updatedAt: "2026-12-20T08:00:00.000Z",
    completedAt: null,
  };
}

describe("computeExerciseScheduleMove", () => {
  it("moves an item to another day and renumbers the target day", () => {
    const result = computeExerciseScheduleMove(
      [plan([item("a", 0, 0), item("b", 0, 1), item("c", 2, 0)])],
      "b",
      2,
      0,
    );
    expect(result).not.toBeNull();
    const updated = result!.plans[0].items;
    expect(updated.find((i) => i.id === "a")).toMatchObject({
      dayOfWeek: 0,
      order: 0,
    });
    expect(updated.find((i) => i.id === "b")).toMatchObject({
      dayOfWeek: 2,
      order: 0,
    });
    expect(updated.find((i) => i.id === "c")).toMatchObject({
      dayOfWeek: 2,
      order: 1,
    });
    expect(result!.updates).toEqual(
      expect.arrayContaining([
        { planId: "plan-1", itemId: "b", dayOfWeek: 2, order: 0 },
        { planId: "plan-1", itemId: "c", dayOfWeek: 2, order: 1 },
      ]),
    );
  });

  it("reorders within the same day", () => {
    const result = computeExerciseScheduleMove(
      [plan([item("a", 0, 0), item("b", 0, 1), item("c", 0, 2)])],
      "a",
      0,
      2,
    );
    const updated = result!.plans[0].items;
    expect(updated.find((i) => i.id === "b")).toMatchObject({ order: 0 });
    expect(updated.find((i) => i.id === "c")).toMatchObject({ order: 1 });
    expect(updated.find((i) => i.id === "a")).toMatchObject({ order: 2 });
  });

  it("returns unchanged plans for a no-op move", () => {
    const original = [plan([item("a", 0, 0), item("b", 0, 1)])];
    const result = computeExerciseScheduleMove(original, "a", 0, 0);
    expect(result?.updates).toEqual([]);
    expect(result?.plans).toBe(original);
  });

  it("returns null for an unknown item", () => {
    expect(
      computeExerciseScheduleMove([plan([item("a", 0, 0)])], "missing", 1, 0),
    ).toBeNull();
  });
});

describe("schedule validation", () => {
  it("parses schedule updates and item day/order patches", () => {
    const updates = parseExerciseSchedulePatch({
      items: [
        { planId: "plan-1", itemId: "item-1", dayOfWeek: 2, order: 0 },
        { planId: "plan-1", itemId: "item-2", dayOfWeek: 2, order: 1 },
      ],
    });
    expect(updates).toHaveLength(2);
    expect(parseExercisePlanItemPatch({ dayOfWeek: 4, order: 3 })).toEqual({
      dayOfWeek: 4,
      order: 3,
    });
  });

  it("rejects invalid schedule updates", () => {
    expect(() => parseExerciseSchedulePatch({ items: [] })).toThrow(
      ValidationError,
    );
    expect(() =>
      parseExerciseSchedulePatch({
        items: [{ planId: "plan-1", itemId: "item-1", dayOfWeek: 7, order: 0 }],
      }),
    ).toThrow(ValidationError);
    expect(() =>
      parseExerciseSchedulePatch({
        items: [
          { planId: "plan-1", itemId: "item-1", dayOfWeek: 0, order: 0 },
          { planId: "plan-1", itemId: "item-1", dayOfWeek: 1, order: 0 },
        ],
      }),
    ).toThrow(ValidationError);
  });
});
