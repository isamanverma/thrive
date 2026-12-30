import { addDays, todayDateKey, weekRange } from "../src/lib/mealDate";

const mockPrisma: Record<string, any> = {
  user: { findUnique: jest.fn() },
  mealEntry: { findMany: jest.fn() },
  progress: { findMany: jest.fn(), findFirst: jest.fn() },
  exercisePlan: { findMany: jest.fn() },
  exerciseActivity: { findMany: jest.fn() },
};

jest.mock("../src/lib/prisma", () => ({ prisma: mockPrisma }));

const mockRedis = { get: jest.fn(), set: jest.fn() };
const mockGetUserCacheVersion = jest.fn(async () => 0);
jest.mock("../src/lib/redis", () => ({
  redis: mockRedis,
  cacheGet: (...args: unknown[]) => mockRedis.get(...(args as [])),
  cacheSet: (...args: unknown[]) => mockRedis.set(...(args as [])),
  getUserCacheVersion: (...args: unknown[]) =>
    mockGetUserCacheVersion(...(args as [])),
  invalidateUserCache: jest.fn(async () => undefined),
}));

const mockAuth = jest.fn();
jest.mock("@clerk/nextjs/server", () => ({ auth: () => mockAuth() }));

const { GET: getOverview } = require("../src/app/api/dashboard/overview/route");

const today = todayDateKey();
const yesterday = addDays(today, -1);

const profile = {
  id: "user-1",
  clerkId: "test-user",
  email: "test@example.com",
  name: "Test User",
  age: 30,
  weight: 80,
  height: 180,
  sex: "male",
  activityLevel: "Moderately Active",
  goals: "Lose Weight",
};

function entry(overrides: Record<string, unknown> = {}) {
  return {
    id: "entry-1",
    userId: "user-1",
    date: today,
    timestamp: new Date(`${today}T08:15:00.000Z`),
    slot: "breakfast",
    title: "Oats",
    ingredients: [{ name: "oats", amount: 40, unit: "g" }],
    macros: { calories: 300, protein: 12, carbs: 50, fat: 6 },
    assumptions: [],
    visualUrl: null,
    visualMode: "none",
    chatNote: null,
    transcript: null,
    completed: true,
    sourceEntryId: null,
    createdAt: new Date(`${today}T08:15:00.000Z`),
    updatedAt: new Date(`${today}T08:15:00.000Z`),
    ...overrides,
  };
}

describe("GET /api/dashboard/overview", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAuth.mockResolvedValue({ userId: "test-user" });
    mockPrisma.user.findUnique.mockResolvedValue(profile);
    mockPrisma.mealEntry.findMany.mockResolvedValue([]);
    mockPrisma.progress.findMany.mockResolvedValue([]);
    mockPrisma.progress.findFirst.mockResolvedValue(null);
    mockPrisma.exercisePlan.findMany.mockResolvedValue([]);
    mockPrisma.exerciseActivity.findMany.mockResolvedValue([]);
    mockRedis.get.mockResolvedValue(null);
    mockRedis.set.mockResolvedValue("OK");
    mockGetUserCacheVersion.mockResolvedValue(0);
  });

  it("returns 401 unauthenticated and 404 when user missing", async () => {
    mockAuth.mockResolvedValueOnce({ userId: null });
    const unauth = await getOverview(
      new Request(`http://localhost/api/dashboard/overview?date=${today}`) as any,
    );
    expect(unauth.status).toBe(401);

    mockPrisma.user.findUnique.mockResolvedValueOnce(null);
    const missing = await getOverview(
      new Request(`http://localhost/api/dashboard/overview?date=${today}`) as any,
    );
    expect(missing.status).toBe(404);
  });

  it("orders today's meals breakfast, lunch, snack, dinner", async () => {
    mockPrisma.mealEntry.findMany
      .mockResolvedValueOnce([
        entry({
          id: "dinner",
          title: "Dinner bowl",
          slot: "dinner",
          timestamp: new Date(`${today}T19:30:00.000Z`),
        }),
        entry({
          id: "snack",
          title: "Snack",
          slot: "snack",
          timestamp: new Date(`${today}T16:00:00.000Z`),
        }),
        entry({
          id: "lunch",
          title: "Lunch",
          slot: "lunch",
          timestamp: new Date(`${today}T12:30:00.000Z`),
        }),
        entry({
          id: "breakfast",
          title: "Breakfast",
          slot: "breakfast",
          timestamp: new Date(`${today}T08:00:00.000Z`),
        }),
      ])
      .mockResolvedValueOnce([{ date: today }]);

    const res = await getOverview(
      new Request(`http://localhost/api/dashboard/overview?date=${today}`) as any,
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.todayMeals.map((meal: { type: string }) => meal.type)).toEqual([
      "Breakfast",
      "Lunch",
      "Snack",
      "Dinner",
    ]);
  });

  it("rejects invalid date", async () => {
    const res = await getOverview(
      new Request("http://localhost/api/dashboard/overview?date=24-12-2026") as any,
    );
    expect(res.status).toBe(400);
  });

  it("aggregates today's MealEntry rows, weekly data, targets, and streak", async () => {
    mockPrisma.mealEntry.findMany
      .mockResolvedValueOnce([
        entry({ id: "yesterday", date: yesterday, title: "Yesterday meal" }),
        entry({ id: "e1", title: "Oats", slot: "breakfast" }),
        entry({
          id: "e2",
          title: "Chicken salad",
          slot: "lunch",
          timestamp: new Date(`${today}T13:00:00.000Z`),
          macros: { calories: 500, protein: 40, carbs: 20, fat: 20 },
          completed: false,
        }),
      ])
      .mockResolvedValueOnce([{ date: today }, { date: yesterday }]);

    const res = await getOverview(
      new Request(`http://localhost/api/dashboard/overview?date=${today}`) as any,
    );
    expect(res.status).toBe(200);
    const json = await res.json();

    expect(json.todayMeals).toHaveLength(2);
    expect(json.todayMeals[0]).toMatchObject({
      id: "e1",
      name: "Oats",
      type: "Breakfast",
      calories: 300,
      completed: true,
    });
    expect(json.todayMeals[1]).toMatchObject({
      id: "e2",
      name: "Chicken salad",
      type: "Lunch",
      calories: 500,
      completed: false,
    });

    expect(json.weeklyData).toHaveLength(7);
    const todayRow = json.weeklyData.find(
      (row: { date: string }) => row.date === today,
    );
    expect(todayRow).toMatchObject({ caloriesConsumed: 300, weight: null });

    expect(json.stats.totalCaloriesToday).toBe(300);
    expect(json.stats.caloriesConsumedToday).toBe(300);
    expect(json.stats.plannedCaloriesToday).toBe(500);
    expect(json.stats.mealCompletionRate).toBe(50);
    expect(json.user.profileComplete).toBe(true);
    expect(json.stats.targets.calories).toBeGreaterThan(0);
    expect(json.stats.caloriesRemaining).toBe(
      json.stats.targets.calories - 300,
    );
    expect(json.stats.streakDays).toBe(2);
    expect(json.exercise).toEqual({
      planId: null,
      planName: null,
      planProgress: 0,
      activities: [],
      items: [],
    });
    expect(mockRedis.set).toHaveBeenCalledWith(
      expect.any(String),
      expect.any(Object),
      { ex: 60 * 60 },
    );
  });

  it("returns cached overview without querying MealEntry", async () => {
    const cached = {
      todayMeals: [],
      weeklyData: [],
      stats: { targets: { calories: 2000, protein: 150, carbs: 250, fat: 65 } },
    };
    mockRedis.get.mockResolvedValueOnce(cached);
    const res = await getOverview(
      new Request(`http://localhost/api/dashboard/overview?date=${today}`) as any,
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(cached);
    expect(mockPrisma.mealEntry.findMany).not.toHaveBeenCalled();
  });

  it("returns today's exercises and plan progress for the selected day", async () => {
    mockPrisma.exercisePlan.findMany.mockResolvedValueOnce([
      {
        id: "plan-1",
        name: "Half Marathon",
        isActive: true,
        items: [
          {
            id: "ex-1",
            planId: "plan-1",
            dayOfWeek: 5,
            order: 0,
            name: "Long Run",
            category: "cardio",
            muscleGroup: null,
            sets: null,
            reps: null,
            durationMinutes: 35,
            calories: 320,
            notes: null,
            completions: [
              {
                date: "2026-12-26",
                completedAt: new Date("2026-12-26T09:00:00.000Z"),
              },
            ],
            createdAt: new Date("2026-12-20T08:00:00.000Z"),
            updatedAt: new Date("2026-12-20T08:00:00.000Z"),
          },
          {
            id: "ex-2",
            planId: "plan-1",
            dayOfWeek: 5,
            order: 1,
            name: "Stretch",
            category: "flexibility",
            muscleGroup: null,
            sets: null,
            reps: null,
            durationMinutes: 10,
            calories: null,
            notes: null,
            completions: [],
            createdAt: new Date("2026-12-20T08:00:00.000Z"),
            updatedAt: new Date("2026-12-20T08:00:00.000Z"),
          },
          {
            id: "ex-3",
            planId: "plan-1",
            dayOfWeek: 0,
            order: 0,
            name: "Easy Run",
            category: "cardio",
            muscleGroup: null,
            sets: null,
            reps: null,
            durationMinutes: 20,
            calories: 180,
            notes: null,
            completions: [],
            createdAt: new Date("2026-12-20T08:00:00.000Z"),
            updatedAt: new Date("2026-12-20T08:00:00.000Z"),
          },
        ],
      },
    ]);

    // 2026-12-26 is a Saturday (Monday-based dayOfWeek = 5).
    const res = await getOverview(
      new Request(
        "http://localhost/api/dashboard/overview?date=2026-12-26",
      ) as any,
    );
    expect(res.status).toBe(200);
    const json = await res.json();

    expect(mockPrisma.exercisePlan.findMany).toHaveBeenCalledWith({
      where: { userId: "user-1" },
      include: {
        items: {
          orderBy: [{ dayOfWeek: "asc" }, { order: "asc" }],
          include: {
            completions: {
              where: {
                date: { gte: "2026-12-21", lte: "2026-12-27" },
              },
              select: { date: true, completedAt: true },
            },
          },
        },
      },
      orderBy: [{ isActive: "desc" }, { createdAt: "asc" }],
    });
    expect(json.exercise).toMatchObject({
      planId: "plan-1",
      planName: "Half Marathon",
      planProgress: 33,
    });
    expect(json.exercise.items.map((item: any) => item.name)).toEqual([
      "Long Run",
      "Stretch",
    ]);
    expect(json.exercise.items[0]).toMatchObject({
      id: "ex-1",
      completed: true,
      durationMinutes: 35,
      completedAt: "2026-12-26T09:00:00.000Z",
      completedDates: ["2026-12-26"],
    });
  });

  it("returns logged activities for the selected day", async () => {
    mockPrisma.exerciseActivity.findMany.mockResolvedValueOnce([
      {
        id: "activity-1",
        userId: "user-1",
        date: "2026-12-26",
        title: "Morning Run",
        durationMinutes: 35,
        intensity: "moderate",
        replacesPlan: true,
        visualDataUrl: "data:image/jpeg;base64,AQID",
        createdAt: new Date("2026-12-26T07:30:00.000Z"),
        updatedAt: new Date("2026-12-26T07:30:00.000Z"),
      },
    ]);

    const res = await getOverview(
      new Request(
        "http://localhost/api/dashboard/overview?date=2026-12-26",
      ) as any,
    );
    expect(res.status).toBe(200);
    const json = await res.json();

    expect(mockPrisma.exerciseActivity.findMany).toHaveBeenCalledWith({
      where: { userId: "user-1", date: "2026-12-26" },
      orderBy: [{ createdAt: "asc" }],
    });
    expect(json.exercise.activities).toEqual([
      {
        id: "activity-1",
        date: "2026-12-26",
        title: "Morning Run",
        durationMinutes: 35,
        intensity: "moderate",
        replacesPlan: true,
        visualDataUrl: "data:image/jpeg;base64,AQID",
        createdAt: "2026-12-26T07:30:00.000Z",
        updatedAt: "2026-12-26T07:30:00.000Z",
      },
    ]);
  });

  it("merges items from inactive plans into the selected day and combined progress", async () => {
    const item = (overrides: Record<string, unknown>) => ({
      order: 0,
      category: "strength",
      muscleGroup: "Abs",
      sets: 3,
      reps: 10,
      durationMinutes: 4,
      calories: null,
      notes: null,
      completions: [],
      createdAt: new Date("2026-12-29T08:00:00.000Z"),
      updatedAt: new Date("2026-12-29T08:00:00.000Z"),
      ...overrides,
    });
    mockPrisma.exercisePlan.findMany.mockResolvedValueOnce([
      {
        id: "plan-active",
        name: "Full Body Strength",
        isActive: true,
        items: [
          item({
            id: "active-mon",
            planId: "plan-active",
            dayOfWeek: 0,
            name: "Barbell Full Squat",
            completions: [
              {
                date: "2026-12-28",
                completedAt: new Date("2026-12-28T09:00:00.000Z"),
              },
            ],
          }),
        ],
      },
      {
        id: "plan-core",
        name: "Core & Abs",
        isActive: false,
        items: [
          item({
            id: "core-1",
            planId: "plan-core",
            dayOfWeek: 1,
            order: 0,
            name: "Dead Bug",
          }),
          item({
            id: "core-2",
            planId: "plan-core",
            dayOfWeek: 1,
            order: 1,
            name: "Crunch (Hands Overhead)",
            completions: [
              {
                date: "2026-12-29",
                completedAt: new Date("2026-12-29T09:00:00.000Z"),
              },
            ],
          }),
          item({
            id: "core-3",
            planId: "plan-core",
            dayOfWeek: 1,
            order: 2,
            name: "Air Bike",
          }),
        ],
      },
    ]);

    // 2026-12-29 is a Tuesday (Monday-based dayOfWeek = 1).
    const res = await getOverview(
      new Request(
        "http://localhost/api/dashboard/overview?date=2026-12-29",
      ) as any,
    );
    expect(res.status).toBe(200);
    const json = await res.json();

    expect(json.exercise).toMatchObject({
      planId: "plan-active",
      planName: "All plans",
      planProgress: 50,
    });
    expect(json.exercise.items.map((entry: any) => entry.name)).toEqual([
      "Dead Bug",
      "Crunch (Hands Overhead)",
      "Air Bike",
    ]);
    expect(json.exercise.items.map((entry: any) => entry.planId)).toEqual([
      "plan-core",
      "plan-core",
      "plan-core",
    ]);
    expect(json.exercise.items[1]).toMatchObject({
      id: "core-2",
      completed: true,
      completedDates: ["2026-12-29"],
    });
  });

  it("uses the latest weight log for targets and reports incomplete profiles", async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce({
      ...profile,
      sex: null,
    });
    mockPrisma.progress.findFirst.mockResolvedValueOnce({ weight: 70 });
    const res = await getOverview(
      new Request(`http://localhost/api/dashboard/overview?date=${today}`) as any,
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.user.profileComplete).toBe(false);
    expect(mockPrisma.progress.findFirst).toHaveBeenCalledWith({
      where: { userId: "user-1", weight: { not: null } },
      orderBy: { date: "desc" },
      select: { weight: true },
    });
    expect(json.stats.targets.calories).toBe(
      Math.round(
        ((10 * 70 + 6.25 * 180 - 5 * 30 - 78) * 1.55) * 0.85,
      ),
    );
  });

  it("uses the user's weekStartDay preference for weekly data", async () => {
    const { from } = weekRange(today, 0, 7);
    mockPrisma.user.findUnique.mockResolvedValueOnce({
      ...profile,
      preferences: { weekStartDay: 0, dayCount: 7 },
    });

    const res = await getOverview(
      new Request(`http://localhost/api/dashboard/overview?date=${today}`) as any,
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.weeklyData).toHaveLength(7);
    expect(json.weeklyData[0].date).toBe(from);
  });
});
