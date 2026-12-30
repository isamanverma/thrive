import type {
  ExercisePlan,
  ExercisePlanItem,
  MealEntry,
  Progress,
} from "../src/generated/prisma";
import {
  buildConsistencySummary,
  buildMilestones,
  buildProgressOverview,
  CONSISTENCY_DAYS,
  parseWeightEntryInput,
  parseWeightPatchInput,
  PROGRESS_NOTES_MAX,
  ProgressValidationError,
  summarizeNutrition,
  summarizeWeight,
  summarizeWorkouts,
  toProgressEntryView,
  WEIGHT_MAX_KG,
  WEIGHT_MIN_KG,
  type ProgressConsistencySummary,
  type ProgressEntryView,
  type ProgressWeightSummary,
} from "../src/lib/progress";
import { computeMealStreak } from "../src/lib/streak";
import { addDays } from "../src/lib/mealDate";
import type { ExerciseActivityView } from "../src/lib/exerciseActivities";

type CompletionFixture = {
  date: string;
  completedAt?: Date | string | null;
};
type ExerciseItemFixture = ExercisePlanItem & {
  completions?: CompletionFixture[];
};

const progressRow = (overrides: Partial<Progress> = {}): Progress => ({
  id: "progress-1",
  userId: "user-1",
  date: new Date("2026-12-24T00:00:00.000Z"),
  weight: 79.4,
  notes: "Weekly check-in",
  createdAt: new Date("2026-12-24T07:30:00.000Z"),
  caloriesConsumed: 2000,
  ...overrides,
});

const entryView = (
  overrides: Partial<ProgressEntryView> = {},
): ProgressEntryView => ({
  id: "entry-1",
  date: "2026-12-24",
  weight: 79.4,
  notes: null,
  caloriesConsumed: null,
  createdAt: "2026-12-24T07:30:00.000Z",
  ...overrides,
});

const exerciseItem = (
  overrides: Partial<ExerciseItemFixture> = {},
): ExerciseItemFixture => ({
  id: "item-1",
  planId: "plan-1",
  dayOfWeek: 0,
  order: 0,
  name: "Squat",
  exerciseId: null,
  category: "strength",
  muscleGroup: null,
  sets: 3,
  reps: 8,
  durationMinutes: 20,
  calories: 150,
  notes: null,
  completed: false,
  completedAt: null,
  completions: [],
  createdAt: new Date("2026-12-20T08:00:00.000Z"),
  updatedAt: new Date("2026-12-20T08:00:00.000Z"),
  ...overrides,
});

const exercisePlan = (
  items: ExerciseItemFixture[],
  overrides: Partial<Omit<ExercisePlan, "items">> = {},
): ExercisePlan & { items: ExerciseItemFixture[] } => ({
  id: "plan-1",
  userId: "user-1",
  name: "Full Body",
  focus: "Strength",
  difficulty: "Intermediate",
  durationMinutes: 45,
  frequencyPerWeek: 3,
  description: null,
  isActive: true,
  completed: false,
  completedAt: null,
  createdAt: new Date("2026-12-20T08:00:00.000Z"),
  updatedAt: new Date("2026-12-20T08:00:00.000Z"),
  items,
  ...overrides,
});

const mealEntry = (
  date: string,
  completed: boolean,
  macros: Record<string, number> = {
    calories: 100,
    protein: 5,
    carbs: 10,
    fat: 2,
  },
): Pick<MealEntry, "date" | "completed" | "macros"> => ({
  date,
  completed,
  macros,
});

const exerciseActivity = (
  overrides: Partial<ExerciseActivityView> = {},
): ExerciseActivityView => ({
  id: "activity-1",
  date: "2026-12-26",
  title: "Morning run",
  durationMinutes: 30,
  intensity: "moderate",
  replacesPlan: false,
  visualDataUrl: null,
  createdAt: "2026-12-26T07:00:00.000Z",
  updatedAt: "2026-12-26T07:00:00.000Z",
  ...overrides,
});

describe("parseWeightEntryInput", () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it("defaults date to today and rounds/trims inputs", () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date("2026-12-26T23:30:00.000Z"));

    expect(
      parseWeightEntryInput({
        weight: 80.567,
        notes: "  morning weigh-in  ",
      }),
    ).toEqual({
      date: "2026-12-26",
      weight: 80.57,
      notes: "morning weigh-in",
    });
  });

  it("defaults empty, null, or undefined dates to today", () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date("2026-12-26T08:00:00.000Z"));

    expect(parseWeightEntryInput({ weight: 70, date: "" })).toEqual({
      date: "2026-12-26",
      weight: 70,
      notes: null,
    });
    expect(parseWeightEntryInput({ weight: 70, date: null })).toEqual({
      date: "2026-12-26",
      weight: 70,
      notes: null,
    });
    expect(parseWeightEntryInput({ weight: 70, date: undefined })).toEqual({
      date: "2026-12-26",
      weight: 70,
      notes: null,
    });
  });

  it("accepts explicit date, weight bounds, and clears blank notes", () => {
    expect(
      parseWeightEntryInput({
        date: "2026-12-20",
        weight: WEIGHT_MIN_KG,
        notes: "   ",
      }),
    ).toEqual({ date: "2026-12-20", weight: WEIGHT_MIN_KG, notes: null });

    expect(
      parseWeightEntryInput({
        date: "2026-12-21",
        weight: WEIGHT_MAX_KG,
        notes: null,
      }),
    ).toEqual({ date: "2026-12-21", weight: WEIGHT_MAX_KG, notes: null });

    expect(
      parseWeightEntryInput({
        date: "2026-12-22",
        weight: 70.999,
        notes: "a".repeat(PROGRESS_NOTES_MAX),
      }),
    ).toEqual({
      date: "2026-12-22",
      weight: 71,
      notes: "a".repeat(PROGRESS_NOTES_MAX),
    });
  });

  it("rejects non-object bodies", () => {
    for (const body of [null, undefined, "70", 70, [], true]) {
      expect(() => parseWeightEntryInput(body)).toThrow(
        ProgressValidationError,
      );
      expect(() => parseWeightEntryInput(body)).toThrow(
        "Request body must be an object",
      );
    }
  });

  it("rejects invalid dates, weights, and notes", () => {
    const badBodies: Array<[Record<string, unknown>, string]> = [
      [{ weight: 70, date: "2026-2-3" }, "date must be YYYY-MM-DD"],
      [{ weight: 70, date: "2026-02-31" }, "date must be YYYY-MM-DD"],
      [{ weight: 70, date: "24-12-2026" }, "date must be YYYY-MM-DD"],
      [{ weight: 70, date: 20261226 }, "date must be YYYY-MM-DD"],
      [
        { weight: 0.99 },
        `weight must be between ${WEIGHT_MIN_KG} and ${WEIGHT_MAX_KG} kg`,
      ],
      [
        { weight: 500.01 },
        `weight must be between ${WEIGHT_MIN_KG} and ${WEIGHT_MAX_KG} kg`,
      ],
      [
        { weight: "70" },
        `weight must be between ${WEIGHT_MIN_KG} and ${WEIGHT_MAX_KG} kg`,
      ],
      [
        { weight: Number.NaN },
        `weight must be between ${WEIGHT_MIN_KG} and ${WEIGHT_MAX_KG} kg`,
      ],
      [
        { weight: Number.POSITIVE_INFINITY },
        `weight must be between ${WEIGHT_MIN_KG} and ${WEIGHT_MAX_KG} kg`,
      ],
      [
        {},
        `weight must be between ${WEIGHT_MIN_KG} and ${WEIGHT_MAX_KG} kg`,
      ],
      [{ weight: 70, notes: 123 }, "notes must be a string or null"],
      [
        { weight: 70, notes: "a".repeat(PROGRESS_NOTES_MAX + 1) },
        `notes must be ${PROGRESS_NOTES_MAX} characters or fewer`,
      ],
    ];

    for (const [body, message] of badBodies) {
      expect(() => parseWeightEntryInput(body)).toThrow(
        ProgressValidationError,
      );
      expect(() => parseWeightEntryInput(body)).toThrow(message);
    }
  });
});

describe("parseWeightPatchInput", () => {
  it("accepts date, weight, and notes independently", () => {
    expect(parseWeightPatchInput({ date: "2026-12-25" })).toEqual({
      date: "2026-12-25",
    });
    expect(parseWeightPatchInput({ weight: 72.346 })).toEqual({
      weight: 72.35,
    });
    expect(parseWeightPatchInput({ notes: "  refeed day  " })).toEqual({
      notes: "refeed day",
    });
    expect(parseWeightPatchInput({ notes: null })).toEqual({ notes: null });
    expect(parseWeightPatchInput({ notes: "   " })).toEqual({ notes: null });
  });

  it("accepts combined patches", () => {
    expect(
      parseWeightPatchInput({
        date: "2026-12-26",
        weight: 75,
        notes: "  after run ",
      }),
    ).toEqual({ date: "2026-12-26", weight: 75, notes: "after run" });
  });

  it("rejects empty or unknown-only patches", () => {
    expect(() => parseWeightPatchInput({})).toThrow(ProgressValidationError);
    expect(() => parseWeightPatchInput({})).toThrow(
      "No valid fields to update",
    );
    expect(() => parseWeightPatchInput({ unknown: true })).toThrow(
      "No valid fields to update",
    );
  });

  it("rejects invalid values and non-object bodies", () => {
    for (const body of [null, undefined, [], "patch", 42]) {
      expect(() => parseWeightPatchInput(body)).toThrow(
        ProgressValidationError,
      );
    }

    expect(() => parseWeightPatchInput({ date: "bad" })).toThrow(
      "date must be YYYY-MM-DD",
    );
    expect(() => parseWeightPatchInput({ date: undefined })).toThrow(
      "date must be YYYY-MM-DD",
    );
    expect(() => parseWeightPatchInput({ weight: 0 })).toThrow(
      ProgressValidationError,
    );
    expect(() => parseWeightPatchInput({ weight: 501 })).toThrow(
      ProgressValidationError,
    );
    expect(() => parseWeightPatchInput({ notes: 5 })).toThrow(
      "notes must be a string or null",
    );
    expect(() =>
      parseWeightPatchInput({ notes: "a".repeat(PROGRESS_NOTES_MAX + 1) }),
    ).toThrow(`notes must be ${PROGRESS_NOTES_MAX} characters or fewer`);
  });
});

describe("toProgressEntryView", () => {
  it("maps a Progress row with UTC date, ISO createdAt, and values", () => {
    const view = toProgressEntryView(progressRow());
    expect(view).toEqual({
      id: "progress-1",
      date: "2026-12-24",
      weight: 79.4,
      notes: "Weekly check-in",
      caloriesConsumed: 2000,
      createdAt: "2026-12-24T07:30:00.000Z",
    });
  });

  it("maps nullable fields and uses UTC date components", () => {
    const view = toProgressEntryView(
      progressRow({
        id: "progress-2",
        date: new Date("2026-12-24T23:30:00.000Z"),
        weight: null,
        notes: null,
        caloriesConsumed: null,
        createdAt: new Date("2026-12-24T23:45:00.000Z"),
      }),
    );

    expect(view).toEqual({
      id: "progress-2",
      date: "2026-12-24",
      weight: null,
      notes: null,
      caloriesConsumed: null,
      createdAt: "2026-12-24T23:45:00.000Z",
    });
  });
});

describe("summarizeWeight", () => {
  it("sorts by date, ignores null weights, and computes summary stats", () => {
    const summary = summarizeWeight(
      [
        entryView({ id: "b", date: "2026-12-24", weight: 78.123 }),
        entryView({ id: "a", date: "2026-12-20", weight: 80.5 }),
        entryView({ id: "c", date: "2026-12-26", weight: null }),
        entryView({ id: "d", date: "2026-12-22", weight: 79.2 }),
      ],
      82,
      "Lose Weight",
    );

    expect(summary).toEqual({
      profileWeight: 82,
      startWeight: 80.5,
      latestWeight: 78.123,
      change: -2.38,
      minWeight: 78.123,
      maxWeight: 80.5,
      logCount: 3,
      goalLabel: "Lose Weight",
      latestLogDate: "2026-12-24",
    });
  });

  it("falls back to profileWeight and null stats when there are no logs", () => {
    expect(summarizeWeight([], 80, null)).toEqual({
      profileWeight: 80,
      startWeight: null,
      latestWeight: null,
      change: null,
      minWeight: null,
      maxWeight: null,
      logCount: 0,
      goalLabel: null,
      latestLogDate: null,
    });
  });

  it("treats entries with only null weights as no logs", () => {
    const summary = summarizeWeight(
      [
        entryView({ date: "2026-12-24", weight: null }),
        entryView({ date: "2026-12-25", weight: null }),
      ],
      null,
      "Maintain",
    );

    expect(summary).toEqual({
      profileWeight: null,
      startWeight: null,
      latestWeight: null,
      change: null,
      minWeight: null,
      maxWeight: null,
      logCount: 0,
      goalLabel: "Maintain",
      latestLogDate: null,
    });
  });

  it("reports zero change for a single weigh-in", () => {
    const summary = summarizeWeight(
      [entryView({ date: "2026-12-24", weight: 79 })],
      null,
      "Maintain",
    );

    expect(summary).toMatchObject({
      startWeight: 79,
      latestWeight: 79,
      change: 0,
      minWeight: 79,
      maxWeight: 79,
      logCount: 1,
      latestLogDate: "2026-12-24",
    });
  });
});

describe("summarizeNutrition", () => {
  const targets = { calories: 2100, protein: 160, carbs: 240, fat: 70 };

  it("sums only completed entries for today and rounds macros", () => {
    const summary = summarizeNutrition(
      "2026-12-26",
      [
        {
          completed: true,
          macros: {
            calories: 300.4,
            protein: 20.2,
            carbs: 40.4,
            fat: 10.1,
          },
        },
        {
          completed: false,
          macros: { calories: 900, protein: 50, carbs: 90, fat: 30 },
        },
        {
          completed: true,
          macros: {
            calories: 500.2,
            protein: 30.1,
            carbs: 50.2,
            fat: 20.2,
          },
        },
      ],
      targets,
    );

    expect(summary).toEqual({
      date: "2026-12-26",
      caloriesConsumed: 801,
      caloriesTarget: 2100,
      plannedCalories: 900,
      macros: { calories: 801, protein: 50, carbs: 91, fat: 30 },
      targets,
      mealCount: 3,
      completedMealCount: 2,
    });
  });

  it("returns zeros when there are no entries", () => {
    expect(summarizeNutrition("2026-12-26", [], targets)).toEqual({
      date: "2026-12-26",
      caloriesConsumed: 0,
      caloriesTarget: 2100,
      plannedCalories: 0,
      macros: { calories: 0, protein: 0, carbs: 0, fat: 0 },
      targets,
      mealCount: 0,
      completedMealCount: 0,
    });
  });

  it("treats completed entries with missing macros as zero", () => {
    const summary = summarizeNutrition(
      "2026-12-26",
      [{ completed: true, macros: null }],
      targets,
    );

    expect(summary.macros).toEqual({
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
    });
    expect(summary.caloriesConsumed).toBe(0);
    expect(summary.mealCount).toBe(1);
    expect(summary.completedMealCount).toBe(1);
  });
});

describe("computeMealStreak", () => {
  const todayKey = "2026-12-26";

  it("counts consecutive days ending today", () => {
    expect(
      computeMealStreak(
        new Set(["2026-12-26", "2026-12-25", "2026-12-24"]),
        todayKey,
      ),
    ).toBe(3);
  });

  it("starts from yesterday when today is missing", () => {
    expect(
      computeMealStreak(new Set(["2026-12-25", "2026-12-24"]), todayKey),
    ).toBe(2);
  });

  it("stops at the first gap", () => {
    expect(
      computeMealStreak(new Set(["2026-12-26", "2026-12-24"]), todayKey),
    ).toBe(1);
  });

  it("returns 0 when past the allowed start day", () => {
    expect(computeMealStreak(new Set(), todayKey)).toBe(0);
    expect(computeMealStreak(new Set(["2026-12-24"]), todayKey)).toBe(0);
    expect(computeMealStreak(new Set(["2026-12-25"]), todayKey)).toBe(1);
  });
});

describe("buildConsistencySummary", () => {
  const todayKey = "2026-12-26";

  it("builds 30 days oldest to newest and uses active/streak sets", () => {
    const activeDates = new Set([
      "2026-12-26",
      "2026-12-23",
      "2026-12-10",
      "2026-11-01", // outside the 30-day window
    ]);
    const streakDates = new Set(["2026-12-26", "2026-12-25"]);

    const summary = buildConsistencySummary(
      todayKey,
      activeDates,
      streakDates,
    );

    expect(summary.totalDays).toBe(CONSISTENCY_DAYS);
    expect(summary.days).toHaveLength(CONSISTENCY_DAYS);
    expect(summary.days[0]).toEqual({ date: "2026-11-27", active: false });
    expect(summary.days[29]).toEqual({ date: "2026-12-26", active: true });
    expect(summary.days[28]).toEqual({ date: "2026-12-25", active: false });
    expect(summary.days[27]).toEqual({ date: "2026-12-24", active: false });
    expect(summary.days[26]).toEqual({ date: "2026-12-23", active: true });

    // Dates are strictly ordered oldest -> newest.
    for (let index = 1; index < summary.days.length; index += 1) {
      expect(summary.days[index].date > summary.days[index - 1].date).toBe(
        true,
      );
    }

    expect(summary.activeDays).toBe(3);
    // Streak comes from streakDates, not activeDates.
    expect(summary.streakDays).toBe(2);
  });

  it("handles empty active and streak sets", () => {
    const summary = buildConsistencySummary(
      todayKey,
      new Set(),
      new Set(),
    );

    expect(summary.activeDays).toBe(0);
    expect(summary.totalDays).toBe(30);
    expect(summary.streakDays).toBe(0);
    expect(summary.days).toHaveLength(30);
    expect(summary.days.every((day) => !day.active)).toBe(true);
    expect(summary.days[0].date).toBe(addDays(todayKey, -29));
    expect(summary.days[29].date).toBe(todayKey);
  });
});

describe("summarizeWorkouts", () => {
  it("summarizes plan adherence and today's Monday-based items", () => {
    // 2026-12-26 is a Saturday: Monday-based dayOfWeek = 5.
    const plan = exercisePlan([
      exerciseItem({
        id: "i1",
        dayOfWeek: 5,
        completions: [{ date: "2026-12-26" }],
      }),
      exerciseItem({ id: "i2", dayOfWeek: 5 }),
      exerciseItem({
        id: "i3",
        dayOfWeek: 0,
        completions: [{ date: "2026-12-21" }],
      }),
      exerciseItem({ id: "i4", dayOfWeek: 6 }),
    ]);

    expect(summarizeWorkouts(plan, "2026-12-26")).toMatchObject({
      planId: "plan-1",
      planName: "Full Body",
      completed: 2,
      total: 4,
      remaining: 2,
      progress: 50,
      todayDayOfWeek: 5,
      todayCompleted: 1,
      todayTotal: 2,
    });
  });

  it("rounds plan progress and maps Monday/Sunday correctly", () => {
    const plan = exercisePlan([
      exerciseItem({
        id: "i1",
        dayOfWeek: 0,
        completions: [{ date: "2026-12-28" }],
      }),
      exerciseItem({ id: "i2", dayOfWeek: 0 }),
      exerciseItem({
        id: "i3",
        dayOfWeek: 6,
        completions: [{ date: "2026-12-27" }],
      }),
    ]);

    const monday = summarizeWorkouts(plan, "2026-12-28");
    expect(monday).toMatchObject({
      planId: "plan-1",
      planName: "Full Body",
      completed: 2,
      total: 3,
      remaining: 1,
      progress: 67,
      todayDayOfWeek: 0,
      todayCompleted: 1,
      todayTotal: 2,
    });

    // 2026-12-27 is a Sunday: Monday-based dayOfWeek = 6.
    expect(summarizeWorkouts(plan, "2026-12-27")).toMatchObject({
      planId: "plan-1",
      planName: "Full Body",
      completed: 1,
      total: 3,
      remaining: 2,
      progress: 33,
      todayDayOfWeek: 6,
      todayCompleted: 1,
      todayTotal: 1,
    });
  });

  it("returns zeros when there is no active plan", () => {
    expect(summarizeWorkouts(null, "2026-12-26")).toMatchObject({
      planId: null,
      planName: null,
      completed: 0,
      total: 0,
      remaining: 0,
      progress: 0,
      todayDayOfWeek: 5,
      todayCompleted: 0,
      todayTotal: 0,
    });
  });

  it("treats a replacement activity as completing the scheduled day and skips incomplete items", () => {
    const plan = exercisePlan([
      exerciseItem({
        id: "i1",
        dayOfWeek: 5,
        durationMinutes: 20,
        completions: [{ date: "2026-12-26" }],
      }),
      exerciseItem({ id: "i2", dayOfWeek: 5, durationMinutes: 15 }),
    ]);

    expect(
      summarizeWorkouts(plan, "2026-12-26", "2026-12-20", [
        exerciseActivity({
          id: "replace-1",
          date: "2026-12-26",
          durationMinutes: 40,
          replacesPlan: true,
        }),
      ]),
    ).toMatchObject({
      completed: 2,
      total: 2,
      remaining: 0,
      progress: 100,
      skipped: 1,
      activitiesLogged: 1,
      activityMinutes: 40,
      todayCompleted: 2,
      todayTotal: 2,
      todaySkipped: 1,
      todayActivities: 1,
      todayActivityMinutes: 40,
    });
  });

  it("logs extra activity minutes without counting extra activities toward plan completion", () => {
    const plan = exercisePlan([
      exerciseItem({
        id: "i1",
        dayOfWeek: 5,
        durationMinutes: 20,
        completions: [{ date: "2026-12-26" }],
      }),
      exerciseItem({ id: "i2", dayOfWeek: 5, durationMinutes: 15 }),
    ]);

    expect(
      summarizeWorkouts(plan, "2026-12-26", "2026-12-20", [
        exerciseActivity({
          id: "extra-1",
          date: "2026-12-26",
          durationMinutes: 30,
          replacesPlan: false,
        }),
      ]),
    ).toMatchObject({
      completed: 1,
      total: 2,
      remaining: 1,
      progress: 50,
      skipped: 0,
      activitiesLogged: 1,
      activityMinutes: 30,
      todayCompleted: 1,
      todayTotal: 2,
      todaySkipped: 0,
      todayActivities: 1,
      todayActivityMinutes: 30,
    });
  });

  it("counts extra activities on rest days as movement", () => {
    const activities = [
      exerciseActivity({
        id: "extra-1",
        date: "2026-12-25",
        durationMinutes: 25,
        replacesPlan: false,
      }),
      exerciseActivity({
        id: "extra-2",
        date: "2026-12-26",
        durationMinutes: 15,
        replacesPlan: false,
      }),
    ];

    expect(
      summarizeWorkouts(null, "2026-12-26", "2026-12-20", activities),
    ).toMatchObject({
      completed: 2,
      total: 2,
      remaining: 0,
      progress: 100,
      skipped: 0,
      activitiesLogged: 2,
      activityMinutes: 40,
      todayCompleted: 1,
      todayTotal: 1,
      todaySkipped: 0,
      todayActivities: 1,
      todayActivityMinutes: 15,
    });
  });
});

describe("buildMilestones", () => {
  const weightSummary = (
    overrides: Partial<ProgressWeightSummary> = {},
  ): ProgressWeightSummary => ({
    profileWeight: 80,
    startWeight: 80,
    latestWeight: 80,
    change: 0,
    minWeight: 80,
    maxWeight: 80,
    logCount: 1,
    goalLabel: "Maintain",
    latestLogDate: "2026-12-26",
    ...overrides,
  });

  const consistencySummary = (
    overrides: Partial<ProgressConsistencySummary> = {},
  ): ProgressConsistencySummary => ({
    activeDays: 0,
    totalDays: 30,
    streakDays: 0,
    days: [],
    ...overrides,
  });

  it("earns all milestones at exact thresholds", () => {
    const milestones = buildMilestones(
      weightSummary({ change: -2, logCount: 5 }),
      consistencySummary({ streakDays: 7 }),
    );

    expect(milestones).toEqual([
      {
        id: "streak",
        title: "7-Day Streak",
        description: "You've logged meals 7 days in a row.",
        earned: true,
      },
      {
        id: "weight_change",
        title: "2 kg Milestone",
        description: "2.0 kg down since your first weigh-in.",
        earned: true,
      },
      {
        id: "weigh_ins",
        title: "5 Weigh-ins",
        description: "5 of 5 weigh-ins logged.",
        earned: true,
      },
    ]);
  });

  it("keeps milestones unearned below thresholds", () => {
    const milestones = buildMilestones(
      weightSummary({ change: 1.5, logCount: 4 }),
      consistencySummary({ streakDays: 6 }),
    );

    expect(milestones).toEqual([
      {
        id: "streak",
        title: "7-Day Streak",
        description: "6 of 7 days toward a meal-logging streak.",
        earned: false,
      },
      {
        id: "weight_change",
        title: "2 kg Milestone",
        description: "1.5 kg of 2 kg change since your first weigh-in.",
        earned: false,
      },
      {
        id: "weigh_ins",
        title: "5 Weigh-ins",
        description: "4 of 5 weigh-ins logged.",
        earned: false,
      },
    ]);
  });

  it("handles missing change and positive weight changes", () => {
    const noChange = buildMilestones(
      weightSummary({ change: null, logCount: 0 }),
      consistencySummary({ streakDays: 0 }),
    );
    expect(noChange[1]).toEqual({
      id: "weight_change",
      title: "2 kg Milestone",
      description: "Log at least two weigh-ins to start tracking change.",
      earned: false,
    });
    expect(noChange[0].description).toBe(
      "0 of 7 days toward a meal-logging streak.",
    );
    expect(noChange[2]).toEqual({
      id: "weigh_ins",
      title: "5 Weigh-ins",
      description: "0 of 5 weigh-ins logged.",
      earned: false,
    });

    const gained = buildMilestones(
      weightSummary({ change: 2.5, logCount: 7 }),
      consistencySummary({ streakDays: 10 }),
    );
    expect(gained[0]).toEqual({
      id: "streak",
      title: "7-Day Streak",
      description: "You've logged meals 10 days in a row.",
      earned: true,
    });
    expect(gained[1]).toEqual({
      id: "weight_change",
      title: "2 kg Milestone",
      description: "2.5 kg up since your first weigh-in.",
      earned: true,
    });
    expect(gained[2]).toEqual({
      id: "weigh_ins",
      title: "5 Weigh-ins",
      description: "5 of 5 weigh-ins logged.",
      earned: true,
    });
  });
});

describe("buildProgressOverview", () => {
  const todayKey = "2026-12-26";
  const targets = { calories: 2100, protein: 160, carbs: 240, fat: 70 };

  it("integrates progress rows, nutrition, consistency, workouts, and milestones", () => {
    const progressRows = [
      progressRow({
        id: "p1",
        date: new Date("2026-12-21T00:00:00.000Z"),
        weight: 80.5,
        notes: "start",
        caloriesConsumed: null,
        createdAt: new Date("2026-12-21T07:00:00.000Z"),
      }),
      progressRow({
        id: "p2",
        date: new Date("2026-12-24T00:00:00.000Z"),
        weight: null,
        notes: null,
        caloriesConsumed: 2100,
        createdAt: new Date("2026-12-24T07:00:00.000Z"),
      }),
      progressRow({
        id: "p3",
        date: new Date("2026-12-26T00:00:00.000Z"),
        weight: 78.4,
        notes: "check-in",
        caloriesConsumed: null,
        createdAt: new Date("2026-12-26T07:00:00.000Z"),
      }),
    ];

    const mealEntries = [
      mealEntry("2026-12-26", true, {
        calories: 300.4,
        protein: 20.2,
        carbs: 40.4,
        fat: 10.1,
      }),
      mealEntry("2026-12-26", true, {
        calories: 500.2,
        protein: 30.1,
        carbs: 50.2,
        fat: 20.2,
      }),
      mealEntry("2026-12-26", false, {
        calories: 1000,
        protein: 60,
        carbs: 100,
        fat: 30,
      }),
      mealEntry("2026-12-25", true),
      mealEntry("2026-12-24", true),
      mealEntry("2026-12-23", true),
      mealEntry("2026-12-22", true),
      mealEntry("2026-12-21", true),
      mealEntry("2026-12-20", true),
    ];

    const activePlan = exercisePlan(
      [
        exerciseItem({
          id: "i1",
          dayOfWeek: 5,
          completions: [{ date: "2026-12-26" }],
        }),
        exerciseItem({ id: "i2", dayOfWeek: 5 }),
        exerciseItem({
          id: "i3",
          dayOfWeek: 0,
          completions: [{ date: "2026-12-19" }],
        }),
        exerciseItem({
          id: "i4",
          dayOfWeek: 3,
          completions: [{ date: "2026-12-24" }],
        }),
        exerciseItem({ id: "i5", dayOfWeek: 6 }),
      ],
      { name: "Full Body" },
    );

    const overview = buildProgressOverview({
      todayKey,
      days: 7,
      progressRows,
      mealEntries,
      activePlan,
      targets,
      profileWeight: 82,
      goalLabel: "Lose Weight",
    });

    expect(overview.range).toEqual({
      from: "2026-12-20",
      to: "2026-12-26",
      days: 7,
    });

    expect(overview.entries).toEqual(progressRows.map(toProgressEntryView));
    expect(overview.entries).toHaveLength(3);
    expect(overview.entries[0]).toMatchObject({
      id: "p1",
      date: "2026-12-21",
      weight: 80.5,
      notes: "start",
      caloriesConsumed: null,
    });
    expect(overview.entries[1]).toMatchObject({
      id: "p2",
      date: "2026-12-24",
      weight: null,
      notes: null,
      caloriesConsumed: 2100,
    });

    expect(overview.weight).toEqual({
      profileWeight: 82,
      startWeight: 80.5,
      latestWeight: 78.4,
      change: -2.1,
      minWeight: 78.4,
      maxWeight: 80.5,
      logCount: 2,
      goalLabel: "Lose Weight",
      latestLogDate: "2026-12-26",
    });

    expect(overview.nutrition).toEqual({
      date: "2026-12-26",
      caloriesConsumed: 801,
      caloriesTarget: 2100,
      plannedCalories: 1000,
      macros: { calories: 801, protein: 50, carbs: 91, fat: 30 },
      targets,
      mealCount: 3,
      completedMealCount: 2,
    });

    // Active dates: meals on 20-26, progress on 21/24/26, and workout
    // completedAt dates 26 and 19. 19-26 inclusive = 8 active days.
    expect(overview.consistency).toMatchObject({
      activeDays: 8,
      totalDays: 30,
      streakDays: 7,
    });
    expect(overview.consistency.days).toHaveLength(30);
    const activeByDate = Object.fromEntries(
      overview.consistency.days.map((day) => [day.date, day.active]),
    );
    expect(activeByDate["2026-12-19"]).toBe(true);
    expect(activeByDate["2026-12-18"]).toBe(false);
    expect(activeByDate["2026-12-26"]).toBe(true);
    expect(overview.consistency.days[29].date).toBe(todayKey);

    expect(overview.workouts).toMatchObject({
      planId: "plan-1",
      planName: "Full Body",
      completed: 2,
      total: 5,
      remaining: 3,
      progress: 40,
      todayDayOfWeek: 5,
      todayCompleted: 1,
      todayTotal: 2,
    });

    expect(overview.milestones).toEqual([
      {
        id: "streak",
        title: "7-Day Streak",
        description: "You've logged meals 7 days in a row.",
        earned: true,
      },
      {
        id: "weight_change",
        title: "2 kg Milestone",
        description: "2.1 kg down since your first weigh-in.",
        earned: true,
      },
      {
        id: "weigh_ins",
        title: "5 Weigh-ins",
        description: "2 of 5 weigh-ins logged.",
        earned: false,
      },
    ]);
  });

  it("integrates activities into workouts, active dates, and the sorted activity list", () => {
    const activePlan = exercisePlan([
      exerciseItem({
        id: "i1",
        dayOfWeek: 5,
        durationMinutes: 20,
        completions: [{ date: "2026-12-26" }],
      }),
      exerciseItem({ id: "i2", dayOfWeek: 5, durationMinutes: 15 }),
    ]);
    const activities = [
      exerciseActivity({
        id: "a1",
        date: "2026-12-24",
        durationMinutes: 20,
        replacesPlan: false,
        createdAt: "2026-12-24T09:00:00.000Z",
      }),
      exerciseActivity({
        id: "a2",
        date: "2026-12-26",
        durationMinutes: 40,
        replacesPlan: true,
        createdAt: "2026-12-26T07:00:00.000Z",
      }),
      exerciseActivity({
        id: "a3",
        date: "2026-12-26",
        durationMinutes: 15,
        replacesPlan: false,
        createdAt: "2026-12-26T18:00:00.000Z",
      }),
    ];

    const overview = buildProgressOverview({
      todayKey,
      days: 7,
      progressRows: [],
      mealEntries: [],
      activePlan,
      activities,
      targets,
      profileWeight: null,
      goalLabel: null,
    });

    expect(overview.workouts).toMatchObject({
      planId: "plan-1",
      planName: "Full Body",
      completed: 3,
      total: 3,
      remaining: 0,
      progress: 100,
      skipped: 1,
      activitiesLogged: 3,
      activityMinutes: 75,
      todayDayOfWeek: 5,
      todayCompleted: 2,
      todayTotal: 2,
      todaySkipped: 1,
      todayActivities: 2,
      todayActivityMinutes: 55,
    });

    // Active dates come from the activity dates (and the plan completion on 26).
    expect(overview.consistency).toMatchObject({
      activeDays: 2,
      totalDays: 30,
      streakDays: 0,
    });
    const activeByDate = Object.fromEntries(
      overview.consistency.days.map((day) => [day.date, day.active]),
    );
    expect(activeByDate["2026-12-24"]).toBe(true);
    expect(activeByDate["2026-12-25"]).toBe(false);
    expect(activeByDate["2026-12-26"]).toBe(true);

    expect(overview.activities.map((entry) => entry.id)).toEqual([
      "a3",
      "a2",
      "a1",
    ]);
  });

  it("returns an empty overview when there are no logs or active plan", () => {
    const overview = buildProgressOverview({
      todayKey,
      days: 14,
      progressRows: [],
      mealEntries: [],
      activePlan: null,
      targets,
      profileWeight: null,
      goalLabel: null,
    });

    expect(overview.range).toEqual({
      from: "2026-12-13",
      to: "2026-12-26",
      days: 14,
    });
    expect(overview.entries).toEqual([]);
    expect(overview.weight).toEqual({
      profileWeight: null,
      startWeight: null,
      latestWeight: null,
      change: null,
      minWeight: null,
      maxWeight: null,
      logCount: 0,
      goalLabel: null,
      latestLogDate: null,
    });
    expect(overview.nutrition).toEqual({
      date: "2026-12-26",
      caloriesConsumed: 0,
      caloriesTarget: 2100,
      plannedCalories: 0,
      macros: { calories: 0, protein: 0, carbs: 0, fat: 0 },
      targets,
      mealCount: 0,
      completedMealCount: 0,
    });
    expect(overview.consistency).toMatchObject({
      activeDays: 0,
      totalDays: 30,
      streakDays: 0,
    });
    expect(overview.consistency.days.every((day) => !day.active)).toBe(true);
    expect(overview.workouts).toMatchObject({
      planId: null,
      planName: null,
      completed: 0,
      total: 0,
      remaining: 0,
      progress: 0,
      todayDayOfWeek: 5,
      todayCompleted: 0,
      todayTotal: 0,
    });
    expect(overview.milestones).toEqual([
      {
        id: "streak",
        title: "7-Day Streak",
        description: "0 of 7 days toward a meal-logging streak.",
        earned: false,
      },
      {
        id: "weight_change",
        title: "2 kg Milestone",
        description: "Log at least two weigh-ins to start tracking change.",
        earned: false,
      },
      {
        id: "weigh_ins",
        title: "5 Weigh-ins",
        description: "0 of 5 weigh-ins logged.",
        earned: false,
      },
    ]);
  });
});
