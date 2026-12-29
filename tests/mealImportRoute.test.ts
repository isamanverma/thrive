const mockPrisma: Record<string, any> = {
  user: { findUnique: jest.fn() },
  mealEntry: {
    findMany: jest.fn(),
    createManyAndReturn: jest.fn(),
  },
};

jest.mock("../src/lib/prisma", () => ({ prisma: mockPrisma }));

const mockInvalidateUserCache = jest.fn(async (..._args: unknown[]) => undefined);
jest.mock("../src/lib/redis", () => ({
  invalidateUserCache: (...args: unknown[]) =>
    mockInvalidateUserCache(...(args as [string])),
}));

const mockAuth = jest.fn();
jest.mock("@clerk/nextjs/server", () => ({ auth: () => mockAuth() }));

const { POST: importMealsRoute } = require("../src/app/api/meals/import/route");

const DAY_DATES = [
  "2027-01-04",
  "2027-01-05",
  "2027-01-06",
  "2027-01-07",
  "2027-01-08",
  "2027-01-09",
  "2027-01-10",
];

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

const baseMeal = (overrides: Record<string, unknown> = {}) => ({
  date: "2027-01-04",
  timestamp: "2027-01-04T08:00:00.000Z",
  slot: "breakfast",
  title: "Day 1 bowl",
  ingredients: [
    { name: "Greek yogurt", amount: 200, unit: "g", calories: 130 },
  ],
  macros: { calories: 320, protein: 22, carbs: 38, fat: 8 },
  assumptions: [{ label: "Portion", value: "1 bowl", confidence: "medium" }],
  completed: false,
  visualMode: "none",
  ...overrides,
});

const weekMeals = (overrides: Record<string, unknown> = {}) =>
  DAY_DATES.map((date, index) =>
    baseMeal({
      date,
      timestamp: `${date}T08:00:00.000Z`,
      title: `Day ${index + 1} bowl`,
      ...overrides,
    }),
  );

const entryRow = (overrides: Record<string, unknown> = {}) => ({
  id: "entry-1",
  userId: "user-1",
  date: "2027-01-04",
  timestamp: new Date("2027-01-04T08:00:00.000Z"),
  slot: "breakfast",
  title: "Day 1 bowl",
  ingredients: [{ name: "Greek yogurt", amount: 200, unit: "g", calories: 130 }],
  macros: { calories: 320, protein: 22, carbs: 38, fat: 8 },
  assumptions: [{ label: "Portion", value: "1 bowl", confidence: "medium" }],
  visualUrl: null,
  visualMode: "none",
  chatNote: null,
  transcript: null,
  completed: false,
  sourceEntryId: null,
  reviewedAt: null,
  createdAt: new Date("2027-01-04T08:00:00.000Z"),
  updatedAt: new Date("2027-01-04T08:00:00.000Z"),
  ...overrides,
});

function jsonRequest(body: unknown) {
  return new Request("http://localhost/api/meals/import", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  }) as any;
}

describe("POST /api/meals/import", () => {
  let nextId = 0;

  beforeEach(() => {
    jest.clearAllMocks();
    nextId = 0;
    mockAuth.mockResolvedValue({ userId: "test-user" });
    mockPrisma.user.findUnique.mockResolvedValue(profile);
    mockPrisma.mealEntry.findMany.mockResolvedValue([]);
    mockPrisma.mealEntry.createManyAndReturn.mockImplementation(
      async ({ data }: any) =>
        data.map((item: Record<string, unknown>) =>
          entryRow({
            ...item,
            id: `entry-${++nextId}`,
            userId: "user-1",
          }),
        ),
    );
    mockInvalidateUserCache.mockResolvedValue(undefined);
  });

  it("returns 401 when unauthenticated", async () => {
    mockAuth.mockResolvedValueOnce({ userId: null });
    const res = await importMealsRoute(jsonRequest({ meals: weekMeals() }));
    expect(res.status).toBe(401);
  });

  it("returns 404 when the DB user is missing", async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce(null);
    const res = await importMealsRoute(jsonRequest({ meals: weekMeals() }));
    expect(res.status).toBe(404);
  });

  it("rejects malformed bodies and over-limit arrays", async () => {
    const badJson = await importMealsRoute(jsonRequest("{bad"));
    expect(badJson.status).toBe(400);

    const notArray = await importMealsRoute(jsonRequest({ meals: "nope" }));
    expect(notArray.status).toBe(400);

    const empty = await importMealsRoute(jsonRequest({ meals: [] }));
    expect(empty.status).toBe(400);

    const tooMany = await importMealsRoute(
      jsonRequest({
        meals: Array.from({ length: 29 }, (_, index) =>
          baseMeal({
            date: DAY_DATES[index % 7],
            slot: ["breakfast", "lunch", "snack", "dinner"][index % 4],
            title: `Meal ${index}`,
          }),
        ),
      }),
    );
    expect(tooMany.status).toBe(400);
    expect((await tooMany.json()).error).toMatch(/at most 28 meals/);
  });

  it("wraps invalid meal validation with the meal index", async () => {
    const meals = weekMeals();
    meals[1] = baseMeal({ date: DAY_DATES[1], title: "" });
    const res = await importMealsRoute(jsonRequest({ meals }));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toMatch(/^Meal 2: /);
    expect(mockPrisma.mealEntry.findMany).not.toHaveBeenCalled();
    expect(mockPrisma.mealEntry.createManyAndReturn).not.toHaveBeenCalled();
  });

  it("enforces the import schema's assumption and ingredient checks", async () => {
    const noAssumptions = weekMeals();
    noAssumptions[0] = baseMeal({ date: DAY_DATES[0], assumptions: [] });
    const res = await importMealsRoute(
      jsonRequest({ meals: noAssumptions }),
    );
    expect(res.status).toBe(400);
    expect((await res.json()).error).toMatch(
      /Meal 1: assumptions must contain 1 to 3 items/,
    );

    const missingCalories = weekMeals();
    missingCalories[2] = baseMeal({
      date: DAY_DATES[2],
      ingredients: [{ name: "Oats", amount: 50, unit: "g" }],
    });
    const res2 = await importMealsRoute(
      jsonRequest({ meals: missingCalories }),
    );
    expect(res2.status).toBe(400);
    expect((await res2.json()).error).toMatch(
      /Meal 3: every ingredient needs a numeric calories value/,
    );
  });

  it("rejects duplicate slots and non-1/7-day or non-consecutive ranges", async () => {
    const duplicate = weekMeals();
    duplicate.push(
      baseMeal({
        date: DAY_DATES[0],
        slot: "breakfast",
        title: "Second breakfast",
      }),
    );
    const dupRes = await importMealsRoute(jsonRequest({ meals: duplicate }));
    expect(dupRes.status).toBe(400);
    expect((await dupRes.json()).error).toMatch(/Duplicate breakfast slot/);

    const sixDays = weekMeals().slice(0, 6);
    const sixRes = await importMealsRoute(jsonRequest({ meals: sixDays }));
    expect(sixRes.status).toBe(400);
    expect((await sixRes.json()).error).toMatch(
      /either 1 day or 7 consecutive days/,
    );

    const twoDays = weekMeals().slice(0, 2);
    const twoRes = await importMealsRoute(jsonRequest({ meals: twoDays }));
    expect(twoRes.status).toBe(400);
    expect((await twoRes.json()).error).toMatch(
      /either 1 day or 7 consecutive days/,
    );

    const gapped = weekMeals();
    gapped[6] = baseMeal({ date: "2027-01-11", slot: "breakfast" });
    const gapRes = await importMealsRoute(jsonRequest({ meals: gapped }));
    expect(gapRes.status).toBe(400);
    expect((await gapRes.json()).error).toMatch(
      /either 1 day or 7 consecutive days/,
    );
  });

  it("accepts a 1-day import", async () => {
    const res = await importMealsRoute(
      jsonRequest({ meals: [baseMeal({ date: "2027-01-07" })] }),
    );
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.skipped).toBe(0);
    expect(json.created).toHaveLength(1);
    expect(json.created[0]).toMatchObject({
      date: "2027-01-07",
      completed: false,
      title: "Day 1 bowl",
    });
    expect(mockPrisma.mealEntry.findMany).toHaveBeenCalledWith({
      where: {
        userId: "user-1",
        date: { gte: "2027-01-07", lte: "2027-01-07" },
      },
      select: { date: true, slot: true, title: true },
    });
    expect(
      mockPrisma.mealEntry.createManyAndReturn.mock.calls[0][0].data,
    ).toHaveLength(1);
  });

  it("creates 7-day imported meals as planned and invalidates cache", async () => {
    const meals = weekMeals();
    meals[0] = { ...meals[0], completed: true, visualMode: "photo" };
    const res = await importMealsRoute(jsonRequest({ meals }));
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.skipped).toBe(0);
    expect(json.created).toHaveLength(7);
    expect(json.created[0]).toMatchObject({
      id: "entry-1",
      title: "Day 1 bowl",
      completed: false,
      date: "2027-01-04",
    });

    expect(mockPrisma.mealEntry.findMany).toHaveBeenCalledWith({
      where: {
        userId: "user-1",
        date: { gte: "2027-01-04", lte: "2027-01-10" },
      },
      select: { date: true, slot: true, title: true },
    });
    const createRows =
      mockPrisma.mealEntry.createManyAndReturn.mock.calls[0][0].data;
    expect(createRows).toHaveLength(7);
    expect(createRows[0]).toMatchObject({
      userId: "user-1",
      date: "2027-01-04",
      slot: "breakfast",
      title: "Day 1 bowl",
      completed: false,
      visualMode: "none",
      sourceEntryId: null,
      chatNote: null,
    });
    expect(createRows[0].timestamp).toEqual(
      new Date("2027-01-04T08:00:00.000Z"),
    );
    expect(mockInvalidateUserCache).toHaveBeenCalledWith("user-1");
  });

  it("skips existing duplicates and still creates the rest", async () => {
    mockPrisma.mealEntry.findMany.mockResolvedValue([
      { date: "2027-01-04", slot: "breakfast", title: "  day 1 bowl " },
    ]);
    const res = await importMealsRoute(jsonRequest({ meals: weekMeals() }));
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.skipped).toBe(1);
    expect(json.created).toHaveLength(6);
    expect(mockPrisma.mealEntry.createManyAndReturn).toHaveBeenCalledTimes(1);
    expect(
      mockPrisma.mealEntry.createManyAndReturn.mock.calls[0][0].data,
    ).toHaveLength(6);
  });

  it("returns 200 with no writes when the whole week already exists", async () => {
    mockPrisma.mealEntry.findMany.mockResolvedValue(
      weekMeals().map((meal) => ({
        date: meal.date,
        slot: meal.slot,
        title: meal.title,
      })),
    );
    const res = await importMealsRoute(jsonRequest({ meals: weekMeals() }));
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json).toEqual({ created: [], skipped: 7 });
    expect(mockPrisma.mealEntry.createManyAndReturn).not.toHaveBeenCalled();
    expect(mockInvalidateUserCache).not.toHaveBeenCalled();
  });

  it("returns 500 when the batch create fails", async () => {
    mockPrisma.mealEntry.createManyAndReturn.mockRejectedValueOnce(
      new Error("db down"),
    );
    const res = await importMealsRoute(jsonRequest({ meals: weekMeals() }));
    expect(res.status).toBe(500);
    expect((await res.json()).error).toBe("Failed to import meals");
  });
});
