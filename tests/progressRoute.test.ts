const mockPrisma: Record<string, any> = {
  user: { findUnique: jest.fn() },
  progress: {
    findMany: jest.fn(),
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    deleteMany: jest.fn(),
  },
  mealEntry: { findMany: jest.fn() },
  exercisePlan: { findFirst: jest.fn() },
  exerciseActivity: { findMany: jest.fn() },
  $transaction: jest.fn(async (arg: unknown) =>
    typeof arg === "function"
      ? await (arg as (tx: typeof mockPrisma) => unknown)(mockPrisma)
      : await Promise.all(arg as Promise<unknown>[]),
  ),
};

jest.mock("../src/lib/prisma", () => ({ prisma: mockPrisma }));

const mockRedis = { get: jest.fn(), set: jest.fn() };
const mockGetUserCacheVersion = jest.fn(async () => 0);
const mockInvalidateUserCache = jest.fn(async () => undefined);
jest.mock("../src/lib/redis", () => ({
  cacheGet: (...args: unknown[]) => mockRedis.get(...(args as [])),
  cacheSet: (...args: unknown[]) => mockRedis.set(...(args as [])),
  getUserCacheVersion: (...args: unknown[]) =>
    mockGetUserCacheVersion(...(args as [])),
  invalidateUserCache: (...args: unknown[]) =>
    mockInvalidateUserCache(...(args as [])),
}));

const mockAuth = jest.fn();
jest.mock("@clerk/nextjs/server", () => ({ auth: () => mockAuth() }));

const {
  GET: getProgress,
  POST: createProgress,
} = require("../src/app/api/progress/route");
const {
  PATCH: patchProgress,
  DELETE: deleteProgress,
} = require("../src/app/api/progress/[id]/route");

const profile = {
  id: "user-1",
  clerkId: "test-user",
  email: "test@example.com",
  name: "Test User",
  age: 30,
  weight: 80,
  height: 180,
  sex: "Male",
  activityLevel: "Moderately Active",
  goals: "Lose Weight",
};

const progressRow = (overrides: Record<string, unknown> = {}) => ({
  id: "progress-1",
  userId: "user-1",
  date: new Date("2026-12-26T00:00:00.000Z"),
  weight: 70.4,
  notes: "Morning weigh-in",
  createdAt: new Date("2026-12-26T08:00:00.000Z"),
  caloriesConsumed: null,
  ...overrides,
});

const planRow = (overrides: Record<string, unknown> = {}) => ({
  id: "plan-1",
  userId: "user-1",
  name: "Full Body Strength",
  focus: "Strength",
  difficulty: "Intermediate",
  durationMinutes: 45,
  frequencyPerWeek: 3,
  description: null,
  isActive: true,
  completed: false,
  completedAt: null,
  createdAt: new Date("2026-12-01T00:00:00.000Z"),
  updatedAt: new Date("2026-12-01T00:00:00.000Z"),
  items: [
    {
      id: "item-1",
      planId: "plan-1",
      dayOfWeek: 5,
      order: 0,
      name: "Long Run",
      category: "cardio",
      muscleGroup: null,
      sets: null,
      reps: null,
      durationMinutes: 30,
      calories: 300,
      notes: null,
      completions: [
        { date: "2026-12-26", completedAt: new Date("2026-12-26T09:00:00.000Z") },
      ],
      createdAt: new Date("2026-12-01T00:00:00.000Z"),
      updatedAt: new Date("2026-12-01T00:00:00.000Z"),
    },
    {
      id: "item-2",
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
      createdAt: new Date("2026-12-01T00:00:00.000Z"),
      updatedAt: new Date("2026-12-01T00:00:00.000Z"),
    },
  ],
  ...overrides,
});

const jsonRequest = (
  url: string,
  method: string,
  body: unknown,
): Request =>
  new Request(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

describe("/api/progress GET", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAuth.mockResolvedValue({ userId: "test-user" });
    mockPrisma.user.findUnique.mockResolvedValue(profile);
    mockPrisma.progress.findMany.mockResolvedValue([
      progressRow({
        id: "progress-1",
        date: new Date("2026-12-01T00:00:00.000Z"),
        weight: 71.2,
      }),
      progressRow(),
    ]);
    mockPrisma.mealEntry.findMany.mockResolvedValue([
      {
        date: "2026-12-25",
        completed: true,
        macros: { calories: 400, protein: 25, carbs: 40, fat: 12 },
      },
      {
        date: "2026-12-26",
        completed: true,
        macros: { calories: 300, protein: 20, carbs: 30, fat: 10 },
      },
      {
        date: "2026-12-26",
        completed: false,
        macros: { calories: 200, protein: 10, carbs: 20, fat: 8 },
      },
    ]);
    mockPrisma.exercisePlan.findFirst.mockResolvedValue(planRow());
    mockPrisma.exerciseActivity.findMany.mockResolvedValue([]);
    mockPrisma.progress.findFirst.mockResolvedValue({ weight: 70.4 });
    mockRedis.get.mockResolvedValue(null);
    mockRedis.set.mockResolvedValue("OK");
    mockGetUserCacheVersion.mockResolvedValue(0);
    mockInvalidateUserCache.mockResolvedValue(undefined);
  });

  it("returns 401 unauthenticated and 404 when the user is missing", async () => {
    mockAuth.mockResolvedValueOnce({ userId: null });
    expect(
      (
        await getProgress(
          new Request("http://localhost/api/progress") as any,
        )
      ).status,
    ).toBe(401);

    mockPrisma.user.findUnique.mockResolvedValueOnce(null);
    expect(
      (
        await getProgress(
          new Request("http://localhost/api/progress") as any,
        )
      ).status,
    ).toBe(404);
  });

  it("validates date and days query params", async () => {
    const badDate = await getProgress(
      new Request("http://localhost/api/progress?date=26-12-2026") as any,
    );
    expect(badDate.status).toBe(400);

    for (const days of ["0", "6", "366", "12.5", "abc"]) {
      const badDays = await getProgress(
        new Request(`http://localhost/api/progress?days=${days}`) as any,
      );
      expect(badDays.status).toBe(400);
    }
    expect(mockPrisma.progress.findMany).not.toHaveBeenCalled();
  });

  it("returns the overview and caches it with a 1-hour TTL", async () => {
    const res = await getProgress(
      new Request(
        "http://localhost/api/progress?date=2026-12-26&days=56",
      ) as any,
    );
    expect(res.status).toBe(200);
    const json = await res.json();

    expect(json.range).toEqual({
      from: "2026-11-01",
      to: "2026-12-26",
      days: 56,
    });
    expect(json.entries.map((entry: any) => entry.date)).toEqual([
      "2026-12-01",
      "2026-12-26",
    ]);
    expect(json.weight).toMatchObject({
      profileWeight: 80,
      startWeight: 71.2,
      latestWeight: 70.4,
      change: -0.8,
      minWeight: 70.4,
      maxWeight: 71.2,
      logCount: 2,
      latestLogDate: "2026-12-26",
    });
    expect(json.nutrition).toMatchObject({
      date: "2026-12-26",
      caloriesConsumed: 300,
      mealCount: 2,
      completedMealCount: 1,
      macros: { calories: 300, protein: 20, carbs: 30, fat: 10 },
    });
    expect(json.consistency.activeDays).toBe(3);
    expect(json.consistency.totalDays).toBe(30);
    expect(json.consistency.streakDays).toBe(2);
    expect(json.consistency.days).toHaveLength(30);
    expect(json.consistency.days.at(-1)).toEqual({
      date: "2026-12-26",
      active: true,
    });
    expect(json.workouts).toMatchObject({
      planId: "plan-1",
      planName: "Full Body Strength",
      completed: 1,
      total: 16,
      remaining: 15,
      progress: 6,
      todayDayOfWeek: 5,
      todayCompleted: 1,
      todayTotal: 2,
    });
    expect(json.milestones).toHaveLength(3);

    expect(mockPrisma.progress.findMany).toHaveBeenCalledWith({
      where: {
        userId: "user-1",
        date: {
          gte: new Date("2026-11-01T00:00:00.000Z"),
          lt: new Date("2026-12-27T00:00:00.000Z"),
        },
      },
      orderBy: { date: "asc" },
    });
    expect(mockPrisma.mealEntry.findMany).toHaveBeenCalledWith({
      where: {
        userId: "user-1",
        date: { gte: "2026-11-27", lte: "2026-12-26" },
      },
      select: { date: true, completed: true, macros: true },
      orderBy: [{ date: "asc" }, { timestamp: "asc" }],
    });
    expect(mockPrisma.exercisePlan.findFirst).toHaveBeenCalledWith({
      where: { userId: "user-1", isActive: true },
      include: {
        items: {
          orderBy: [{ dayOfWeek: "asc" }, { order: "asc" }],
          include: {
            completions: {
              where: {
                date: { gte: "2026-11-01", lte: "2026-12-26" },
              },
              select: { date: true, completedAt: true },
            },
          },
        },
      },
      orderBy: { createdAt: "asc" },
    });
    expect(mockPrisma.progress.findFirst).toHaveBeenCalledWith({
      where: { userId: "user-1", weight: { not: null } },
      orderBy: { date: "desc" },
      select: { weight: true },
    });
    expect(mockGetUserCacheVersion).toHaveBeenCalledWith("user-1");
    expect(mockRedis.get).toHaveBeenCalledWith(
      "progress:overview:user-1:2026-12-26:56:v0:s2",
    );
    expect(mockRedis.set).toHaveBeenCalledWith(
      "progress:overview:user-1:2026-12-26:56:v0:s2",
      json,
      { ex: 60 * 60 },
    );
  });

  it("returns cached overview without querying Prisma", async () => {
    const cached = {
      range: { from: "2026-11-01", to: "2026-12-26", days: 56 },
      entries: [],
    };
    mockGetUserCacheVersion.mockResolvedValueOnce(4);
    mockRedis.get.mockResolvedValueOnce(cached);

    const res = await getProgress(
      new Request(
        "http://localhost/api/progress?date=2026-12-26&days=56",
      ) as any,
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(cached);
    expect(mockRedis.get).toHaveBeenCalledWith(
      "progress:overview:user-1:2026-12-26:56:v4:s2",
    );
    expect(mockPrisma.progress.findMany).not.toHaveBeenCalled();
    expect(mockRedis.set).not.toHaveBeenCalled();
  });

  it("defaults to 56 days anchored on today when params are omitted", async () => {
    const res = await getProgress(
      new Request("http://localhost/api/progress") as any,
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.range.days).toBe(56);
  });

  it("returns 500 when loading fails", async () => {
    mockPrisma.progress.findMany.mockRejectedValueOnce(new Error("db down"));
    const res = await getProgress(
      new Request(
        "http://localhost/api/progress?date=2026-12-26&days=56",
      ) as any,
    );
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "Failed to load progress" });
  });
});

describe("/api/progress POST", () => {
  const postProgress = (body: unknown) =>
    createProgress(
      jsonRequest("http://localhost/api/progress", "POST", body) as any,
    );

  beforeEach(() => {
    jest.clearAllMocks();
    mockAuth.mockResolvedValue({ userId: "test-user" });
    mockPrisma.user.findUnique.mockResolvedValue(profile);
    mockPrisma.progress.findFirst.mockResolvedValue(null);
    mockPrisma.progress.create.mockImplementation(async ({ data }: any) =>
      progressRow({
        ...data,
        id: "progress-new",
        createdAt: new Date("2026-12-26T10:00:00.000Z"),
      }),
    );
    mockPrisma.progress.update.mockImplementation(async ({ data }: any) =>
      progressRow({ ...data }),
    );
    mockInvalidateUserCache.mockResolvedValue(undefined);
  });

  it("returns 401 and 404 for auth/user failures", async () => {
    mockAuth.mockResolvedValueOnce({ userId: null });
    expect((await postProgress({ weight: 70 })).status).toBe(401);

    mockPrisma.user.findUnique.mockResolvedValueOnce(null);
    expect((await postProgress({ weight: 70 })).status).toBe(404);
  });

  it("rejects malformed JSON and invalid weight payloads", async () => {
    const badJson = await createProgress(
      new Request("http://localhost/api/progress", {
        method: "POST",
        body: "{bad",
      }) as any,
    );
    expect(badJson.status).toBe(400);

    expect((await postProgress({ weight: 0 })).status).toBe(400);
    expect((await postProgress({ weight: 501 })).status).toBe(400);
    expect((await postProgress({ weight: "70" })).status).toBe(400);
    expect((await postProgress({ weight: 70, date: "26-12-2026" })).status).toBe(
      400,
    );
    expect((await postProgress({ weight: 70, notes: "x".repeat(501) })).status).toBe(
      400,
    );
    expect(mockPrisma.progress.create).not.toHaveBeenCalled();
    expect(mockInvalidateUserCache).not.toHaveBeenCalled();
  });

  it("creates a new weight entry and invalidates cache", async () => {
    const res = await postProgress({
      date: "2026-12-26",
      weight: 72.444,
      notes: "  Morning  ",
    });
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.entry).toMatchObject({
      id: "progress-new",
      date: "2026-12-26",
      weight: 72.44,
      notes: "Morning",
      createdAt: "2026-12-26T10:00:00.000Z",
    });
    expect(mockPrisma.$transaction).toHaveBeenCalled();
    expect(mockPrisma.progress.findFirst).toHaveBeenCalledWith({
      where: {
        userId: "user-1",
        date: {
          gte: new Date("2026-12-26T00:00:00.000Z"),
          lt: new Date("2026-12-27T00:00:00.000Z"),
        },
      },
      orderBy: { date: "desc" },
    });
    expect(mockPrisma.progress.create).toHaveBeenCalledWith({
      data: {
        userId: "user-1",
        date: new Date("2026-12-26T00:00:00.000Z"),
        weight: 72.44,
        notes: "Morning",
      },
    });
    expect(mockInvalidateUserCache).toHaveBeenCalledWith("user-1");
  });

  it("updates an existing same-day entry instead of creating a duplicate", async () => {
    mockPrisma.progress.findFirst.mockResolvedValueOnce(progressRow());
    const res = await postProgress({
      date: "2026-12-26",
      weight: 70.1,
      notes: "",
    });
    expect(res.status).toBe(200);
    expect(mockPrisma.progress.create).not.toHaveBeenCalled();
    expect(mockPrisma.progress.update).toHaveBeenCalledWith({
      where: { id: "progress-1", userId: "user-1" },
      data: {
        date: new Date("2026-12-26T00:00:00.000Z"),
        weight: 70.1,
        notes: null,
      },
    });
    expect((await res.json()).entry.weight).toBe(70.1);
    expect(mockInvalidateUserCache).toHaveBeenCalledWith("user-1");
  });

  it("returns 500 when saving fails", async () => {
    mockPrisma.progress.create.mockRejectedValueOnce(new Error("db down"));
    const res = await postProgress({ date: "2026-12-26", weight: 70 });
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "Failed to save weight entry" });
  });
});

describe("/api/progress/[id]", () => {
  const idParams = (id = "progress-1") => ({ params: Promise.resolve({ id }) });

  beforeEach(() => {
    jest.clearAllMocks();
    mockAuth.mockResolvedValue({ userId: "test-user" });
    mockPrisma.user.findUnique.mockResolvedValue(profile);
    mockPrisma.progress.findFirst.mockResolvedValue(progressRow());
    mockPrisma.progress.update.mockImplementation(async ({ data }: any) =>
      progressRow({ ...data }),
    );
    mockPrisma.progress.deleteMany.mockResolvedValue({ count: 1 });
    mockInvalidateUserCache.mockResolvedValue(undefined);
  });

  const patch = (body: unknown, id = "progress-1") =>
    patchProgress(
      jsonRequest(
        `http://localhost/api/progress/${id}`,
        "PATCH",
        body,
      ) as any,
      idParams(id),
    );

  it("PATCH requires auth and an owned entry", async () => {
    mockAuth.mockResolvedValueOnce({ userId: null });
    expect((await patch({ weight: 70 })).status).toBe(401);

    mockPrisma.user.findUnique.mockResolvedValueOnce(null);
    expect((await patch({ weight: 70 })).status).toBe(404);

    mockPrisma.progress.findFirst.mockResolvedValueOnce(null);
    expect((await patch({ weight: 70 })).status).toBe(404);
    expect(mockPrisma.progress.update).not.toHaveBeenCalled();
  });

  it("PATCH rejects invalid bodies and updates the entry", async () => {
    const malformed = await patchProgress(
      new Request("http://localhost/api/progress/progress-1", {
        method: "PATCH",
        body: "{bad",
      }) as any,
      idParams(),
    );
    expect(malformed.status).toBe(400);

    expect((await patch({})).status).toBe(400);
    expect((await patch({ weight: 0 })).status).toBe(400);
    expect(mockPrisma.progress.update).not.toHaveBeenCalled();

    const res = await patch({
      date: "2026-12-25",
      weight: 69.8,
      notes: "  Updated  ",
    });
    expect(res.status).toBe(200);
    expect(mockPrisma.progress.findFirst).toHaveBeenCalledWith({
      where: { id: "progress-1", userId: "user-1" },
    });
    expect(mockPrisma.progress.update).toHaveBeenCalledWith({
      where: { id: "progress-1", userId: "user-1" },
      data: {
        date: new Date("2026-12-25T00:00:00.000Z"),
        weight: 69.8,
        notes: "Updated",
      },
    });
    expect((await res.json()).entry).toMatchObject({
      id: "progress-1",
      date: "2026-12-25",
      weight: 69.8,
      notes: "Updated",
    });
    expect(mockInvalidateUserCache).toHaveBeenCalledWith("user-1");
  });

  it("PATCH can clear notes to null", async () => {
    const res = await patch({ notes: null });
    expect(res.status).toBe(200);
    expect(mockPrisma.progress.update).toHaveBeenCalledWith({
      where: { id: "progress-1", userId: "user-1" },
      data: { notes: null },
    });
  });

  it("DELETE requires auth and checks ownership", async () => {
    const del = (id = "progress-1") =>
      deleteProgress(
        new Request(`http://localhost/api/progress/${id}`, {
          method: "DELETE",
        }) as any,
        idParams(id),
      );

    mockAuth.mockResolvedValueOnce({ userId: null });
    expect((await del()).status).toBe(401);

    mockPrisma.progress.deleteMany.mockResolvedValueOnce({ count: 0 });
    expect((await del("missing")).status).toBe(404);
    expect(mockInvalidateUserCache).not.toHaveBeenCalled();

    const res = await del();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ success: true });
    expect(mockPrisma.progress.deleteMany).toHaveBeenCalledWith({
      where: { id: "progress-1", userId: "user-1" },
    });
    expect(mockInvalidateUserCache).toHaveBeenCalledWith("user-1");
  });

  it("returns 500 when delete fails", async () => {
    mockPrisma.progress.deleteMany.mockRejectedValueOnce(new Error("db down"));
    const res = await deleteProgress(
      new Request("http://localhost/api/progress/progress-1", {
        method: "DELETE",
      }) as any,
      idParams(),
    );
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({
      error: "Failed to delete weight entry",
    });
  });
});

export {};
