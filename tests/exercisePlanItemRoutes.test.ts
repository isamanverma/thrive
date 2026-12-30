import {
  parseExercisePlanItemInsert,
  ValidationError,
} from "../src/lib/exercisePlans";

const mockPrisma: Record<string, any> = {
  user: { findUnique: jest.fn() },
  exercisePlan: {
    findMany: jest.fn(),
    findFirst: jest.fn(),
  },
  exercisePlanItem: {
    count: jest.fn(),
    create: jest.fn(),
    findFirst: jest.fn(),
    update: jest.fn(),
    deleteMany: jest.fn(),
  },
  $transaction: jest.fn(async (arg: unknown) =>
    typeof arg === "function"
      ? await (arg as (tx: typeof mockPrisma) => unknown)(mockPrisma)
      : await Promise.all(arg as Promise<unknown>[]),
  ),
};

jest.mock("../src/lib/prisma", () => ({ prisma: mockPrisma }));

const mockInvalidateUserCache = jest.fn(async () => undefined);
jest.mock("../src/lib/redis", () => ({
  invalidateUserCache: (...args: unknown[]) =>
    mockInvalidateUserCache(...(args as [])),
}));

const mockAuth = jest.fn();
jest.mock("@clerk/nextjs/server", () => ({
  auth: () => mockAuth(),
}));

const { POST: addPlanItem } = require(
  "../src/app/api/exercise-plans/[id]/items/route",
);
const { DELETE: deletePlanItem } = require(
  "../src/app/api/exercise-plans/[id]/items/[itemId]/route",
);

const profile = {
  id: "user-1",
  clerkId: "test-user",
  email: "test@example.com",
};

const itemRow = (overrides: Record<string, unknown> = {}) => ({
  id: "item-1",
  planId: "plan-1",
  dayOfWeek: 0,
  order: 0,
  name: "Back Squat",
  exerciseId: null,
  category: "strength",
  muscleGroup: "Legs",
  sets: 4,
  reps: 8,
  durationMinutes: 12,
  calories: 110,
  notes: null,
  completions: [],
  completed: false,
  completedAt: null,
  createdAt: new Date("2026-12-20T08:00:00.000Z"),
  updatedAt: new Date("2026-12-20T08:00:00.000Z"),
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
  description: "Three full-body sessions a week.",
  isActive: true,
  completed: false,
  completedAt: null,
  createdAt: new Date("2026-12-20T08:00:00.000Z"),
  updatedAt: new Date("2026-12-20T10:00:00.000Z"),
  items: [itemRow()],
  ...overrides,
});

beforeEach(() => {
  jest.clearAllMocks();
  mockAuth.mockResolvedValue({ userId: "test-user" });
  mockPrisma.user.findUnique.mockResolvedValue(profile);
  mockPrisma.exercisePlan.findMany.mockResolvedValue([planRow()]);
  mockPrisma.exercisePlan.findFirst.mockResolvedValue({ id: "plan-1" });
  mockPrisma.exercisePlanItem.count.mockResolvedValue(0);
  mockPrisma.exercisePlanItem.create.mockResolvedValue({ id: "item-new" });
  mockPrisma.exercisePlanItem.findFirst.mockResolvedValue({
    id: "item-1",
    dayOfWeek: 0,
  });
  mockPrisma.exercisePlanItem.update.mockResolvedValue({});
  mockPrisma.exercisePlanItem.deleteMany.mockResolvedValue({ count: 1 });
  mockInvalidateUserCache.mockResolvedValue(undefined);
});

describe("parseExercisePlanItemInsert", () => {
  it("parses an item and optional insertion order", () => {
    expect(
      parseExercisePlanItemInsert({
        dayOfWeek: 2,
        name: "  Plank  ",
        category: "strength",
        sets: 3,
        reps: null,
        order: 4,
      }),
    ).toEqual({
      item: {
        dayOfWeek: 2,
        order: 4,
        name: "Plank",
        category: "strength",
        sets: 3,
        reps: null,
      },
      order: 4,
    });

    expect(
      parseExercisePlanItemInsert({ dayOfWeek: 0, name: "Walk" }),
    ).toEqual({
      item: { dayOfWeek: 0, order: 0, name: "Walk", category: "strength" },
    });
  });

  it("rejects invalid bodies and orders", () => {
    expect(() => parseExercisePlanItemInsert(null)).toThrow(ValidationError);
    expect(() =>
      parseExercisePlanItemInsert({ dayOfWeek: 7, name: "Plank" }),
    ).toThrow(ValidationError);
    expect(() =>
      parseExercisePlanItemInsert({ dayOfWeek: 0, name: "Plank", order: -1 }),
    ).toThrow(ValidationError);
    expect(() =>
      parseExercisePlanItemInsert({ dayOfWeek: 0, name: "Plank", order: 1.5 }),
    ).toThrow(ValidationError);
  });
});

describe("POST /api/exercise-plans/[id]/items", () => {
  const idParams = (id = "plan-1") => ({ params: Promise.resolve({ id }) });
  const postItem = (body: unknown, id = "plan-1", query = "") =>
    addPlanItem(
      new Request(`http://localhost/api/exercise-plans/${id}/items${query}`, {
        method: "POST",
        body: JSON.stringify(body),
      }) as any,
      idParams(id),
    );

  it("returns 401 and 404 for auth and missing user", async () => {
    mockAuth.mockResolvedValueOnce({ userId: null });
    expect((await postItem({ dayOfWeek: 0, name: "Plank" })).status).toBe(401);

    mockPrisma.user.findUnique.mockResolvedValueOnce(null);
    expect((await postItem({ dayOfWeek: 0, name: "Plank" })).status).toBe(404);
  });

  it("inserts at the requested day index and renumbers later items", async () => {
    mockPrisma.exercisePlan.findMany
      .mockResolvedValueOnce([
        {
          id: "plan-1",
          items: [
            { id: "a", dayOfWeek: 0, order: 0 },
            { id: "b", dayOfWeek: 0, order: 1 },
          ],
        },
      ])
      .mockResolvedValueOnce([planRow()]);

    const res = await postItem(
      {
        dayOfWeek: 0,
        name: "Bulgarian Split Squat",
        exerciseId: null,
        category: "strength",
        sets: 3,
        reps: 10,
        order: 1,
      },
      "plan-1",
      "?date=2026-12-21",
    );

    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.itemId).toBe("item-new");
    expect(json.plans).toHaveLength(1);
    expect(mockPrisma.exercisePlanItem.create).toHaveBeenCalledWith({
      data: {
        planId: "plan-1",
        dayOfWeek: 0,
        order: 1,
        name: "Bulgarian Split Squat",
        exerciseId: null,
        category: "strength",
        muscleGroup: null,
        sets: 3,
        reps: 10,
        durationMinutes: null,
        calories: null,
        notes: null,
      },
      select: { id: true },
    });
    expect(mockPrisma.exercisePlanItem.update).toHaveBeenCalledWith({
      where: { id: "b" },
      data: { order: 2 },
    });
    expect(mockInvalidateUserCache).toHaveBeenCalledWith("user-1");
  });

  it("appends to the end when order is omitted", async () => {
    mockPrisma.exercisePlan.findMany
      .mockResolvedValueOnce([
        {
          id: "plan-1",
          items: [{ id: "a", dayOfWeek: 0, order: 0 }],
        },
      ])
      .mockResolvedValueOnce([planRow()]);

    const res = await postItem({ dayOfWeek: 0, name: "Plank" });

    expect(res.status).toBe(201);
    expect(mockPrisma.exercisePlanItem.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ order: 1, name: "Plank" }),
      }),
    );
    expect(mockPrisma.exercisePlanItem.update).not.toHaveBeenCalled();
  });

  it("rejects when the plan is missing or full", async () => {
    mockPrisma.exercisePlan.findFirst.mockResolvedValueOnce(null);
    expect((await postItem({ dayOfWeek: 0, name: "Plank" })).status).toBe(404);

    mockPrisma.exercisePlanItem.count.mockResolvedValueOnce(50);
    const full = await postItem({ dayOfWeek: 0, name: "Plank" });
    expect(full.status).toBe(400);
    expect(await full.json()).toEqual({
      error: "A plan can contain at most 50 exercises.",
    });
  });

  it("rejects invalid bodies and dates", async () => {
    const badDate = await postItem(
      { dayOfWeek: 0, name: "Plank" },
      "plan-1",
      "?date=bad",
    );
    expect(badDate.status).toBe(400);

    const badBody = await postItem({ dayOfWeek: 9, name: "" });
    expect(badBody.status).toBe(400);
  });
});

describe("DELETE /api/exercise-plans/[id]/items/[itemId]", () => {
  const itemParams = (id = "plan-1", itemId = "item-1") => ({
    params: Promise.resolve({ id, itemId }),
  });
  const removeItem = (query = "", id = "plan-1", itemId = "item-1") =>
    deletePlanItem(
      new Request(
        `http://localhost/api/exercise-plans/${id}/items/${itemId}${query}`,
        { method: "DELETE" },
      ) as any,
      itemParams(id, itemId),
    );

  it("returns 401 and 404 for auth and missing user", async () => {
    mockAuth.mockResolvedValueOnce({ userId: null });
    expect((await removeItem()).status).toBe(401);
    mockPrisma.user.findUnique.mockResolvedValueOnce(null);
    expect((await removeItem()).status).toBe(404);
  });

  it("returns 404 when plan or item is missing", async () => {
    mockPrisma.exercisePlan.findFirst.mockResolvedValueOnce(null);
    expect((await removeItem()).status).toBe(404);

    mockPrisma.exercisePlanItem.findFirst.mockResolvedValueOnce(null);
    const missing = await removeItem();
    expect(missing.status).toBe(404);
    expect(await missing.json()).toEqual({
      error: "Exercise plan item not found",
    });
  });

  it("deletes the item and renumbers the rest of that day", async () => {
    mockPrisma.exercisePlan.findMany
      .mockResolvedValueOnce([
        {
          id: "plan-1",
          items: [
            { id: "a", order: 0 },
            { id: "item-1", order: 1 },
            { id: "b", order: 2 },
          ],
        },
      ])
      .mockResolvedValueOnce([
        planRow({ items: [itemRow({ id: "a" }), itemRow({ id: "b" })] }),
      ]);

    const res = await removeItem("?date=2026-12-21");

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.plans).toHaveLength(1);
    expect(mockPrisma.exercisePlanItem.deleteMany).toHaveBeenCalledWith({
      where: { id: "item-1", planId: "plan-1" },
    });
    expect(mockPrisma.exercisePlanItem.update).toHaveBeenCalledWith({
      where: { id: "b" },
      data: { order: 1 },
    });
    expect(mockInvalidateUserCache).toHaveBeenCalledWith("user-1");
  });

  it("rejects an invalid date query", async () => {
    const res = await removeItem("?date=12-21-2026");
    expect(res.status).toBe(400);
    expect(mockPrisma.exercisePlanItem.deleteMany).not.toHaveBeenCalled();
  });
});
