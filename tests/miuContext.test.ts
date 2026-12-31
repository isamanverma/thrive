const mockPrisma: Record<string, any> = {
  mealEntry: { findMany: jest.fn() },
  progress: { findMany: jest.fn(), findFirst: jest.fn() },
  exerciseActivity: { findMany: jest.fn() },
  exerciseCompletion: { findMany: jest.fn() },
  exercisePlan: { findMany: jest.fn() },
};

jest.mock("../src/lib/prisma", () => ({ prisma: mockPrisma }));

import { loadMiuContext } from "../src/lib/miu/server/context";

const user = {
  id: "user-1",
  weight: 85,
  height: 175,
  age: 30,
  sex: "male",
  activityLevel: "Moderately active",
  goals: "Lose weight",
  diet_preference: "Vegetarian",
  targetCalories: 1800,
  targetProtein: 130,
  targetCarbs: 200,
  targetFat: 55,
  preferences: { timezone: "Asia/Kolkata" },
};

function mealRow(overrides: Record<string, unknown>) {
  return {
    id: "meal-1",
    userId: "user-1",
    date: "2026-12-31",
    timestamp: new Date("2026-12-31T08:00:00.000Z"),
    slot: "breakfast",
    title: "Oats",
    ingredients: [{ name: "oats", amount: 1, unit: "bowl" }],
    macros: { calories: 400, protein: 30, carbs: 40, fat: 15 },
    assumptions: [],
    visualUrl: null,
    visualMode: "none",
    chatNote: null,
    transcript: null,
    completed: true,
    sourceEntryId: null,
    reviewedAt: null,
    createdAt: new Date("2026-12-31T08:00:00.000Z"),
    updatedAt: new Date("2026-12-31T08:00:00.000Z"),
    ...overrides,
  };
}

describe("loadMiuContext", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockPrisma.mealEntry.findMany.mockResolvedValue([
      mealRow({ id: "m-old", date: "2026-10-01" }),
      mealRow({
        id: "m-yesterday",
        date: "2026-12-30",
        slot: "dinner",
        title: "Dal and rice",
        macros: { calories: 600, protein: 24, carbs: 90, fat: 12 },
      }),
      mealRow({ id: "m-today" }),
      mealRow({
        id: "m-planned",
        date: "2026-12-31",
        slot: "lunch",
        title: "Paneer bowl",
        macros: { calories: 500, protein: 25, carbs: 45, fat: 20 },
        completed: false,
      }),
      mealRow({
        id: "m-tomorrow",
        date: "2027-01-01",
        slot: "dinner",
        title: "Planned dinner",
        completed: false,
      }),
    ]);
    mockPrisma.progress.findMany.mockResolvedValue([
      { date: new Date("2026-12-01T00:00:00.000Z"), weight: 83.2 },
      { date: new Date("2026-12-30T00:00:00.000Z"), weight: 82.4 },
    ]);
    mockPrisma.progress.findFirst.mockResolvedValue({ weight: 82.4 });
    mockPrisma.exerciseActivity.findMany.mockResolvedValue([
      {
        date: "2026-12-31",
        title: "Run",
        durationMinutes: 30,
        intensity: "moderate",
      },
    ]);
    mockPrisma.exerciseCompletion.findMany.mockResolvedValue([
      { date: "2026-12-31", planItem: { name: "Push-ups" } },
    ]);
    mockPrisma.exercisePlan.findMany.mockResolvedValue([
      {
        name: "Full body",
        items: [
          {
            name: "Push-ups",
            durationMinutes: 10,
            completions: [{ id: "c-1" }],
          },
          { name: "Plank", durationMinutes: 5, completions: [] },
        ],
      },
    ]);
  });

  it("builds the 30-day context in the user's timezone", async () => {
    const now = new Date("2026-12-31T08:00:00.000Z"); // 13:30 IST
    const ctx = await loadMiuContext(user, now);

    expect(ctx.todayKey).toBe("2026-12-31");
    expect(ctx.localTime).toBe("13:30");
    expect(ctx.profile).toEqual({
      goals: "Lose weight",
      diet: "Vegetarian",
      activityLevel: "Moderately active",
      effectiveWeight: 82.4,
    });
    expect(ctx.targets).toEqual({
      calories: 1800,
      protein: 130,
      carbs: 200,
      fat: 55,
    });
    // Old meals outside 30 days are excluded; tomorrow's planned meal is kept.
    expect(ctx.meals.map((meal) => meal.title)).toEqual([
      "Dal and rice",
      "Oats",
      "Paneer bowl",
      "Planned dinner",
    ]);
    expect(ctx.meals[0]).toMatchObject({
      calories: 600,
      protein: 24,
      carbs: 90,
      fat: 12,
    });
    // 2026-12-30 + 2026-12-31 both have eaten meals.
    expect(ctx.streakDays).toBe(2);
    expect(ctx.weights).toEqual([
      { date: "2026-12-01", weight: 83.2 },
      { date: "2026-12-30", weight: 82.4 },
    ]);
    expect(ctx.exercise).toEqual({
      todayItems: [
        { name: "Push-ups", completed: true, durationMinutes: 10 },
        { name: "Plank", completed: false, durationMinutes: 5 },
      ],
      activities: [
        {
          date: "2026-12-31",
          title: "Run",
          durationMinutes: 30,
          intensity: "moderate",
        },
      ],
      completions: [{ date: "2026-12-31", name: "Push-ups" }],
    });
  });

  it("falls back to profile weight and safe defaults when logs are empty", async () => {
    mockPrisma.mealEntry.findMany.mockResolvedValue([]);
    mockPrisma.progress.findMany.mockResolvedValue([]);
    mockPrisma.progress.findFirst.mockResolvedValue(null);
    mockPrisma.exerciseActivity.findMany.mockResolvedValue([]);
    mockPrisma.exerciseCompletion.findMany.mockResolvedValue([]);
    mockPrisma.exercisePlan.findMany.mockResolvedValue([]);
    const ctx = await loadMiuContext(
      { ...user, targetCalories: null, targetProtein: null, targetCarbs: null, targetFat: null },
      new Date("2026-12-31T08:00:00.000Z"),
    );
    expect(ctx.profile.effectiveWeight).toBe(85);
    expect(ctx.streakDays).toBe(0);
    expect(ctx.meals).toEqual([]);
    expect(ctx.exercise.todayItems).toEqual([]);
    expect(ctx.targets.calories).toBeGreaterThan(0);
  });
});
