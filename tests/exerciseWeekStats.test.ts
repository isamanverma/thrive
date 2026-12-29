import { computeExerciseWeekStats } from "../src/components/dashboard/exercise-plans/exerciseWeekStats";
import type { ExercisePlanView } from "../src/lib/exercisePlans";

const item = (
  overrides: Partial<ExercisePlanView["items"][number]> = {},
): ExercisePlanView["items"][number] => ({
  id: "item-1",
  planId: "plan-1",
  dayOfWeek: 0,
  order: 0,
  name: "Barbell Bench Press",
  category: "strength",
  muscleGroup: "Chest",
  sets: 4,
  reps: 8,
  durationMinutes: 10,
  calories: 90,
  notes: null,
  exerciseId: "0025",
  exercise: null,
  completed: false,
  completedAt: null,
  completedDates: [],
  ...overrides,
});

const plan = (items: ExercisePlanView["items"]): ExercisePlanView => ({
  id: "plan-1",
  name: "Upper Body",
  focus: "Strength",
  difficulty: "Intermediate",
  durationMinutes: 40,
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
});

const weekKeys = [
  "2026-12-28",
  "2026-12-29",
  "2026-12-30",
  "2026-12-31",
  "2027-01-01",
  "2027-01-02",
  "2027-01-03",
];

describe("computeExerciseWeekStats", () => {
  it("sums weekly completion, sessions, minutes, and rest days per date", () => {
    const stats = computeExerciseWeekStats(
      plan([
        item({
          id: "mon-1",
          dayOfWeek: 0,
          completedDates: ["2026-12-28"],
        }),
        item({
          id: "mon-2",
          dayOfWeek: 0,
          order: 1,
          completedDates: [],
          durationMinutes: 5,
          calories: 40,
        }),
        item({
          id: "wed-1",
          dayOfWeek: 2,
          completedDates: ["2026-12-30"],
          durationMinutes: 15,
          calories: 70,
        }),
      ]),
      weekKeys,
    );

    expect(stats.totalExercises).toBe(3);
    expect(stats.doneExercises).toBe(2);
    expect(stats.progress).toBe(67);
    expect(stats.sessionsPlanned).toBe(2);
    expect(stats.sessionsDone).toBe(1);
    expect(stats.plannedMinutes).toBe(30);
    expect(stats.restDays).toBe(5);
    expect(stats.days[0]).toMatchObject({ count: 2, done: 1 });
    expect(stats.days[2]).toMatchObject({ count: 1, done: 1 });
    expect(stats.days[1]).toMatchObject({ count: 0, done: 0 });
  });

  it("returns zero progress for a plan without items or completions", () => {
    const empty = computeExerciseWeekStats(plan([]), weekKeys);
    expect(empty.totalExercises).toBe(0);
    expect(empty.progress).toBe(0);
    expect(empty.sessionsPlanned).toBe(0);
    expect(empty.restDays).toBe(7);
    expect(empty.days).toHaveLength(7);
  });
});
