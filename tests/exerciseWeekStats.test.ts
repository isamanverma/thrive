import { computeExerciseWeekStats } from "../src/components/dashboard/exercise-plans/exerciseWeekStats";
import type { ExercisePlanView } from "../src/lib/exercisePlans";
import type { ExerciseActivityView } from "../src/lib/exerciseActivities";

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

const activity = (
  overrides: Partial<ExerciseActivityView> = {},
): ExerciseActivityView => ({
  id: "activity-1",
  date: "2026-12-28",
  title: "Morning run",
  durationMinutes: 30,
  intensity: "moderate",
  replacesPlan: false,
  visualDataUrl: null,
  createdAt: "2026-12-28T07:00:00.000Z",
  updatedAt: "2026-12-28T07:00:00.000Z",
  ...overrides,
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

  it("maps a 3-day slice to its actual weekday indexes", () => {
    const stats = computeExerciseWeekStats(
      plan([
        item({
          id: "wed-1",
          dayOfWeek: 2,
          completedDates: ["2026-12-30"],
        }),
        item({
          id: "fri-1",
          dayOfWeek: 4,
          completedDates: [],
        }),
      ]),
      weekKeys.slice(2, 5),
    );
    expect(stats.days.map((day) => day.dayOfWeek)).toEqual([2, 3, 4]);
    expect(stats.days[0]).toMatchObject({
      dateKey: "2026-12-30",
      count: 1,
      done: 1,
    });
    expect(stats.days[2]).toMatchObject({
      dateKey: "2027-01-01",
      count: 1,
      done: 0,
    });
    expect(stats.totalExercises).toBe(2);
    expect(stats.doneExercises).toBe(1);
  });

  it("skips incomplete plan items when a replacement activity is logged", () => {
    const replacement = activity({
      id: "replace-1",
      date: "2026-12-28",
      durationMinutes: 45,
      replacesPlan: true,
    });
    const stats = computeExerciseWeekStats(
      plan([
        item({
          id: "mon-1",
          dayOfWeek: 0,
          durationMinutes: 20,
          completedDates: ["2026-12-28"],
        }),
        item({
          id: "mon-2",
          dayOfWeek: 0,
          order: 1,
          durationMinutes: 10,
          completedDates: [],
        }),
      ]),
      weekKeys,
      [replacement],
    );

    expect(stats).toMatchObject({
      totalExercises: 2,
      doneExercises: 2,
      progress: 100,
      sessionsPlanned: 1,
      sessionsDone: 1,
      restDays: 6,
      plannedMinutes: 65,
      skippedExercises: 1,
      activitiesLogged: 1,
      activityMinutes: 45,
    });
    expect(stats.days[0]).toMatchObject({
      dateKey: "2026-12-28",
      count: 2,
      done: 1,
      required: 2,
      completed: 2,
      skipped: 1,
      loggedMinutes: 45,
    });
    expect(stats.days[0].activities.map((entry) => entry.id)).toEqual([
      "replace-1",
    ]);
    expect(stats.days[1]).toMatchObject({
      required: 0,
      completed: 0,
      skipped: 0,
      loggedMinutes: 0,
    });
  });

  it("counts an extra activity in activity minutes without changing plan completion", () => {
    const stats = computeExerciseWeekStats(
      plan([
        item({
          id: "mon-1",
          dayOfWeek: 0,
          durationMinutes: 20,
          completedDates: ["2026-12-28"],
        }),
        item({
          id: "mon-2",
          dayOfWeek: 0,
          order: 1,
          durationMinutes: 10,
          completedDates: [],
        }),
      ]),
      weekKeys,
      [
        activity({
          id: "extra-1",
          date: "2026-12-28",
          durationMinutes: 30,
          replacesPlan: false,
        }),
      ],
    );

    expect(stats).toMatchObject({
      totalExercises: 2,
      doneExercises: 1,
      progress: 50,
      sessionsPlanned: 1,
      sessionsDone: 0,
      restDays: 6,
      plannedMinutes: 60,
      skippedExercises: 0,
      activitiesLogged: 1,
      activityMinutes: 30,
    });
    expect(stats.days[0]).toMatchObject({
      count: 2,
      done: 1,
      required: 2,
      completed: 1,
      skipped: 0,
      loggedMinutes: 30,
    });
    expect(stats.days[0].activities).toHaveLength(1);
  });
});
