import {
  ActivityValidationError,
  isPlanReplacedOnDate,
  normalizeActivityIntensity,
  parseExerciseActivityInput,
  parseExerciseActivityPatch,
  summarizeExerciseDay,
  toExerciseActivityView,
  type ExerciseActivityView,
} from "../src/lib/exerciseActivities";

const activity = (
  overrides: Partial<ExerciseActivityView> = {},
): ExerciseActivityView => ({
  id: "activity-1",
  date: "2026-12-30",
  title: "Morning run",
  durationMinutes: 30,
  intensity: "moderate",
  replacesPlan: false,
  visualDataUrl: null,
  createdAt: "2026-12-30T07:00:00.000Z",
  updatedAt: "2026-12-30T07:00:00.000Z",
  ...overrides,
});

describe("parseExerciseActivityInput", () => {
  it("accepts and normalizes valid fields", () => {
    expect(
      parseExerciseActivityInput({
        date: "2026-12-30",
        title: "  Morning run  ",
        durationMinutes: 30,
        intensity: " MODERATE ",
        replacesPlan: true,
      }),
    ).toEqual({
      date: "2026-12-30",
      title: "Morning run",
      durationMinutes: 30,
      intensity: "moderate",
      replacesPlan: true,
    });
  });

  it("defaults optional intensity, replacesPlan, and omits missing date", () => {
    expect(
      parseExerciseActivityInput({
        title: "Walk",
        durationMinutes: 20,
      }),
    ).toEqual({
      title: "Walk",
      durationMinutes: 20,
      intensity: null,
      replacesPlan: false,
    });

    expect(
      parseExerciseActivityInput({
        title: "Yoga",
        durationMinutes: 15,
        intensity: null,
        date: undefined,
      }),
    ).toEqual({
      title: "Yoga",
      durationMinutes: 15,
      intensity: null,
      replacesPlan: false,
    });

    expect(
      parseExerciseActivityInput({
        title: "Stretch",
        durationMinutes: 10,
        intensity: "none",
      }).intensity,
    ).toBeNull();
    expect(
      parseExerciseActivityInput({
        title: "Stretch",
        durationMinutes: 10,
        intensity: "   ",
      }).intensity,
    ).toBeNull();
  });

  it("rejects invalid titles, durations, intensities, booleans, and dates", () => {
    expect(() => parseExerciseActivityInput(null)).toThrow(
      ActivityValidationError,
    );
    expect(() => parseExerciseActivityInput([])).toThrow(
      "Request body must be an object",
    );
    expect(() =>
      parseExerciseActivityInput({ title: "   ", durationMinutes: 30 }),
    ).toThrow("title must not be empty");
    expect(() =>
      parseExerciseActivityInput({ title: 42, durationMinutes: 30 }),
    ).toThrow("title is required");
    expect(() =>
      parseExerciseActivityInput({
        title: "x".repeat(81),
        durationMinutes: 30,
      }),
    ).toThrow("title must be 80 characters or fewer");

    expect(() =>
      parseExerciseActivityInput({ title: "Run", durationMinutes: 0 }),
    ).toThrow("durationMinutes must be between 1 and 600");
    expect(() =>
      parseExerciseActivityInput({ title: "Run", durationMinutes: 601 }),
    ).toThrow("durationMinutes must be between 1 and 600");
    expect(() =>
      parseExerciseActivityInput({ title: "Run", durationMinutes: 30.5 }),
    ).toThrow("durationMinutes must be an integer");
    expect(() =>
      parseExerciseActivityInput({ title: "Run", durationMinutes: "30" }),
    ).toThrow("durationMinutes must be an integer");
    expect(() =>
      parseExerciseActivityInput({ title: "Run", durationMinutes: NaN }),
    ).toThrow("durationMinutes must be an integer");

    expect(() =>
      parseExerciseActivityInput({
        title: "Run",
        durationMinutes: 30,
        intensity: "hard",
      }),
    ).toThrow("intensity must be one of: light, moderate, vigorous or null");
    expect(() =>
      parseExerciseActivityInput({
        title: "Run",
        durationMinutes: 30,
        intensity: 2,
      }),
    ).toThrow("intensity must be one of: light, moderate, vigorous or null");
    expect(() =>
      parseExerciseActivityInput({
        title: "Run",
        durationMinutes: 30,
        replacesPlan: "true",
      }),
    ).toThrow("replacesPlan must be a boolean");

    expect(() =>
      parseExerciseActivityInput({
        title: "Run",
        durationMinutes: 30,
        date: "24-12-2026",
      }),
    ).toThrow("date must be YYYY-MM-DD");
    expect(() =>
      parseExerciseActivityInput({
        title: "Run",
        durationMinutes: 30,
        date: "2026-02-30",
      }),
    ).toThrow("date must be YYYY-MM-DD");
    expect(() =>
      parseExerciseActivityInput({
        title: "Run",
        durationMinutes: 30,
        date: 20261230,
      }),
    ).toThrow("date must be YYYY-MM-DD");
  });
});

describe("parseExerciseActivityPatch", () => {
  it("accepts partial updates and explicit null intensity", () => {
    expect(
      parseExerciseActivityPatch({
        title: " Evening walk ",
        durationMinutes: 45,
        intensity: "LIGHT",
        replacesPlan: false,
      }),
    ).toEqual({
      title: "Evening walk",
      durationMinutes: 45,
      intensity: "light",
      replacesPlan: false,
    });

    expect(parseExerciseActivityPatch({ intensity: null })).toEqual({
      intensity: null,
    });
    expect(parseExerciseActivityPatch({ replacesPlan: true })).toEqual({
      replacesPlan: true,
    });
  });

  it("rejects empty and invalid patches", () => {
    expect(() => parseExerciseActivityPatch({})).toThrow(
      "No valid fields to update",
    );
    expect(() => parseExerciseActivityPatch(null)).toThrow(
      "Request body must be an object",
    );
    expect(() =>
      parseExerciseActivityPatch({ title: " ", durationMinutes: 20 }),
    ).toThrow("title must not be empty");
    expect(() => parseExerciseActivityPatch({ durationMinutes: 1.5 })).toThrow(
      "durationMinutes must be an integer",
    );
    expect(() => parseExerciseActivityPatch({ intensity: "sprint" })).toThrow(
      "intensity must be one of: light, moderate, vigorous or null",
    );
    expect(() => parseExerciseActivityPatch({ replacesPlan: 1 })).toThrow(
      "replacesPlan must be a boolean",
    );
  });
});

describe("normalizeActivityIntensity and toExerciseActivityView", () => {
  it("normalizes known intensities and maps views", () => {
    expect(normalizeActivityIntensity(" Vigorous ")).toBe("vigorous");
    expect(normalizeActivityIntensity("light")).toBe("light");
    expect(normalizeActivityIntensity("extreme")).toBeNull();
    expect(normalizeActivityIntensity(null)).toBeNull();
    expect(normalizeActivityIntensity(undefined)).toBeNull();
    expect(normalizeActivityIntensity("")).toBeNull();

    expect(
      toExerciseActivityView({
        id: "activity-1",
        date: "2026-12-30",
        title: "Morning run",
        durationMinutes: 30,
        intensity: "MODERATE",
        replacesPlan: true,
        visualDataUrl: null,
        createdAt: new Date("2026-12-30T07:00:00.000Z"),
        updatedAt: "2026-12-30T08:00:00.000Z",
      }),
    ).toEqual({
      id: "activity-1",
      date: "2026-12-30",
      title: "Morning run",
      durationMinutes: 30,
      intensity: "moderate",
      replacesPlan: true,
      visualDataUrl: null,
      createdAt: "2026-12-30T07:00:00.000Z",
      updatedAt: "2026-12-30T08:00:00.000Z",
    });
  });
});

describe("summarizeExerciseDay", () => {
  it("keeps the plan required when there are no activities", () => {
    const summary = summarizeExerciseDay(
      [
        { completed: true, durationMinutes: 20 },
        { completed: false, durationMinutes: 30 },
      ],
      [],
    );

    expect(summary).toMatchObject({
      scheduledTotal: 2,
      scheduledCompleted: 1,
      skippedCount: 0,
      requiredScheduled: 2,
      activityCount: 0,
      replaceActivityCount: 0,
      extraActivityCount: 0,
      loggedMinutes: 0,
      extraMinutes: 0,
      plannedMinutes: 50,
      requiredMinutes: 50,
      requiredTotal: 2,
      completedTotal: 1,
      isReplaced: false,
    });
  });

  it("replaces incomplete plan items while keeping completed items", () => {
    const replaceActivity = activity({
      id: "replace-1",
      durationMinutes: 45,
      replacesPlan: true,
    });
    const summary = summarizeExerciseDay(
      [
        { completed: true, durationMinutes: 20 },
        { completed: false, durationMinutes: 30 },
      ],
      [replaceActivity],
    );

    expect(summary).toMatchObject({
      scheduledTotal: 2,
      scheduledCompleted: 1,
      skippedCount: 1,
      requiredScheduled: 1,
      activityCount: 1,
      replaceActivityCount: 1,
      extraActivityCount: 0,
      loggedMinutes: 45,
      extraMinutes: 0,
      plannedMinutes: 50,
      requiredMinutes: 65,
      requiredTotal: 2,
      completedTotal: 2,
      isReplaced: true,
    });
    expect(summary.activities).toEqual([replaceActivity]);
  });

  it("does not count an extra activity toward plan completion on a scheduled day", () => {
    const summary = summarizeExerciseDay(
      [
        { completed: true, durationMinutes: 20 },
        { completed: false, durationMinutes: 30 },
      ],
      [activity({ durationMinutes: 30, replacesPlan: false })],
    );

    expect(summary).toMatchObject({
      scheduledTotal: 2,
      scheduledCompleted: 1,
      skippedCount: 0,
      requiredScheduled: 2,
      activityCount: 1,
      replaceActivityCount: 0,
      extraActivityCount: 1,
      loggedMinutes: 30,
      extraMinutes: 30,
      plannedMinutes: 50,
      requiredMinutes: 50,
      requiredTotal: 2,
      completedTotal: 1,
      isReplaced: false,
    });
  });

  it("counts an extra activity on a rest day as that day's movement", () => {
    const summary = summarizeExerciseDay(
      [],
      [activity({ durationMinutes: 25, replacesPlan: false })],
    );

    expect(summary).toMatchObject({
      scheduledTotal: 0,
      scheduledCompleted: 0,
      skippedCount: 0,
      requiredScheduled: 0,
      activityCount: 1,
      replaceActivityCount: 0,
      extraActivityCount: 1,
      loggedMinutes: 25,
      extraMinutes: 25,
      plannedMinutes: 0,
      requiredMinutes: 25,
      requiredTotal: 1,
      completedTotal: 1,
      isReplaced: false,
    });
  });

  it("aggregates multiple replacement and extra activities", () => {
    const summary = summarizeExerciseDay(
      [
        { completed: true, durationMinutes: 20 },
        { completed: false, durationMinutes: 30 },
      ],
      [
        activity({
          id: "replace-1",
          durationMinutes: 45,
          replacesPlan: true,
        }),
        activity({
          id: "extra-1",
          durationMinutes: 15,
          replacesPlan: false,
        }),
      ],
    );

    expect(summary).toMatchObject({
      skippedCount: 1,
      requiredScheduled: 1,
      activityCount: 2,
      replaceActivityCount: 1,
      extraActivityCount: 1,
      loggedMinutes: 60,
      extraMinutes: 15,
      plannedMinutes: 50,
      requiredMinutes: 65,
      requiredTotal: 2,
      completedTotal: 2,
      isReplaced: true,
    });
    expect(summary.activities.map((entry) => entry.id)).toEqual([
      "replace-1",
      "extra-1",
    ]);
  });

  it("detects whether a date is replaced by an activity", () => {
    const activities = [
      activity({ date: "2026-12-29", replacesPlan: false }),
      activity({ date: "2026-12-30", replacesPlan: true }),
    ];
    expect(isPlanReplacedOnDate(activities, "2026-12-30")).toBe(true);
    expect(isPlanReplacedOnDate(activities, "2026-12-29")).toBe(false);
    expect(isPlanReplacedOnDate(activities, "2026-12-31")).toBe(false);
  });
});
