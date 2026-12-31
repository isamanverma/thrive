import { computeTargets, FALLBACK_TARGETS } from "../src/lib/nutritionTargets";

const mockPrisma: Record<string, any> = {
  user: { findUnique: jest.fn() },
  progress: { findFirst: jest.fn() },
  mealEntry: {
    findMany: jest.fn(),
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    deleteMany: jest.fn(),
  },
};

jest.mock("../src/lib/prisma", () => ({ prisma: mockPrisma }));

const mockRedis = {
  get: jest.fn(),
  set: jest.fn(),
};
const mockGetUserCacheVersion = jest.fn(async () => 0);
const mockInvalidateUserCache = jest.fn(async () => undefined);

jest.mock("../src/lib/redis", () => ({
  redis: mockRedis,
  cacheGet: (...args: unknown[]) => mockRedis.get(...(args as [])),
  cacheSet: (...args: unknown[]) => mockRedis.set(...(args as [])),
  getUserCacheVersion: (...args: unknown[]) =>
    mockGetUserCacheVersion(...(args as [])),
  invalidateUserCache: (...args: unknown[]) =>
    mockInvalidateUserCache(...(args as [])),
}));

const mockAuth = jest.fn();
jest.mock("@clerk/nextjs/server", () => ({
  auth: () => mockAuth(),
}));

const mockResolveMealVisualUrl = jest.fn();
jest.mock("../src/lib/mealVisual", () => ({
  resolveMealVisualUrl: (...args: unknown[]) =>
    mockResolveMealVisualUrl(...args),
}));

const {
  GET: listMeals,
  POST: createMeal,
} = require("../src/app/api/meals/route");
const {
  GET: getMeal,
  PATCH: patchMeal,
  DELETE: deleteMeal,
} = require("../src/app/api/meals/[id]/route");
const {
  POST: duplicateMealRoute,
} = require("../src/app/api/meals/[id]/duplicate/route");
const {
  POST: resolveMealVisualRoute,
} = require("../src/app/api/meals/[id]/visual/route");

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

const entryRow = (overrides: Record<string, unknown> = {}) => ({
  id: "entry-1",
  userId: "user-1",
  date: "2026-12-24",
  timestamp: new Date("2026-12-24T08:15:00.000Z"),
  slot: "breakfast",
  title: "Oats with banana",
  ingredients: [{ name: "oats", amount: 40, unit: "g", calories: 150 }],
  macros: { calories: 410, protein: 18, carbs: 62, fat: 10 },
  assumptions: [{ label: "ghee", value: "1 tsp", confidence: "low" }],
  visualUrl: null,
  visualMode: "none",
  chatNote: "oat bowl",
  transcript: null,
  completed: true,
  sourceEntryId: null,
  createdAt: new Date("2026-12-24T08:15:00.000Z"),
  updatedAt: new Date("2026-12-24T08:15:00.000Z"),
  ...overrides,
});

const validDraft = () => ({
  date: "2026-12-24",
  timestamp: "2026-12-24T08:15:00.000Z",
  slot: "breakfast",
  title: "Eggs and toast",
  ingredients: [
    { name: "eggs", amount: 2, unit: "piece", calories: 140 },
    { name: "sourdough toast", amount: 1, unit: "slice", calories: 120 },
  ],
  macros: { calories: 295, protein: 16, carbs: 24, fat: 14 },
  assumptions: [{ label: "butter", value: "1 tsp", confidence: "medium" }],
});

describe("computeTargets", () => {
  it("computes male BMR, activity factor, and lose-weight adjustment", () => {
    const targets = computeTargets(profile);
    // BMR 1780 * 1.55 = 2759; * 0.85 = 2345.15 -> 2345
    expect(targets.calories).toBe(2345);
    expect(targets.protein).toBe(176);
    expect(targets.carbs).toBe(235);
    expect(targets.fat).toBe(78);
  });

  it("computes female BMR and lightly active maintenance", () => {
    const targets = computeTargets({
      age: 25,
      weight: 60,
      height: 165,
      sex: "female",
      activityLevel: "Lightly Active",
      goals: null,
    });
    // BMR 1345.25 * 1.375 = 1849.7 -> 1850
    expect(targets.calories).toBe(1850);
    expect(targets.protein).toBe(139);
    expect(targets.carbs).toBe(185);
    expect(targets.fat).toBe(62);
  });

  it("applies build-muscle gain adjustment", () => {
    const base = computeTargets({ ...profile, goals: null });
    const gain = computeTargets({ ...profile, goals: "Build Muscle" });
    expect(gain.calories).toBe(Math.round(base.calories * 1.1));
  });

  it("uses average sex constant when sex is missing", () => {
    const targets = computeTargets({ ...profile, sex: null });
    expect(targets.calories).toBe(Math.round(((10 * 80 + 6.25 * 180 - 5 * 30 - 78) * 1.55) * 0.85));
  });

  it("falls back when profile inputs are missing", () => {
    expect(computeTargets({})).toEqual(FALLBACK_TARGETS);
    expect(computeTargets({ age: 30, weight: 0, height: 180 })).toEqual(
      FALLBACK_TARGETS,
    );
  });
});

describe("GET /api/meals", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAuth.mockResolvedValue({ userId: "test-user" });
    mockPrisma.user.findUnique.mockResolvedValue(profile);
    mockPrisma.progress.findFirst.mockResolvedValue(null);
    mockPrisma.mealEntry.findMany.mockResolvedValue([entryRow()]);
    mockRedis.get.mockResolvedValue(null);
    mockRedis.set.mockResolvedValue("OK");
    mockGetUserCacheVersion.mockResolvedValue(0);
    mockInvalidateUserCache.mockResolvedValue(undefined);
  });

  it("returns 401 when unauthenticated", async () => {
    mockAuth.mockResolvedValueOnce({ userId: null });
    const res = await listMeals(
      new Request("http://localhost/api/meals?from=2026-12-24&to=2026-12-24") as any,
    );
    expect(res.status).toBe(401);
  });

  it("returns 404 when the DB user is missing", async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce(null);
    const res = await listMeals(
      new Request("http://localhost/api/meals?from=2026-12-24&to=2026-12-24") as any,
    );
    expect(res.status).toBe(404);
  });

  it("rejects partial or invalid date ranges", async () => {
    const partial = await listMeals(
      new Request("http://localhost/api/meals?from=2026-12-24") as any,
    );
    expect(partial.status).toBe(400);

    const invalid = await listMeals(
      new Request("http://localhost/api/meals?from=2026-02-31&to=2026-12-24") as any,
    );
    expect(invalid.status).toBe(400);
  });

  it("returns entries, targets, and daily totals and caches the response", async () => {
    const res = await listMeals(
      new Request("http://localhost/api/meals?from=2026-12-24&to=2026-12-24") as any,
    );
    expect(res.status).toBe(200);
    const json = await res.json();

    expect(json.entries).toHaveLength(1);
    expect(json.entries[0]).toMatchObject({
      id: "entry-1",
      date: "2026-12-24",
      slot: "breakfast",
      completed: true,
      timestamp: "2026-12-24T08:15:00.000Z",
    });
    expect(json.entries[0]).not.toHaveProperty("userId");
    expect(json.targets.calories).toBe(2345);
    expect(json.dailyTotals["2026-12-24"]).toEqual({
      calories: 410,
      protein: 18,
      carbs: 62,
      fat: 10,
    });
    expect(mockPrisma.mealEntry.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          userId: "user-1",
          date: { gte: "2026-12-24", lte: "2026-12-24" },
        },
      }),
    );
    expect(mockRedis.set).toHaveBeenCalledWith(
      expect.any(String),
      expect.any(Object),
      { ex: 60 * 60 },
    );
  });

  it("uses the latest weight log for targets and excludes planned meals from daily totals", async () => {
    mockPrisma.progress.findFirst.mockResolvedValueOnce({ weight: 70 });
    mockPrisma.mealEntry.findMany.mockResolvedValueOnce([
      entryRow(),
      entryRow({
        id: "planned-1",
        completed: false,
        macros: { calories: 600, protein: 30, carbs: 60, fat: 20 },
      }),
    ]);
    const res = await listMeals(
      new Request("http://localhost/api/meals?from=2026-12-24&to=2026-12-24") as any,
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.entries).toHaveLength(2);
    expect(json.dailyTotals["2026-12-24"]).toEqual({
      calories: 410,
      protein: 18,
      carbs: 62,
      fat: 10,
    });
    const expected = computeTargets({ ...profile, weight: 70 });
    expect(json.targets).toEqual(expected);
    expect(mockPrisma.progress.findFirst).toHaveBeenCalledWith({
      where: { userId: "user-1", weight: { not: null } },
      orderBy: { date: "desc" },
      select: { weight: true },
    });
  });

  it("returns cached data without querying Prisma", async () => {
    const cached = {
      entries: [],
      targets: { calories: 2000, protein: 150, carbs: 250, fat: 65 },
      dailyTotals: {},
    };
    mockRedis.get.mockResolvedValueOnce(cached);
    const res = await listMeals(
      new Request("http://localhost/api/meals?from=2026-12-24&to=2026-12-24") as any,
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(cached);
    expect(mockPrisma.mealEntry.findMany).not.toHaveBeenCalled();
  });

  it("defaults to the last 7 days when from/to are omitted", async () => {
    const res = await listMeals(
      new Request("http://localhost/api/meals") as any,
    );
    expect(res.status).toBe(200);
    const where = mockPrisma.mealEntry.findMany.mock.calls[0][0].where;
    expect(where.date.gte <= where.date.lte).toBe(true);
  });
});

describe("POST /api/meals", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAuth.mockResolvedValue({ userId: "test-user" });
    mockPrisma.user.findUnique.mockResolvedValue(profile);
    mockPrisma.mealEntry.create.mockImplementation(async ({ data }: any) =>
      entryRow({ ...data, id: "entry-new" }),
    );
    mockInvalidateUserCache.mockResolvedValue(undefined);
  });

  it("returns 401 when unauthenticated", async () => {
    mockAuth.mockResolvedValueOnce({ userId: null });
    const res = await createMeal(
      new Request("http://localhost/api/meals", {
        method: "POST",
        body: JSON.stringify(validDraft()),
      }) as any,
    );
    expect(res.status).toBe(401);
  });

  it("rejects invalid body, date, and missing ingredients", async () => {
    const badJson = await createMeal(
      new Request("http://localhost/api/meals", {
        method: "POST",
        body: "{bad",
      }) as any,
    );
    expect(badJson.status).toBe(400);

    const badDate = await createMeal(
      new Request("http://localhost/api/meals", {
        method: "POST",
        body: JSON.stringify({ ...validDraft(), date: "24-12-2026" }),
      }) as any,
    );
    expect(badDate.status).toBe(400);

    const noIngredients = await createMeal(
      new Request("http://localhost/api/meals", {
        method: "POST",
        body: JSON.stringify({ ...validDraft(), ingredients: [] }),
      }) as any,
    );
    expect(noIngredients.status).toBe(400);
  });

  it("rejects sourceEntryId values that are not owned by the user", async () => {
    mockPrisma.mealEntry.findFirst.mockResolvedValueOnce(null);
    const res = await createMeal(
      new Request("http://localhost/api/meals", {
        method: "POST",
        body: JSON.stringify({ ...validDraft(), sourceEntryId: "other-entry" }),
      }) as any,
    );
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe(
      "sourceEntryId must reference one of your meals",
    );
    expect(mockPrisma.mealEntry.create).not.toHaveBeenCalled();
  });

  it("creates an entry, returns 201 with view shape, and invalidates user cache", async () => {
    const res = await createMeal(
      new Request("http://localhost/api/meals", {
        method: "POST",
        body: JSON.stringify(validDraft()),
      }) as any,
    );
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json).toMatchObject({
      id: "entry-new",
      date: "2026-12-24",
      slot: "breakfast",
      title: "Eggs and toast",
      completed: true,
    });
    expect(json.macros).toEqual({ calories: 295, protein: 16, carbs: 24, fat: 14 });
    expect(mockInvalidateUserCache).toHaveBeenCalledWith("user-1");
  });
});

describe("/api/meals/[id]", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAuth.mockResolvedValue({ userId: "test-user" });
    mockPrisma.user.findUnique.mockResolvedValue(profile);
    mockPrisma.mealEntry.findFirst.mockResolvedValue(entryRow());
    mockPrisma.mealEntry.update.mockImplementation(async ({ data }: any) =>
      entryRow(data),
    );
    mockPrisma.mealEntry.deleteMany.mockResolvedValue({ count: 1 });
    mockInvalidateUserCache.mockResolvedValue(undefined);
  });

  it("GET returns 404 when missing and 200 when owned", async () => {
    mockPrisma.mealEntry.findFirst.mockResolvedValueOnce(null);
    const missing = await getMeal(
      new Request("http://localhost/api/meals/missing") as any,
      { params: Promise.resolve({ id: "missing" }) },
    );
    expect(missing.status).toBe(404);

    const found = await getMeal(
      new Request("http://localhost/api/meals/entry-1") as any,
      { params: Promise.resolve({ id: "entry-1" }) },
    );
    expect(found.status).toBe(200);
    expect((await found.json()).id).toBe("entry-1");
    expect(mockPrisma.mealEntry.findFirst).toHaveBeenLastCalledWith({
      where: { id: "entry-1", userId: "user-1" },
    });
  });

  it("PATCH updates completed, returns the entry, and invalidates cache", async () => {
    const res = await patchMeal(
      new Request("http://localhost/api/meals/entry-1", {
        method: "PATCH",
        body: JSON.stringify({ completed: false }),
      }) as any,
      { params: Promise.resolve({ id: "entry-1" }) },
    );
    expect(res.status).toBe(200);
    expect((await res.json()).completed).toBe(false);
    expect(mockPrisma.mealEntry.update).toHaveBeenCalledWith({
      where: { id: "entry-1", userId: "user-1" },
      data: { completed: false },
    });
    expect(mockInvalidateUserCache).toHaveBeenCalledWith("user-1");
  });

  it("PATCH rejects empty/invalid updates and missing entries", async () => {
    const empty = await patchMeal(
      new Request("http://localhost/api/meals/entry-1", {
        method: "PATCH",
        body: JSON.stringify({ unknown: true }),
      }) as any,
      { params: Promise.resolve({ id: "entry-1" }) },
    );
    expect(empty.status).toBe(400);

    const invalid = await patchMeal(
      new Request("http://localhost/api/meals/entry-1", {
        method: "PATCH",
        body: JSON.stringify({ completed: "yes" }),
      }) as any,
      { params: Promise.resolve({ id: "entry-1" }) },
    );
    expect(invalid.status).toBe(400);

    mockPrisma.mealEntry.findFirst.mockResolvedValueOnce(null);
    const missing = await patchMeal(
      new Request("http://localhost/api/meals/missing", {
        method: "PATCH",
        body: JSON.stringify({ completed: false }),
      }) as any,
      { params: Promise.resolve({ id: "missing" }) },
    );
    expect(missing.status).toBe(404);
  });

  it("PATCH validates sourceEntryId ownership and rejects self references", async () => {
    const self = await patchMeal(
      new Request("http://localhost/api/meals/entry-1", {
        method: "PATCH",
        body: JSON.stringify({ sourceEntryId: "entry-1" }),
      }) as any,
      { params: Promise.resolve({ id: "entry-1" }) },
    );
    expect(self.status).toBe(400);
    expect((await self.json()).error).toBe(
      "sourceEntryId cannot reference the same meal",
    );

    mockPrisma.mealEntry.findFirst
      .mockResolvedValueOnce(entryRow())
      .mockResolvedValueOnce(null);
    const missing = await patchMeal(
      new Request("http://localhost/api/meals/entry-1", {
        method: "PATCH",
        body: JSON.stringify({ sourceEntryId: "other-entry" }),
      }) as any,
      { params: Promise.resolve({ id: "entry-1" }) },
    );
    expect(missing.status).toBe(400);
    expect((await missing.json()).error).toBe(
      "sourceEntryId must reference one of your meals",
    );
    expect(mockPrisma.mealEntry.update).not.toHaveBeenCalled();
  });

  it("PATCH allows keeping an unchanged sourceEntryId whose source was deleted", async () => {
    mockPrisma.mealEntry.findFirst.mockResolvedValueOnce(
      entryRow({ sourceEntryId: "deleted-source" }),
    );
    const res = await patchMeal(
      new Request("http://localhost/api/meals/entry-1", {
        method: "PATCH",
        body: JSON.stringify({
          title: "Renamed duplicate",
          sourceEntryId: "deleted-source",
        }),
      }) as any,
      { params: Promise.resolve({ id: "entry-1" }) },
    );
    expect(res.status).toBe(200);
    expect(mockPrisma.mealEntry.findFirst).toHaveBeenCalledTimes(1);
    expect(mockPrisma.mealEntry.update).toHaveBeenCalledWith({
      where: { id: "entry-1", userId: "user-1" },
      data: { title: "Renamed duplicate", sourceEntryId: "deleted-source" },
    });
  });

  it("PATCH can clear nullable JSON fields and update macros/ingredients", async () => {
    const res = await patchMeal(
      new Request("http://localhost/api/meals/entry-1", {
        method: "PATCH",
        body: JSON.stringify({
          assumptions: null,
          transcript: null,
          macros: { calories: 300, protein: 20, carbs: 30, fat: 10 },
          ingredients: [{ name: "oats", amount: 45, unit: "g" }],
        }),
      }) as any,
      { params: Promise.resolve({ id: "entry-1" }) },
    );
    expect(res.status).toBe(200);
    const data = mockPrisma.mealEntry.update.mock.calls[0][0].data;
    expect(data.macros).toEqual({
      calories: 300,
      protein: 20,
      carbs: 30,
      fat: 10,
    });
    expect(data.assumptions).toBeDefined();
    expect(data.transcript).toBeDefined();
  });

  it("DELETE returns 404 when missing and success when deleted", async () => {
    mockPrisma.mealEntry.deleteMany.mockResolvedValueOnce({ count: 0 });
    const missing = await deleteMeal(
      new Request("http://localhost/api/meals/missing", { method: "DELETE" }) as any,
      { params: Promise.resolve({ id: "missing" }) },
    );
    expect(missing.status).toBe(404);

    const deleted = await deleteMeal(
      new Request("http://localhost/api/meals/entry-1", { method: "DELETE" }) as any,
      { params: Promise.resolve({ id: "entry-1" }) },
    );
    expect(deleted.status).toBe(200);
    expect(await deleted.json()).toEqual({ success: true });
    expect(mockInvalidateUserCache).toHaveBeenCalledWith("user-1");
  });
});

describe("POST /api/meals/[id]/duplicate", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAuth.mockResolvedValue({ userId: "test-user" });
    mockPrisma.user.findUnique.mockResolvedValue(profile);
    mockPrisma.mealEntry.findFirst.mockResolvedValue(entryRow());
    mockPrisma.mealEntry.create.mockImplementation(async ({ data }: any) =>
      entryRow({ ...data, id: "entry-copy" }),
    );
    mockInvalidateUserCache.mockResolvedValue(undefined);
  });

  it("returns 401 when unauthenticated and 404 when the entry is missing", async () => {
    mockAuth.mockResolvedValueOnce({ userId: null });
    const unauthorized = await duplicateMealRoute(
      new Request("http://localhost/api/meals/entry-1/duplicate", {
        method: "POST",
      }) as any,
      { params: Promise.resolve({ id: "entry-1" }) },
    );
    expect(unauthorized.status).toBe(401);

    mockPrisma.mealEntry.findFirst.mockResolvedValueOnce(null);
    const missing = await duplicateMealRoute(
      new Request("http://localhost/api/meals/missing/duplicate", {
        method: "POST",
      }) as any,
      { params: Promise.resolve({ id: "missing" }) },
    );
    expect(missing.status).toBe(404);
  });

  it("copies the full entry into the same day/slot and invalidates cache", async () => {
    const res = await duplicateMealRoute(
      new Request("http://localhost/api/meals/entry-1/duplicate", {
        method: "POST",
      }) as any,
      { params: Promise.resolve({ id: "entry-1" }) },
    );

    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json).toMatchObject({
      id: "entry-copy",
      date: "2026-12-24",
      slot: "breakfast",
      title: "Oats with banana",
      completed: true,
      sourceEntryId: "entry-1",
      visualUrl: null,
    });
    expect(json.macros).toEqual({
      calories: 410,
      protein: 18,
      carbs: 62,
      fat: 10,
    });
    expect(json.ingredients).toEqual([
      { name: "oats", amount: 40, unit: "g", calories: 150 },
    ]);
    expect(json.assumptions).toEqual([
      { label: "ghee", value: "1 tsp", confidence: "low" },
    ]);

    const data = mockPrisma.mealEntry.create.mock.calls[0][0].data;
    expect(data).toMatchObject({
      userId: "user-1",
      date: "2026-12-24",
      slot: "breakfast",
      title: "Oats with banana",
      completed: true,
      sourceEntryId: "entry-1",
    });
    expect(data.timestamp).toBeInstanceOf(Date);
    expect(data.timestamp.getTime()).toBeGreaterThanOrEqual(
      new Date("2026-12-24T08:15:00.000Z").getTime(),
    );
    expect(data.transcript).toBeUndefined();
    expect(mockInvalidateUserCache).toHaveBeenCalledWith("user-1");
  });
});

describe("POST /api/meals/[id]/visual", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAuth.mockResolvedValue({ userId: "test-user" });
    mockPrisma.user.findUnique.mockResolvedValue(profile);
    mockPrisma.mealEntry.findFirst.mockResolvedValue(entryRow());
    mockPrisma.mealEntry.update.mockImplementation(async ({ data }: any) =>
      entryRow(data),
    );
    mockInvalidateUserCache.mockResolvedValue(undefined);
    mockResolveMealVisualUrl.mockResolvedValue(null);
  });

  it("returns 401 when unauthenticated and 404 when the entry is missing", async () => {
    mockAuth.mockResolvedValueOnce({ userId: null });
    const unauthorized = await resolveMealVisualRoute(
      new Request("http://localhost/api/meals/entry-1/visual", {
        method: "POST",
      }) as any,
      { params: Promise.resolve({ id: "entry-1" }) },
    );
    expect(unauthorized.status).toBe(401);

    mockPrisma.mealEntry.findFirst.mockResolvedValueOnce(null);
    const missing = await resolveMealVisualRoute(
      new Request("http://localhost/api/meals/missing/visual", {
        method: "POST",
      }) as any,
      { params: Promise.resolve({ id: "missing" }) },
    );
    expect(missing.status).toBe(404);
  });

  it("returns an existing visual without performing a lookup", async () => {
    mockPrisma.mealEntry.findFirst.mockResolvedValue(
      entryRow({ visualUrl: "https://upload.wikimedia.org/existing.jpg" }),
    );
    const res = await resolveMealVisualRoute(
      new Request("http://localhost/api/meals/entry-1/visual", {
        method: "POST",
      }) as any,
      { params: Promise.resolve({ id: "entry-1" }) },
    );

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      visualUrl: "https://upload.wikimedia.org/existing.jpg",
    });
    expect(mockResolveMealVisualUrl).not.toHaveBeenCalled();
    expect(mockPrisma.mealEntry.update).not.toHaveBeenCalled();
  });

  it("resolves a food image, persists it, and invalidates cache", async () => {
    const imageUrl =
      "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dosa.jpg/640px-dosa.jpg";
    mockResolveMealVisualUrl.mockResolvedValueOnce(imageUrl);

    const res = await resolveMealVisualRoute(
      new Request("http://localhost/api/meals/entry-1/visual", {
        method: "POST",
      }) as any,
      { params: Promise.resolve({ id: "entry-1" }) },
    );

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ visualUrl: imageUrl });
    expect(mockResolveMealVisualUrl).toHaveBeenCalledWith("Oats with banana");
    expect(mockPrisma.mealEntry.update).toHaveBeenCalledWith({
      where: { id: "entry-1", userId: "user-1" },
      data: { visualUrl: imageUrl },
    });
    expect(mockInvalidateUserCache).toHaveBeenCalledWith("user-1");
  });

  it("returns null and does not persist when no image is found", async () => {
    mockResolveMealVisualUrl.mockResolvedValueOnce(null);
    const res = await resolveMealVisualRoute(
      new Request("http://localhost/api/meals/entry-1/visual", {
        method: "POST",
      }) as any,
      { params: Promise.resolve({ id: "entry-1" }) },
    );

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ visualUrl: null });
    expect(mockPrisma.mealEntry.update).not.toHaveBeenCalled();
    expect(mockInvalidateUserCache).not.toHaveBeenCalled();
  });

  it("refreshes to a different image and persists it when refresh is requested", async () => {
    const oldUrl = "https://upload.wikimedia.org/old-oats.jpg";
    const newUrl = "https://upload.wikimedia.org/new-oats.jpg";
    mockPrisma.mealEntry.findFirst.mockResolvedValue(
      entryRow({ visualUrl: oldUrl }),
    );
    mockResolveMealVisualUrl.mockResolvedValueOnce(newUrl);

    const res = await resolveMealVisualRoute(
      new Request("http://localhost/api/meals/entry-1/visual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh: true }),
      }) as any,
      { params: Promise.resolve({ id: "entry-1" }) },
    );

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      visualUrl: newUrl,
      refreshed: true,
    });
    expect(mockResolveMealVisualUrl).toHaveBeenCalledWith("Oats with banana", {
      excludeUrls: [oldUrl],
    });
    expect(mockPrisma.mealEntry.update).toHaveBeenCalledWith({
      where: { id: "entry-1", userId: "user-1" },
      data: { visualUrl: newUrl },
    });
    expect(mockInvalidateUserCache).toHaveBeenCalledWith("user-1");
  });

  it("excludes client-seen images and skips persistence when persist is false", async () => {
    const savedUrl = "https://upload.wikimedia.org/saved-oats.jpg";
    const draftUrl = "https://upload.wikimedia.org/draft-oats.jpg";
    const nextUrl = "https://upload.wikimedia.org/next-oats.jpg";
    mockPrisma.mealEntry.findFirst.mockResolvedValue(
      entryRow({ visualUrl: savedUrl }),
    );
    mockResolveMealVisualUrl.mockResolvedValueOnce(nextUrl);

    const res = await resolveMealVisualRoute(
      new Request("http://localhost/api/meals/entry-1/visual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          refresh: true,
          persist: false,
          excludeUrls: [draftUrl, savedUrl],
        }),
      }) as any,
      { params: Promise.resolve({ id: "entry-1" }) },
    );

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      visualUrl: nextUrl,
      refreshed: true,
    });
    expect(mockResolveMealVisualUrl).toHaveBeenCalledWith("Oats with banana", {
      excludeUrls: [savedUrl, draftUrl],
    });
    expect(mockPrisma.mealEntry.update).not.toHaveBeenCalled();
    expect(mockInvalidateUserCache).not.toHaveBeenCalled();
  });

  it("keeps the existing image when no alternative is found", async () => {
    const oldUrl = "https://upload.wikimedia.org/old-oats.jpg";
    mockPrisma.mealEntry.findFirst.mockResolvedValue(
      entryRow({ visualUrl: oldUrl }),
    );
    mockResolveMealVisualUrl.mockResolvedValueOnce(null);

    const res = await resolveMealVisualRoute(
      new Request("http://localhost/api/meals/entry-1/visual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh: true }),
      }) as any,
      { params: Promise.resolve({ id: "entry-1" }) },
    );

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      visualUrl: oldUrl,
      refreshed: false,
    });
    expect(mockPrisma.mealEntry.update).not.toHaveBeenCalled();
    expect(mockInvalidateUserCache).not.toHaveBeenCalled();
  });

  it("rejects malformed refresh options", async () => {
    const res = await resolveMealVisualRoute(
      new Request("http://localhost/api/meals/entry-1/visual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh: "yes" }),
      }) as any,
      { params: Promise.resolve({ id: "entry-1" }) },
    );

    expect(res.status).toBe(400);
    expect(mockResolveMealVisualUrl).not.toHaveBeenCalled();
  });
});

describe("planned meals, receipt confirmation, and timestamps", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAuth.mockResolvedValue({ userId: "test-user" });
    mockPrisma.user.findUnique.mockResolvedValue(profile);
    mockPrisma.mealEntry.findFirst.mockResolvedValue(entryRow());
    mockPrisma.mealEntry.create.mockImplementation(async ({ data }: any) =>
      entryRow({ ...data, id: "created-entry" }),
    );
    mockPrisma.mealEntry.update.mockImplementation(async ({ data }: any) =>
      entryRow({ ...data }),
    );
    mockInvalidateUserCache.mockResolvedValue(undefined);
  });

  it("creates a planned meal anchored to the slot time on the target date", async () => {
    const res = await createMeal(
      new Request("http://localhost/api/meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: "2026-12-28",
          slot: "lunch",
          title: "Planned bowl",
          ingredients: [{ name: "rice", amount: 1, unit: "bowl" }],
          macros: { calories: 400, protein: 10, carbs: 70, fat: 8 },
          assumptions: [],
          completed: false,
        }),
      }) as any,
    );
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.completed).toBe(false);
    expect(json.reviewedAt).toBeNull();
    const data = mockPrisma.mealEntry.create.mock.calls[0][0].data;
    expect(data.completed).toBe(false);
    expect(data.timestamp).toEqual(new Date("2026-12-28T12:30:00.000Z"));
  });

  it("creates an eaten meal by default with a supplied timestamp", async () => {
    const res = await createMeal(
      new Request("http://localhost/api/meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: "2026-12-24",
          timestamp: "2026-12-24T09:00:00.000Z",
          slot: "breakfast",
          title: "Oats",
          ingredients: [{ name: "oats", amount: 40, unit: "g" }],
          macros: { calories: 300, protein: 10, carbs: 50, fat: 6 },
          assumptions: [],
        }),
      }) as any,
    );
    expect(res.status).toBe(201);
    const data = mockPrisma.mealEntry.create.mock.calls[0][0].data;
    expect(data.completed).toBe(true);
    expect(data.timestamp).toEqual(new Date("2026-12-24T09:00:00.000Z"));
  });

  it("persists review confirmation supplied on create", async () => {
    const reviewedAt = "2026-12-24T09:05:00.000Z";
    const res = await createMeal(
      new Request("http://localhost/api/meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: "2026-12-24",
          slot: "breakfast",
          title: "Oats",
          ingredients: [{ name: "oats", amount: 40, unit: "g" }],
          macros: { calories: 300, protein: 10, carbs: 50, fat: 6 },
          assumptions: [],
          reviewedAt,
        }),
      }) as any,
    );
    expect(res.status).toBe(201);
    expect((await res.json()).reviewedAt).toBe(reviewedAt);
    expect(mockPrisma.mealEntry.create.mock.calls[0][0].data.reviewedAt).toEqual(
      new Date(reviewedAt),
    );
  });

  it("sets and clears reviewedAt on PATCH", async () => {
    const setRes = await patchMeal(
      new Request("http://localhost/api/meals/entry-1", {
        method: "PATCH",
        body: JSON.stringify({ reviewedAt: "2026-12-26T10:00:00.000Z" }),
      }) as any,
      { params: Promise.resolve({ id: "entry-1" }) },
    );
    expect(setRes.status).toBe(200);
    const setData = mockPrisma.mealEntry.update.mock.calls.at(-1)[0].data;
    expect(setData.reviewedAt).toEqual(new Date("2026-12-26T10:00:00.000Z"));
    expect((await setRes.json()).reviewedAt).toBe("2026-12-26T10:00:00.000Z");

    const clearRes = await patchMeal(
      new Request("http://localhost/api/meals/entry-1", {
        method: "PATCH",
        body: JSON.stringify({ reviewedAt: null }),
      }) as any,
      { params: Promise.resolve({ id: "entry-1" }) },
    );
    expect(clearRes.status).toBe(200);
    expect(mockPrisma.mealEntry.update.mock.calls.at(-1)[0].data.reviewedAt).toBeNull();
    expect((await clearRes.json()).reviewedAt).toBeNull();

    const invalid = await patchMeal(
      new Request("http://localhost/api/meals/entry-1", {
        method: "PATCH",
        body: JSON.stringify({ reviewedAt: "not-a-date" }),
      }) as any,
      { params: Promise.resolve({ id: "entry-1" }) },
    );
    expect(invalid.status).toBe(400);
  });

  it("preserves the existing timestamp when toggling completion, and persists a supplied timestamp", async () => {
    const { todayDateKey } = require("../src/lib/mealDate");
    mockPrisma.mealEntry.findFirst.mockResolvedValueOnce(
      entryRow({ date: todayDateKey(), slot: "dinner", completed: false }),
    );
    const todayRes = await patchMeal(
      new Request("http://localhost/api/meals/entry-1", {
        method: "PATCH",
        body: JSON.stringify({ completed: true }),
      }) as any,
      { params: Promise.resolve({ id: "entry-1" }) },
    );
    expect(todayRes.status).toBe(200);
    expect(mockPrisma.mealEntry.update.mock.calls.at(-1)[0].data).not.toHaveProperty(
      "timestamp",
    );

    mockPrisma.mealEntry.findFirst.mockResolvedValueOnce(
      entryRow({ date: todayDateKey(), slot: "dinner", completed: false }),
    );
    const customTime = "2026-12-27T15:45:00.000Z";
    const customRes = await patchMeal(
      new Request("http://localhost/api/meals/entry-1", {
        method: "PATCH",
        body: JSON.stringify({ completed: true, timestamp: customTime }),
      }) as any,
      { params: Promise.resolve({ id: "entry-1" }) },
    );
    expect(customRes.status).toBe(200);
    expect(
      mockPrisma.mealEntry.update.mock.calls.at(-1)[0].data.timestamp,
    ).toEqual(new Date(customTime));
  });

  it("duplicates a meal as planned when requested, preserving source link", async () => {
    mockPrisma.mealEntry.findFirst.mockResolvedValueOnce(
      entryRow({
        date: "2026-12-28",
        slot: "lunch",
        completed: true,
        reviewedAt: new Date("2026-12-26T10:00:00.000Z"),
      }),
    );
    mockPrisma.mealEntry.create.mockImplementationOnce(async ({ data }: any) =>
      entryRow({ ...data, id: "planned-copy" }),
    );

    const res = await duplicateMealRoute(
      new Request("http://localhost/api/meals/entry-1/duplicate", {
        method: "POST",
        body: JSON.stringify({ asPlanned: true }),
      }) as any,
      { params: Promise.resolve({ id: "entry-1" }) },
    );
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.completed).toBe(false);
    expect(json.sourceEntryId).toBe("entry-1");
    const data = mockPrisma.mealEntry.create.mock.calls.at(-1)[0].data;
    expect(data.completed).toBe(false);
    expect(data.reviewedAt).toBeNull();
    expect(data.timestamp).toEqual(new Date("2026-12-28T12:30:00.000Z"));

    const invalid = await duplicateMealRoute(
      new Request("http://localhost/api/meals/entry-1/duplicate", {
        method: "POST",
        body: JSON.stringify({ asPlanned: "yes" }),
      }) as any,
      { params: Promise.resolve({ id: "entry-1" }) },
    );
    expect(invalid.status).toBe(400);
  });

  it("rejects invalid completed flags and dates when planning", async () => {
    const res = await createMeal(
      new Request("http://localhost/api/meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: "2026-12-28",
          slot: "lunch",
          title: "Planned bowl",
          ingredients: [{ name: "rice", amount: 1, unit: "bowl" }],
          macros: { calories: 400, protein: 10, carbs: 70, fat: 8 },
          assumptions: [],
          completed: "no",
        }),
      }) as any,
    );
    expect(res.status).toBe(400);

    const invalidDate = await patchMeal(
      new Request("http://localhost/api/meals/entry-1", {
        method: "PATCH",
        body: JSON.stringify({ date: "28-12-2026" }),
      }) as any,
      { params: Promise.resolve({ id: "entry-1" }) },
    );
    expect(invalidDate.status).toBe(400);
  });
});
