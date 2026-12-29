import {
  computeExerciseWeekProgress,
  computePlanProgress,
  exerciseWeekKeys,
  parseExercisePlanDraft,
  parseExercisePlanItemPatch,
  parseExercisePlanPatch,
  toExercisePlanItemView,
  toExercisePlanView,
  ValidationError,
} from "../src/lib/exercisePlans";
import { STARTER_PLAN_TEMPLATES } from "../src/lib/exercisePlanTemplates";
import { todayDateKey } from "../src/lib/mealDate";

const mockPrisma: Record<string, any> = {
  user: { findUnique: jest.fn() },
  exercisePlan: {
    findMany: jest.fn(),
    findFirst: jest.fn(),
    count: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
    deleteMany: jest.fn(),
  },
  exercisePlanItem: {
    findFirst: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
  },
  exerciseCompletion: {
    upsert: jest.fn(),
    deleteMany: jest.fn(),
  },
  $transaction: jest.fn(async (arg: unknown) =>
    typeof arg === "function"
      ? await (arg as (tx: typeof mockPrisma) => unknown)(mockPrisma)
      : await Promise.all(arg as Promise<unknown>[]),
  ),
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

const {
  GET: listPlans,
  POST: createPlan,
} = require("../src/app/api/exercise-plans/route");
const {
  GET: getPlan,
  PATCH: patchPlan,
  DELETE: deletePlan,
} = require("../src/app/api/exercise-plans/[id]/route");
const { PATCH: patchPlanItem } = require(
  "../src/app/api/exercise-plans/[id]/items/[itemId]/route",
);
const { POST: seedPlans } = require("../src/app/api/exercise-plans/seed/route");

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

const draftRaw = (overrides: Record<string, unknown> = {}) => ({
  name: "Custom Plan",
  focus: "Strength",
  difficulty: "Beginner",
  durationMinutes: 30,
  frequencyPerWeek: 3,
  description: "A custom routine",
  items: [
    { dayOfWeek: 0, name: "Push-Up", sets: 3, reps: 10 },
    { dayOfWeek: 2, name: "Squat", category: "strength", order: 1 },
  ],
  ...overrides,
});

const applyPlanUpdate = (data: Record<string, any>) => {
  const existing = planRow();
  const { items, ...rest } = data;
  const nextItems = items?.create
    ? items.create.map((item: Record<string, unknown>, index: number) =>
        itemRow({
          ...item,
          id: `new-item-${index}`,
          planId: "plan-1",
        }),
      )
    : existing.items;
  return { ...existing, ...rest, items: nextItems };
};

const ITEMS_ORDER_BY = [{ dayOfWeek: "asc" }, { order: "asc" }];
const PLANS_ORDER_BY = [{ isActive: "desc" }, { createdAt: "asc" }];

const todayKey = todayDateKey();
const currentWeek = exerciseWeekKeys(todayKey);
const weekRangeWhere = {
  date: { gte: currentWeek.weekStartKey, lte: currentWeek.weekEndKey },
};
const completionsInclude = {
  where: weekRangeWhere,
  select: { date: true, completedAt: true },
};
const planItemsInclude = {
  orderBy: ITEMS_ORDER_BY,
  include: { completions: completionsInclude },
};
const scheduledDateForCurrentWeek = (dayOfWeek: number) =>
  currentWeek.dateKeys[((dayOfWeek % 7) + 7) % 7];

beforeEach(() => {
  jest.clearAllMocks();
  mockAuth.mockResolvedValue({ userId: "test-user" });
  mockPrisma.user.findUnique.mockResolvedValue(profile);
  mockPrisma.exercisePlan.findMany.mockResolvedValue([planRow()]);
  mockPrisma.exercisePlan.findFirst.mockResolvedValue(planRow());
  mockPrisma.exercisePlan.count.mockResolvedValue(0);
  mockPrisma.exercisePlan.create.mockImplementation(async ({ data }: any) => {
    const { items, ...plan } = data;
    return planRow({
      ...plan,
      id: "plan-new",
      items: items.create.map(
        (item: Record<string, unknown>, index: number) =>
          itemRow({
            ...item,
            id: `item-new-${index}`,
            planId: "plan-new",
          }),
      ),
    });
  });
  mockPrisma.exercisePlan.update.mockImplementation(async ({ data }: any) =>
    applyPlanUpdate(data),
  );
  mockPrisma.exercisePlan.updateMany.mockResolvedValue({ count: 1 });
  mockPrisma.exercisePlan.deleteMany.mockResolvedValue({ count: 1 });
  mockPrisma.exercisePlanItem.findFirst.mockResolvedValue(itemRow());
  mockPrisma.exercisePlanItem.update.mockImplementation(async ({ data }: any) =>
    itemRow({ ...data }),
  );
  mockPrisma.exercisePlanItem.updateMany.mockResolvedValue({ count: 1 });
  mockPrisma.exerciseCompletion.upsert.mockResolvedValue({});
  mockPrisma.exerciseCompletion.deleteMany.mockResolvedValue({ count: 1 });
  mockRedis.get.mockResolvedValue(null);
  mockRedis.set.mockResolvedValue("OK");
  mockGetUserCacheVersion.mockResolvedValue(0);
  mockInvalidateUserCache.mockResolvedValue(undefined);
});

describe("parseExercisePlanDraft", () => {
  it("normalizes names, enums, description, and item defaults", () => {
    const draft = parseExercisePlanDraft({
      name: "  Core Blast  ",
      focus: "strength",
      difficulty: "intermediate",
      durationMinutes: 20,
      frequencyPerWeek: 4,
      description: "  quick core  ",
      isActive: true,
      items: [
        { dayOfWeek: 1, name: "  Plank  " },
        {
          dayOfWeek: 3,
          name: "Crunch",
          category: "STRENGTH",
          order: 5,
          sets: 3,
          reps: 12,
          durationMinutes: 5,
          calories: 0,
          notes: "  hold  ",
          muscleGroup: "Core",
        },
      ],
    });

    expect(draft).toEqual({
      name: "Core Blast",
      focus: "Strength",
      difficulty: "Intermediate",
      durationMinutes: 20,
      frequencyPerWeek: 4,
      description: "quick core",
      isActive: true,
      items: [
        {
          dayOfWeek: 1,
          order: 0,
          name: "Plank",
          category: "strength",
        },
        {
          dayOfWeek: 3,
          order: 5,
          name: "Crunch",
          category: "strength",
          muscleGroup: "Core",
          sets: 3,
          reps: 12,
          durationMinutes: 5,
          calories: 0,
          notes: "hold",
        },
      ],
    });
    expect(draft.items[0].sets).toBeUndefined();
  });

  it("accepts null/blank optional fields and omits absent ones", () => {
    const minimal = parseExercisePlanDraft({
      name: "Minimal",
      focus: "Cardio",
      difficulty: "All Levels",
      durationMinutes: 1,
      frequencyPerWeek: 1,
      items: [{ dayOfWeek: 0, name: "Walk", category: "Cardio" }],
    });
    expect(minimal.focus).toBe("Cardio");
    expect(minimal.difficulty).toBe("All Levels");
    expect(minimal.description).toBeUndefined();
    expect(minimal.isActive).toBeUndefined();
    expect(minimal.items[0].category).toBe("cardio");

    const blank = parseExercisePlanDraft(
      draftRaw({ description: "   ", items: [{ dayOfWeek: 6, name: "Walk" }] }),
    );
    expect(blank.description).toBeNull();

    const nullDescription = parseExercisePlanDraft(
      draftRaw({ description: null }),
    );
    expect(nullDescription.description).toBeNull();
  });

  const base = () => draftRaw();

  const invalidDrafts: Array<[string, unknown]> = [
    ["non-object", null],
    ["array body", []],
    ["missing name", { ...base(), name: undefined }],
    ["empty name", { ...base(), name: "   " }],
    ["long name", { ...base(), name: "x".repeat(121) }],
    ["non-string name", { ...base(), name: 12 }],
    ["invalid focus", { ...base(), focus: "Pilates" }],
    ["non-string focus", { ...base(), focus: null }],
    ["invalid difficulty", { ...base(), difficulty: "Hardcore" }],
    ["duration 0", { ...base(), durationMinutes: 0 }],
    ["duration 301", { ...base(), durationMinutes: 301 }],
    ["fractional duration", { ...base(), durationMinutes: 10.5 }],
    ["frequency 0", { ...base(), frequencyPerWeek: 0 }],
    ["frequency 8", { ...base(), frequencyPerWeek: 8 }],
    ["non-boolean isActive", { ...base(), isActive: "yes" }],
    ["too long description", { ...base(), description: "x".repeat(501) }],
    ["non-string description", { ...base(), description: 123 }],
    ["empty items", { ...base(), items: [] }],
    ["items not array", { ...base(), items: "nope" }],
    ["item not object", { ...base(), items: ["Plank"] }],
    ["missing item name", { ...base(), items: [{ dayOfWeek: 0 }] }],
    ["empty item name", { ...base(), items: [{ dayOfWeek: 0, name: " " }] }],
    [
      "long item name",
      { ...base(), items: [{ dayOfWeek: 0, name: "x".repeat(121) }] },
    ],
    ["dayOfWeek 7", { ...base(), items: [{ dayOfWeek: 7, name: "Plank" }] }],
    ["dayOfWeek -1", { ...base(), items: [{ dayOfWeek: -1, name: "Plank" }] }],
    [
      "fractional dayOfWeek",
      { ...base(), items: [{ dayOfWeek: 1.5, name: "Plank" }] },
    ],
    [
      "invalid category",
      { ...base(), items: [{ dayOfWeek: 0, name: "Plank", category: "yoga" }] },
    ],
    [
      "negative order",
      { ...base(), items: [{ dayOfWeek: 0, name: "Plank", order: -1 }] },
    ],
    [
      "sets below min",
      { ...base(), items: [{ dayOfWeek: 0, name: "Plank", sets: 0 }] },
    ],
    [
      "sets above max",
      { ...base(), items: [{ dayOfWeek: 0, name: "Plank", sets: 101 }] },
    ],
    [
      "reps above max",
      { ...base(), items: [{ dayOfWeek: 0, name: "Plank", reps: 201 }] },
    ],
    [
      "duration above max",
      { ...base(), items: [{ dayOfWeek: 0, name: "Plank", durationMinutes: 301 }] },
    ],
    [
      "negative calories",
      { ...base(), items: [{ dayOfWeek: 0, name: "Plank", calories: -1 }] },
    ],
    [
      "too long notes",
      { ...base(), items: [{ dayOfWeek: 0, name: "Plank", notes: "x".repeat(501) }] },
    ],
    [
      "too long muscleGroup",
      {
        ...base(),
        items: [{ dayOfWeek: 0, name: "Plank", muscleGroup: "x".repeat(81) }],
      },
    ],
    [
      "too many items",
      {
        ...base(),
        items: Array.from({ length: 51 }, (_, i) => ({
          dayOfWeek: 0,
          name: `Move ${i}`,
        })),
      },
    ],
  ];

  it.each(invalidDrafts)("rejects %s", (_label, body) => {
    expect(() => parseExercisePlanDraft(body)).toThrow(ValidationError);
  });
});

describe("parseExercisePlanPatch", () => {
  it("accepts valid partial updates and normalizes values", () => {
    expect(
      parseExercisePlanPatch({
        name: "  Renamed  ",
        focus: "cardio",
        difficulty: "advanced",
        durationMinutes: 10,
        frequencyPerWeek: 7,
        description: null,
        isActive: false,
        completed: true,
        items: [{ dayOfWeek: 0, name: "Run", category: "cardio" }],
      }),
    ).toEqual({
      name: "Renamed",
      focus: "Cardio",
      difficulty: "Advanced",
      durationMinutes: 10,
      frequencyPerWeek: 7,
      description: null,
      isActive: false,
      completed: true,
      items: [
        {
          dayOfWeek: 0,
          order: 0,
          name: "Run",
          category: "cardio",
        },
      ],
    });

    expect(parseExercisePlanPatch({ description: "  " })).toEqual({
      description: null,
    });
    expect(parseExercisePlanPatch({ isActive: true })).toEqual({
      isActive: true,
    });
    expect(parseExercisePlanPatch({ completed: false })).toEqual({
      completed: false,
    });
  });

  const invalidPatches: Array<[string, unknown]> = [
    ["non-object", null],
    ["array body", []],
    ["empty body", {}],
    ["unknown field only", { foo: "bar" }],
    ["empty name", { name: " " }],
    ["long name", { name: "x".repeat(121) }],
    ["invalid focus", { focus: "Yoga" }],
    ["invalid difficulty", { difficulty: "Extreme" }],
    ["duration 0", { durationMinutes: 0 }],
    ["duration 301", { durationMinutes: 301 }],
    ["fractional duration", { durationMinutes: 2.5 }],
    ["frequency 0", { frequencyPerWeek: 0 }],
    ["frequency 8", { frequencyPerWeek: 8 }],
    ["non-boolean isActive", { isActive: "true" }],
    ["non-boolean completed", { completed: "yes" }],
    ["non-string description", { description: 42 }],
    ["long description", { description: "x".repeat(501) }],
    ["empty items", { items: [] }],
    ["invalid item", { items: [{ dayOfWeek: 0, name: "" }] }],
  ];

  it.each(invalidPatches)("rejects %s", (_label, body) => {
    expect(() => parseExercisePlanPatch(body)).toThrow(ValidationError);
  });
});

describe("parseExercisePlanItemPatch", () => {
  it("accepts valid item patches and nullable clears", () => {
    expect(parseExercisePlanItemPatch({ completed: true })).toEqual({
      completed: true,
    });
    expect(
      parseExercisePlanItemPatch({
        name: "  Plank  ",
        sets: null,
        reps: 12,
        durationMinutes: null,
        notes: "   ",
      }),
    ).toEqual({
      name: "Plank",
      sets: null,
      reps: 12,
      durationMinutes: null,
      notes: null,
    });
    expect(parseExercisePlanItemPatch({ sets: 3 })).toEqual({ sets: 3 });
    expect(parseExercisePlanItemPatch({ reps: null })).toEqual({ reps: null });
    expect(parseExercisePlanItemPatch({ durationMinutes: 10 })).toEqual({
      durationMinutes: 10,
    });
    expect(parseExercisePlanItemPatch({ notes: "hold" })).toEqual({
      notes: "hold",
    });
  });

  const invalidItemPatches: Array<[string, unknown]> = [
    ["non-object", null],
    ["array body", []],
    ["empty body", {}],
    ["unknown field only", { category: "cardio" }],
    ["non-boolean completed", { completed: "true" }],
    ["empty name", { name: "   " }],
    ["long name", { name: "x".repeat(121) }],
    ["sets 0", { sets: 0 }],
    ["sets 101", { sets: 101 }],
    ["fractional sets", { sets: 1.5 }],
    ["string sets", { sets: "3" }],
    ["reps 0", { reps: 0 }],
    ["reps 201", { reps: 201 }],
    ["duration 0", { durationMinutes: 0 }],
    ["duration 301", { durationMinutes: 301 }],
    ["non-string notes", { notes: 123 }],
    ["long notes", { notes: "x".repeat(501) }],
  ];

  it.each(invalidItemPatches)("rejects %s", (_label, body) => {
    expect(() => parseExercisePlanItemPatch(body)).toThrow(ValidationError);
  });
});

describe("computePlanProgress", () => {
  it("handles empty, partial, and complete item lists", () => {
    expect(computePlanProgress([])).toEqual({
      progress: 0,
      itemCount: 0,
      completedItemCount: 0,
      completed: false,
    });

    expect(
      computePlanProgress([{ completed: true }, { completed: false }]),
    ).toEqual({
      progress: 50,
      itemCount: 2,
      completedItemCount: 1,
      completed: false,
    });

    expect(
      computePlanProgress([
        { completed: true },
        { completed: false },
        { completed: true },
      ]),
    ).toEqual({
      progress: 67,
      itemCount: 3,
      completedItemCount: 2,
      completed: false,
    });

    expect(
      computePlanProgress([{ completed: true }, { completed: true }]),
    ).toEqual({
      progress: 100,
      itemCount: 2,
      completedItemCount: 2,
      completed: true,
    });
  });
});

describe("toExercisePlanView", () => {
  it("sorts items by day/order and computes weekly progress from completions", () => {
    const monday = scheduledDateForCurrentWeek(0);
    const row = planRow({
      description: null,
      completed: false,
      completedAt: null,
      items: [
        itemRow({
          id: "b",
          dayOfWeek: 2,
          order: 0,
          completions: [{ date: scheduledDateForCurrentWeek(2) }],
        }),
        itemRow({ id: "a", dayOfWeek: 0, order: 1 }),
        itemRow({
          id: "c",
          dayOfWeek: 0,
          order: 0,
          sets: null,
          notes: "hold",
          completions: [
            {
              date: monday,
              completedAt: new Date("2026-12-21T09:30:00.000Z"),
            },
          ],
        }),
      ],
    });

    const view = toExercisePlanView(row as any, { dateKey: monday });
    expect(view.items.map((item) => item.id)).toEqual(["c", "a", "b"]);
    expect(view).toMatchObject({
      id: "plan-1",
      name: "Full Body Strength",
      focus: "Strength",
      difficulty: "Intermediate",
      durationMinutes: 45,
      frequencyPerWeek: 3,
      description: null,
      isActive: true,
      completed: false,
      progress: 67,
      itemCount: 3,
      completedItemCount: 2,
      createdAt: "2026-12-20T08:00:00.000Z",
      updatedAt: "2026-12-20T10:00:00.000Z",
      completedAt: null,
    });
    expect(view.items[0]).toMatchObject({
      id: "c",
      dayOfWeek: 0,
      order: 0,
      sets: null,
      notes: "hold",
      completed: true,
      completedAt: "2026-12-21T09:30:00.000Z",
      completedDates: [monday],
    });
    expect(view.items[1].completed).toBe(false);
    expect(view.items[1].completedAt).toBeNull();
  });

  it("derives progress and completedDates from per-date completions, not legacy flags", () => {
    const monday = scheduledDateForCurrentWeek(0);
    const row = planRow({
      completed: false,
      items: [
        itemRow({
          id: "a",
          dayOfWeek: 0,
          completed: true,
          completions: [{ date: monday }],
        }),
        itemRow({ id: "b", dayOfWeek: 1, completed: true, completions: [] }),
      ],
    });
    const view = toExercisePlanView(row as any, { dateKey: monday });
    expect(view.progress).toBe(50);
    expect(view.completed).toBe(false);
    expect(view.completedItemCount).toBe(1);
    expect(view.items[0].completed).toBe(true);
    expect(view.items[0].completedDates).toEqual([monday]);
    expect(view.items[1].completed).toBe(false);
  });

  it("keeps the plan-level completed flag independent of weekly progress", () => {
    const monday = scheduledDateForCurrentWeek(0);
    const row = planRow({
      completed: true,
      items: [
        itemRow({ id: "a", dayOfWeek: 0, completions: [{ date: monday }] }),
      ],
    });
    const view = toExercisePlanView(row as any, { dateKey: monday });
    expect(view.progress).toBe(100);
    expect(view.completed).toBe(true);
    expect(computeExerciseWeekProgress(row.items, currentWeek.weekStartKey).progress).toBe(100);
  });

  it("falls back to the plan completed flag when there are no items", () => {
    const row = planRow({
      items: [],
      completed: true,
      completedAt: new Date("2026-12-25T12:00:00.000Z"),
    });
    const view = toExercisePlanView(row as any);
    expect(view.progress).toBe(0);
    expect(view.itemCount).toBe(0);
    expect(view.completed).toBe(true);
    expect(view.completedAt).toBe("2026-12-25T12:00:00.000Z");
  });

  it("sanitizes item fields in the item view mapper", () => {
    const view = toExercisePlanItemView(
      itemRow({
        category: "invalid",
        dayOfWeek: 9,
        order: 2.5,
        muscleGroup: undefined,
        notes: undefined,
        sets: "4",
        reps: undefined,
        completed: 1 as unknown as boolean,
      }) as any,
    );
    expect(view).toEqual({
      id: "item-1",
      planId: "plan-1",
      dayOfWeek: 0,
      order: 0,
      name: "Back Squat",
      category: "strength",
      muscleGroup: null,
      sets: null,
      reps: null,
      durationMinutes: 12,
      calories: 110,
      notes: null,
      exerciseId: null,
      exercise: null,
      completed: false,
      completedAt: null,
      completedDates: [],
    });
  });
});

describe("GET /api/exercise-plans", () => {
  it("returns 401 when unauthenticated", async () => {
    mockAuth.mockResolvedValueOnce({ userId: null });
    const res = await listPlans(
      new Request("http://localhost/api/exercise-plans") as any,
    );
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: "Unauthorized" });
  });

  it("returns 404 when the user is missing", async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce(null);
    const res = await listPlans(
      new Request("http://localhost/api/exercise-plans") as any,
    );
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "User not found" });
  });

  it("returns mapped plans and caches the response with a 1-hour TTL", async () => {
    const res = await listPlans(
      new Request("http://localhost/api/exercise-plans") as any,
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.plans).toHaveLength(1);
    expect(json.plans[0]).toMatchObject({
      id: "plan-1",
      name: "Full Body Strength",
      isActive: true,
      progress: 0,
      itemCount: 1,
    });
    expect(mockPrisma.exercisePlan.findMany).toHaveBeenCalledWith({
      where: { userId: "user-1" },
      include: {
        items: {
          orderBy: ITEMS_ORDER_BY,
          include: { completions: completionsInclude },
        },
      },
      orderBy: PLANS_ORDER_BY,
    });
    expect(mockGetUserCacheVersion).toHaveBeenCalledWith("user-1");
    expect(mockRedis.get).toHaveBeenCalledWith(
      `exercise-plans:user-1:${todayKey}:v0`,
    );
    expect(mockRedis.set).toHaveBeenCalledWith(
      `exercise-plans:user-1:${todayKey}:v0`,
      { plans: json.plans },
      { ex: 60 * 60 },
    );
  });

  it("returns cached plans without querying Prisma or rewriting cache", async () => {
    const cached = {
      plans: [{ id: "cached-plan", name: "Cached" }],
    };
    mockGetUserCacheVersion.mockResolvedValueOnce(4);
    mockRedis.get.mockResolvedValueOnce(cached);

    const res = await listPlans(
      new Request("http://localhost/api/exercise-plans") as any,
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(cached);
    expect(mockRedis.get).toHaveBeenCalledWith(
      `exercise-plans:user-1:${todayKey}:v4`,
    );
    expect(mockPrisma.exercisePlan.findMany).not.toHaveBeenCalled();
    expect(mockRedis.set).not.toHaveBeenCalled();
  });

  it("returns 500 when loading fails", async () => {
    mockPrisma.exercisePlan.findMany.mockRejectedValueOnce(new Error("db down"));
    const res = await listPlans(
      new Request("http://localhost/api/exercise-plans") as any,
    );
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({
      error: "Failed to load exercise plans",
    });
  });
});

describe("POST /api/exercise-plans", () => {
  const postPlan = (body: unknown) =>
    createPlan(
      new Request("http://localhost/api/exercise-plans", {
        method: "POST",
        body: JSON.stringify(body),
      }) as any,
    );

  it("returns 401 when unauthenticated", async () => {
    mockAuth.mockResolvedValueOnce({ userId: null });
    const res = await postPlan(draftRaw());
    expect(res.status).toBe(401);
  });

  it("returns 404 when the user is missing", async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce(null);
    const res = await postPlan(draftRaw());
    expect(res.status).toBe(404);
  });

  it("returns 400 for malformed JSON and invalid drafts", async () => {
    const badJson = await createPlan(
      new Request("http://localhost/api/exercise-plans", {
        method: "POST",
        body: "{bad",
      }) as any,
    );
    expect(badJson.status).toBe(400);
    expect(await badJson.json()).toEqual({ error: "Invalid JSON body" });

    const missingItems = await postPlan(draftRaw({ items: [] }));
    expect(missingItems.status).toBe(400);
    expect(mockPrisma.exercisePlan.create).not.toHaveBeenCalled();
    expect(mockInvalidateUserCache).not.toHaveBeenCalled();
  });

  it("activates the first plan and deactivates existing active plans", async () => {
    mockPrisma.exercisePlan.count.mockResolvedValueOnce(0);
    const res = await postPlan(draftRaw());
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json).toMatchObject({
      id: "plan-new",
      name: "Custom Plan",
      focus: "Strength",
      difficulty: "Beginner",
      isActive: true,
      progress: 0,
      itemCount: 2,
    });
    expect(json.items[0]).toMatchObject({
      name: "Push-Up",
      category: "strength",
      order: 0,
      sets: 3,
      reps: 10,
      muscleGroup: null,
      durationMinutes: null,
      calories: null,
      notes: null,
    });

    expect(mockPrisma.exercisePlan.updateMany).toHaveBeenCalledWith({
      where: { userId: "user-1", isActive: true },
      data: { isActive: false },
    });
    const createArgs = mockPrisma.exercisePlan.create.mock.calls[0][0];
    expect(createArgs).toEqual({
      data: {
        userId: "user-1",
        name: "Custom Plan",
        focus: "Strength",
        difficulty: "Beginner",
        durationMinutes: 30,
        frequencyPerWeek: 3,
        description: "A custom routine",
        isActive: true,
        items: {
          create: [
            {
              dayOfWeek: 0,
              order: 0,
              name: "Push-Up",
              exerciseId: null,
              category: "strength",
              muscleGroup: null,
              sets: 3,
              reps: 10,
              durationMinutes: null,
              calories: null,
              notes: null,
            },
            {
              dayOfWeek: 2,
              order: 1,
              name: "Squat",
              exerciseId: null,
              category: "strength",
              muscleGroup: null,
              sets: null,
              reps: null,
              durationMinutes: null,
              calories: null,
              notes: null,
            },
          ],
        },
      },
      include: { items: { orderBy: ITEMS_ORDER_BY } },
    });
    expect(mockInvalidateUserCache).toHaveBeenCalledWith("user-1");
  });

  it("keeps subsequent plans inactive unless isActive is true", async () => {
    mockPrisma.exercisePlan.count.mockResolvedValueOnce(2);
    const res = await postPlan(draftRaw());
    expect(res.status).toBe(201);
    expect(mockPrisma.exercisePlan.updateMany).not.toHaveBeenCalled();
    expect(mockPrisma.exercisePlan.create.mock.calls[0][0].data.isActive).toBe(
      false,
    );
  });

  it("deactivates others when a subsequent plan explicitly requests activation", async () => {
    mockPrisma.exercisePlan.count.mockResolvedValueOnce(2);
    const res = await postPlan(draftRaw({ isActive: true }));
    expect(res.status).toBe(201);
    expect(mockPrisma.exercisePlan.updateMany).toHaveBeenCalledWith({
      where: { userId: "user-1", isActive: true },
      data: { isActive: false },
    });
    expect(mockPrisma.exercisePlan.create.mock.calls[0][0].data.isActive).toBe(
      true,
    );
  });

  it("activates the first plan even when isActive is explicitly false", async () => {
    mockPrisma.exercisePlan.count.mockResolvedValueOnce(0);
    const res = await postPlan(draftRaw({ isActive: false }));
    expect(res.status).toBe(201);
    expect(mockPrisma.exercisePlan.updateMany).toHaveBeenCalled();
    expect(mockPrisma.exercisePlan.create.mock.calls[0][0].data.isActive).toBe(
      true,
    );
  });
});

describe("/api/exercise-plans/[id]", () => {
  const idParams = (id = "plan-1") => ({ params: Promise.resolve({ id }) });

  it("GET returns 404 when missing and 200 when owned", async () => {
    mockPrisma.exercisePlan.findFirst.mockResolvedValueOnce(null);
    const missing = await getPlan(
      new Request("http://localhost/api/exercise-plans/missing") as any,
      idParams("missing"),
    );
    expect(missing.status).toBe(404);

    const found = await getPlan(
      new Request("http://localhost/api/exercise-plans/plan-1") as any,
      idParams(),
    );
    expect(found.status).toBe(200);
    expect((await found.json()).id).toBe("plan-1");
    expect(mockPrisma.exercisePlan.findFirst).toHaveBeenLastCalledWith({
      where: { id: "plan-1", userId: "user-1" },
      include: { items: planItemsInclude },
    });
  });

  it("GET returns 401 when unauthenticated", async () => {
    mockAuth.mockResolvedValueOnce({ userId: null });
    const res = await getPlan(
      new Request("http://localhost/api/exercise-plans/plan-1") as any,
      idParams(),
    );
    expect(res.status).toBe(401);
  });

  it("PATCH returns 404 when the plan is missing", async () => {
    mockPrisma.exercisePlan.findFirst.mockResolvedValueOnce(null);
    const res = await patchPlan(
      new Request("http://localhost/api/exercise-plans/missing", {
        method: "PATCH",
        body: JSON.stringify({ name: "New" }),
      }) as any,
      idParams("missing"),
    );
    expect(res.status).toBe(404);
    expect(mockPrisma.exercisePlan.update).not.toHaveBeenCalled();
  });

  it("PATCH rejects empty, invalid, and malformed bodies", async () => {
    const patch = (body: string) =>
      patchPlan(
        new Request("http://localhost/api/exercise-plans/plan-1", {
          method: "PATCH",
          body,
        }) as any,
        idParams(),
      );

    const malformed = await patch("{bad");
    expect(malformed.status).toBe(400);
    expect(await malformed.json()).toEqual({ error: "Invalid JSON body" });

    const empty = await patch(JSON.stringify({ foo: "bar" }));
    expect(empty.status).toBe(400);

    const invalid = await patch(JSON.stringify({ completed: "true" }));
    expect(invalid.status).toBe(400);
    expect(mockPrisma.exercisePlan.update).not.toHaveBeenCalled();
  });

  it("PATCH completed true sets completedAt and returns the view", async () => {
    mockPrisma.exercisePlan.update.mockImplementationOnce(
      async ({ data }: any) => planRow({ ...data, items: [] }),
    );
    const res = await patchPlan(
      new Request("http://localhost/api/exercise-plans/plan-1", {
        method: "PATCH",
        body: JSON.stringify({ completed: true }),
      }) as any,
      idParams(),
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.completed).toBe(true);
    expect(typeof json.completedAt).toBe("string");
    expect(mockPrisma.exercisePlan.update).toHaveBeenCalledWith({
      where: { id: "plan-1", userId: "user-1" },
      data: { completed: true, completedAt: expect.any(Date) },
      include: { items: planItemsInclude },
    });
    expect(mockPrisma.exercisePlanItem.updateMany).not.toHaveBeenCalled();
    expect(mockInvalidateUserCache).toHaveBeenCalledWith("user-1");
  });

  it("PATCH completed false clears completedAt", async () => {
    mockPrisma.exercisePlan.findFirst.mockResolvedValueOnce(
      planRow({
        completed: true,
        completedAt: new Date("2026-12-25T12:00:00.000Z"),
      }),
    );
    mockPrisma.exercisePlan.update.mockImplementationOnce(
      async ({ data }: any) => planRow({ ...data, items: [] }),
    );
    const res = await patchPlan(
      new Request("http://localhost/api/exercise-plans/plan-1", {
        method: "PATCH",
        body: JSON.stringify({ completed: false }),
      }) as any,
      idParams(),
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.completed).toBe(false);
    expect(json.completedAt).toBeNull();
    expect(mockPrisma.exercisePlan.update).toHaveBeenCalledWith({
      where: { id: "plan-1", userId: "user-1" },
      data: { completed: false, completedAt: null },
      include: { items: planItemsInclude },
    });
    expect(mockPrisma.exercisePlanItem.updateMany).not.toHaveBeenCalled();
  });

  it("PATCH isActive true deactivates other plans for the user", async () => {
    const res = await patchPlan(
      new Request("http://localhost/api/exercise-plans/plan-1", {
        method: "PATCH",
        body: JSON.stringify({ isActive: true }),
      }) as any,
      idParams(),
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.isActive).toBe(true);
    expect(mockPrisma.exercisePlan.updateMany).toHaveBeenCalledWith({
      where: {
        userId: "user-1",
        isActive: true,
        id: { not: "plan-1" },
      },
      data: { isActive: false },
    });
    expect(mockPrisma.exercisePlan.update).toHaveBeenCalledWith({
      where: { id: "plan-1", userId: "user-1" },
      data: { isActive: true },
      include: { items: planItemsInclude },
    });
    expect(mockInvalidateUserCache).toHaveBeenCalledWith("user-1");
  });

  it("PATCH isActive false does not deactivate other plans", async () => {
    const res = await patchPlan(
      new Request("http://localhost/api/exercise-plans/plan-1", {
        method: "PATCH",
        body: JSON.stringify({ isActive: false }),
      }) as any,
      idParams(),
    );
    expect(res.status).toBe(200);
    expect(mockPrisma.exercisePlan.updateMany).not.toHaveBeenCalled();
    expect(mockPrisma.exercisePlan.update).toHaveBeenCalledWith({
      where: { id: "plan-1", userId: "user-1" },
      data: { isActive: false },
      include: { items: planItemsInclude },
    });
  });

  it("PATCH updates scalar fields and can clear description", async () => {
    const res = await patchPlan(
      new Request("http://localhost/api/exercise-plans/plan-1", {
        method: "PATCH",
        body: JSON.stringify({
          name: "  Renamed  ",
          focus: "cardio",
          difficulty: "All Levels",
          durationMinutes: 50,
          frequencyPerWeek: 5,
          description: "   ",
        }),
      }) as any,
      idParams(),
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json).toMatchObject({
      name: "Renamed",
      focus: "Cardio",
      difficulty: "All Levels",
      durationMinutes: 50,
      frequencyPerWeek: 5,
      description: null,
    });
    expect(mockPrisma.exercisePlan.update).toHaveBeenCalledWith({
      where: { id: "plan-1", userId: "user-1" },
      data: {
        name: "Renamed",
        focus: "Cardio",
        difficulty: "All Levels",
        durationMinutes: 50,
        frequencyPerWeek: 5,
        description: null,
      },
      include: { items: planItemsInclude },
    });
  });

  it("PATCH metadata-only edit with unchanged items preserves item completion", async () => {
    const todayIndex = currentWeek.dateKeys.indexOf(todayKey);
    const completedItem = itemRow({
      dayOfWeek: todayIndex,
      completions: [{ date: todayKey, completedAt: new Date() }],
    });
    mockPrisma.exercisePlan.findFirst.mockResolvedValueOnce(
      planRow({
        name: "Full Body Strength",
        completed: false,
        items: [completedItem],
      }),
    );
    mockPrisma.exercisePlan.update.mockImplementationOnce(async ({ data }: any) => ({
      ...planRow({ items: [completedItem] }),
      ...data,
      items: [completedItem],
    }));

    const res = await patchPlan(
      new Request("http://localhost/api/exercise-plans/plan-1", {
        method: "PATCH",
        body: JSON.stringify({
          name: "Renamed Strength",
          items: [
            {
              dayOfWeek: todayIndex,
              order: 0,
              name: "Back Squat",
              category: "strength",
              muscleGroup: "Legs",
              sets: 4,
              reps: 8,
              durationMinutes: 12,
              calories: 110,
              notes: null,
            },
          ],
        }),
      }) as any,
      idParams(),
    );

    expect(res.status).toBe(200);
    const updateData = mockPrisma.exercisePlan.update.mock.calls.at(-1)[0].data;
    expect(updateData).toEqual({ name: "Renamed Strength" });
    const json = await res.json();
    expect(json.name).toBe("Renamed Strength");
    expect(json.items[0].completed).toBe(true);
    expect(json.progress).toBe(100);
  });

  it("PATCH metadata-only edit with per-day stored orders and global form indexes preserves completion", async () => {
    const dayOneA = itemRow({
      id: "i-1",
      dayOfWeek: 0,
      order: 0,
      name: "Squat",
      completions: [{ date: scheduledDateForCurrentWeek(0) }],
    });
    const dayOneB = itemRow({
      id: "i-2",
      dayOfWeek: 0,
      order: 1,
      name: "Bench Press",
      completed: false,
    });
    const dayThree = itemRow({
      id: "i-3",
      dayOfWeek: 2,
      order: 0,
      name: "Deadlift",
      completed: false,
    });
    mockPrisma.exercisePlan.findFirst.mockResolvedValueOnce(
      planRow({
        name: "Old Name",
        items: [dayOneA, dayOneB, dayThree],
      }),
    );
    mockPrisma.exercisePlan.update.mockImplementationOnce(async ({ data }: any) => ({
      ...planRow({ items: [dayOneA, dayOneB, dayThree] }),
      ...data,
      items: [dayOneA, dayOneB, dayThree],
    }));

    const res = await patchPlan(
      new Request("http://localhost/api/exercise-plans/plan-1", {
        method: "PATCH",
        body: JSON.stringify({
          name: "New Name",
          items: [
            {
              dayOfWeek: 0,
              order: 0,
              name: "Squat",
              category: "strength",
              muscleGroup: "Legs",
              sets: 4,
              reps: 8,
              durationMinutes: 12,
              calories: 110,
              notes: null,
            },
            {
              dayOfWeek: 0,
              order: 1,
              name: "Bench Press",
              category: "strength",
              muscleGroup: "Legs",
              sets: 4,
              reps: 8,
              durationMinutes: 12,
              calories: 110,
              notes: null,
            },
            {
              dayOfWeek: 2,
              order: 2,
              name: "Deadlift",
              category: "strength",
              muscleGroup: "Legs",
              sets: 4,
              reps: 8,
              durationMinutes: 12,
              calories: 110,
              notes: null,
            },
          ],
        }),
      }) as any,
      idParams(),
    );

    expect(res.status).toBe(200);
    const updateData = mockPrisma.exercisePlan.update.mock.calls.at(-1)[0].data;
    expect(updateData).toEqual({ name: "New Name" });
    const json = await res.json();
    expect(
      json.items.find((item: any) => item.id === "i-1").completedDates,
    ).toContain(scheduledDateForCurrentWeek(0));
    expect(json.completedItemCount).toBe(1);
    expect(json.progress).toBe(33);
  });

  it("PATCH items replaces all items and resets completion", async () => {
    mockPrisma.exercisePlan.findFirst.mockResolvedValueOnce(
      planRow({
        completed: true,
        completedAt: new Date("2026-12-25T12:00:00.000Z"),
      }),
    );
    const res = await patchPlan(
      new Request("http://localhost/api/exercise-plans/plan-1", {
        method: "PATCH",
        body: JSON.stringify({
          items: [
            { dayOfWeek: 1, name: "Lunge", sets: 3 },
            { dayOfWeek: 4, name: "Row", category: "cardio" },
          ],
        }),
      }) as any,
      idParams(),
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.items.map((item: any) => item.name)).toEqual(["Lunge", "Row"]);
    expect(json).toMatchObject({
      itemCount: 2,
      completedItemCount: 0,
      progress: 0,
      completed: false,
      completedAt: null,
    });
    expect(mockPrisma.exercisePlan.update).toHaveBeenCalledWith({
      where: { id: "plan-1", userId: "user-1" },
      data: {
        completed: false,
        completedAt: null,
        items: {
          deleteMany: {},
          create: [
            {
              dayOfWeek: 1,
              order: 0,
              name: "Lunge",
              exerciseId: null,
              category: "strength",
              muscleGroup: null,
              sets: 3,
              reps: null,
              durationMinutes: null,
              calories: null,
              notes: null,
            },
            {
              dayOfWeek: 4,
              order: 1,
              name: "Row",
              exerciseId: null,
              category: "cardio",
              muscleGroup: null,
              sets: null,
              reps: null,
              durationMinutes: null,
              calories: null,
              notes: null,
            },
          ],
        },
      },
      include: { items: planItemsInclude },
    });
  });

  it("PATCH items with explicit plan completed keeps only the archive flag", async () => {
    const res = await patchPlan(
      new Request("http://localhost/api/exercise-plans/plan-1", {
        method: "PATCH",
        body: JSON.stringify({
          items: [{ dayOfWeek: 0, name: "Plank" }],
          completed: true,
        }),
      }) as any,
      idParams(),
    );
    expect(res.status).toBe(200);
    const data = mockPrisma.exercisePlan.update.mock.calls[0][0].data;
    expect(data).toEqual({
      completed: true,
      completedAt: expect.any(Date),
      items: {
        deleteMany: {},
        create: [
          {
            dayOfWeek: 0,
            order: 0,
            name: "Plank",
            exerciseId: null,
            category: "strength",
            muscleGroup: null,
            sets: null,
            reps: null,
            durationMinutes: null,
            calories: null,
            notes: null,
          },
        ],
      },
    });
  });

  it("DELETE returns 404 when the plan is missing", async () => {
    mockPrisma.exercisePlan.findFirst.mockResolvedValueOnce(null);
    const res = await deletePlan(
      new Request("http://localhost/api/exercise-plans/missing", {
        method: "DELETE",
      }) as any,
      idParams("missing"),
    );
    expect(res.status).toBe(404);
    expect(mockPrisma.exercisePlan.deleteMany).not.toHaveBeenCalled();
    expect(mockInvalidateUserCache).not.toHaveBeenCalled();
  });

  it("DELETE removes an inactive plan without promotion", async () => {
    mockPrisma.exercisePlan.findFirst.mockResolvedValueOnce(
      planRow({ isActive: false }),
    );
    const res = await deletePlan(
      new Request("http://localhost/api/exercise-plans/plan-1", {
        method: "DELETE",
      }) as any,
      idParams(),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ success: true });
    expect(mockPrisma.exercisePlan.deleteMany).toHaveBeenCalledWith({
      where: { id: "plan-1", userId: "user-1" },
    });
    expect(mockPrisma.exercisePlan.findFirst).toHaveBeenCalledTimes(1);
    expect(mockPrisma.exercisePlan.update).not.toHaveBeenCalled();
    expect(mockInvalidateUserCache).toHaveBeenCalledWith("user-1");
  });

  it("DELETE of an active plan promotes the oldest remaining plan", async () => {
    mockPrisma.exercisePlan.findFirst
      .mockResolvedValueOnce(planRow({ isActive: true }))
      .mockResolvedValueOnce(planRow({ id: "plan-2", isActive: false }));
    const res = await deletePlan(
      new Request("http://localhost/api/exercise-plans/plan-1", {
        method: "DELETE",
      }) as any,
      idParams(),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ success: true });
    expect(mockPrisma.exercisePlan.findFirst).toHaveBeenLastCalledWith({
      where: { userId: "user-1" },
      orderBy: { createdAt: "asc" },
    });
    expect(mockPrisma.exercisePlan.update).toHaveBeenCalledWith({
      where: { id: "plan-2", userId: "user-1" },
      data: { isActive: true },
    });
    expect(mockInvalidateUserCache).toHaveBeenCalledWith("user-1");
  });

  it("DELETE of the last active plan succeeds without promotion", async () => {
    mockPrisma.exercisePlan.findFirst
      .mockResolvedValueOnce(planRow({ isActive: true }))
      .mockResolvedValueOnce(null);
    const res = await deletePlan(
      new Request("http://localhost/api/exercise-plans/plan-1", {
        method: "DELETE",
      }) as any,
      idParams(),
    );
    expect(res.status).toBe(200);
    expect(mockPrisma.exercisePlan.update).not.toHaveBeenCalled();
    expect(mockInvalidateUserCache).toHaveBeenCalledWith("user-1");
  });
});

describe("PATCH /api/exercise-plans/[id]/items/[itemId]", () => {
  const itemParams = (id = "plan-1", itemId = "item-1") => ({
    params: Promise.resolve({ id, itemId }),
  });

  const patchItem = (body: unknown, id = "plan-1", itemId = "item-1") =>
    patchPlanItem(
      new Request(
        `http://localhost/api/exercise-plans/${id}/items/${itemId}`,
        {
          method: "PATCH",
          body: JSON.stringify(body),
        },
      ) as any,
      itemParams(id, itemId),
    );

  it("returns 401 when unauthenticated", async () => {
    mockAuth.mockResolvedValueOnce({ userId: null });
    const res = await patchItem({ completed: true });
    expect(res.status).toBe(401);
  });

  it("returns 404 when the user is missing", async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce(null);
    const res = await patchItem({ completed: true });
    expect(res.status).toBe(404);
  });

  it("returns 404 when the parent plan is not owned or missing", async () => {
    mockPrisma.exercisePlan.findFirst.mockResolvedValueOnce(null);
    const res = await patchItem({ completed: true });
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "Exercise plan not found" });
    expect(mockPrisma.exercisePlanItem.updateMany).not.toHaveBeenCalled();
    expect(mockPrisma.exerciseCompletion.upsert).not.toHaveBeenCalled();
  });

  it("returns 404 when the item does not belong to the plan", async () => {
    mockPrisma.exercisePlan.findFirst.mockResolvedValueOnce({ id: "plan-1" });
    mockPrisma.exercisePlanItem.findFirst.mockResolvedValueOnce(null);
    const res = await patchItem({ completed: true });
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({
      error: "Exercise plan item not found",
    });
    expect(mockPrisma.exercisePlanItem.updateMany).not.toHaveBeenCalled();
  });

  it("rejects malformed JSON and empty or invalid patches", async () => {
    const malformed = await patchPlanItem(
      new Request("http://localhost/api/exercise-plans/plan-1/items/item-1", {
        method: "PATCH",
        body: "{bad",
      }) as any,
      itemParams(),
    );
    expect(malformed.status).toBe(400);
    expect(await malformed.json()).toEqual({ error: "Invalid JSON body" });

    const empty = await patchItem({});
    expect(empty.status).toBe(400);

    const invalid = await patchItem({ completed: "true" });
    expect(invalid.status).toBe(400);

    const invalidDate = await patchItem({ completed: true, date: "26-12-2026" });
    expect(invalidDate.status).toBe(400);
    expect(mockPrisma.exerciseCompletion.upsert).not.toHaveBeenCalled();
    expect(mockPrisma.exerciseCompletion.deleteMany).not.toHaveBeenCalled();
  });

  it("toggling an item complete upserts a completion for the requested date", async () => {
    const date = scheduledDateForCurrentWeek(5);
    const itemDone = itemRow({
      id: "item-1",
      dayOfWeek: 5,
      completions: [
        { date, completedAt: new Date("2026-12-26T09:00:00.000Z") },
      ],
    });
    const itemOther = itemRow({
      id: "item-2",
      planId: "plan-1",
      dayOfWeek: 2,
      completions: [],
    });
    mockPrisma.exercisePlan.findFirst
      .mockResolvedValueOnce({ id: "plan-1" })
      .mockResolvedValueOnce(
        planRow({ completed: false, completedAt: null, items: [itemDone, itemOther] }),
      );
    mockPrisma.exercisePlanItem.findFirst.mockResolvedValueOnce({ id: "item-1" });

    const res = await patchItem({ completed: true, date });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json).toMatchObject({
      id: "plan-1",
      completed: false,
      progress: 50,
      itemCount: 2,
      completedItemCount: 1,
    });
    expect(json.items.find((item: any) => item.id === "item-1")).toMatchObject({
      completed: true,
      completedDates: [date],
    });

    expect(mockPrisma.exerciseCompletion.upsert).toHaveBeenCalledWith({
      where: { planItemId_date: { planItemId: "item-1", date } },
      create: {
        userId: "user-1",
        planItemId: "item-1",
        date,
        completedAt: expect.any(Date),
      },
      update: { completedAt: expect.any(Date) },
    });
    expect(mockPrisma.exerciseCompletion.deleteMany).not.toHaveBeenCalled();
    expect(mockPrisma.exercisePlanItem.updateMany).not.toHaveBeenCalled();
    expect(mockPrisma.exercisePlan.update).not.toHaveBeenCalled();
    expect(mockInvalidateUserCache).toHaveBeenCalledWith("user-1");
    expect(mockPrisma.$transaction).toHaveBeenLastCalledWith(
      expect.any(Function),
      { isolationLevel: "Serializable" },
    );
  });

  it("uses today's date when the request omits date", async () => {
    const itemDone = itemRow({
      id: "item-1",
      completions: [{ date: todayKey, completedAt: new Date() }],
    });
    mockPrisma.exercisePlan.findFirst
      .mockResolvedValueOnce({ id: "plan-1" })
      .mockResolvedValueOnce(planRow({ items: [itemDone] }));
    mockPrisma.exercisePlanItem.findFirst.mockResolvedValueOnce({ id: "item-1" });

    const res = await patchItem({ completed: true });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.items[0]).toMatchObject({
      completed: true,
      completedDates: [todayKey],
    });
    expect(mockPrisma.exerciseCompletion.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          planItemId_date: { planItemId: "item-1", date: todayKey },
        },
      }),
    );
  });

  it("toggling an item incomplete deletes that date's completion", async () => {
    const date = scheduledDateForCurrentWeek(5);
    const itemUndone = itemRow({
      id: "item-1",
      dayOfWeek: 5,
      completions: [],
    });
    mockPrisma.exercisePlan.findFirst
      .mockResolvedValueOnce({ id: "plan-1" })
      .mockResolvedValueOnce(
        planRow({ completed: false, completedAt: null, items: [itemUndone] }),
      );
    mockPrisma.exercisePlanItem.findFirst.mockResolvedValueOnce({ id: "item-1" });

    const res = await patchItem({ completed: false, date });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.items[0]).toMatchObject({
      completed: false,
      completedDates: [],
    });
    expect(mockPrisma.exerciseCompletion.deleteMany).toHaveBeenCalledWith({
      where: { userId: "user-1", planItemId: "item-1", date },
    });
    expect(mockPrisma.exerciseCompletion.upsert).not.toHaveBeenCalled();
    expect(mockPrisma.exercisePlan.update).not.toHaveBeenCalled();
  });

  it("updates editable metadata without touching completions", async () => {
    const itemUpdated = itemRow({
      id: "item-1",
      name: "Plank",
      sets: null,
      reps: 4,
      durationMinutes: null,
      notes: "hold",
      completions: [],
    });
    mockPrisma.exercisePlan.findFirst
      .mockResolvedValueOnce({ id: "plan-1" })
      .mockResolvedValueOnce(planRow({ items: [itemUpdated] }));
    mockPrisma.exercisePlanItem.findFirst.mockResolvedValueOnce({ id: "item-1" });

    const res = await patchItem({
      name: "  Plank  ",
      sets: null,
      reps: 4,
      durationMinutes: null,
      notes: " hold ",
    });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.items[0]).toMatchObject({
      name: "Plank",
      sets: null,
      reps: 4,
      durationMinutes: null,
      notes: "hold",
    });
    expect(mockPrisma.exercisePlanItem.updateMany).toHaveBeenCalledWith({
      where: {
        id: "item-1",
        planId: "plan-1",
        plan: { userId: "user-1" },
      },
      data: {
        name: "Plank",
        sets: null,
        reps: 4,
        durationMinutes: null,
        notes: "hold",
      },
    });
    expect(mockPrisma.exerciseCompletion.upsert).not.toHaveBeenCalled();
    expect(mockPrisma.exerciseCompletion.deleteMany).not.toHaveBeenCalled();
  });

  it("returns 500 when completion upsert throws", async () => {
    mockPrisma.exercisePlan.findFirst.mockResolvedValueOnce({ id: "plan-1" });
    mockPrisma.exercisePlanItem.findFirst.mockResolvedValueOnce({ id: "item-1" });
    mockPrisma.exerciseCompletion.upsert.mockRejectedValueOnce(new Error("fail"));
    const res = await patchItem({ completed: true });
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({
      error: "Failed to update exercise plan item",
    });
  });
});

describe("POST /api/exercise-plans/seed", () => {
  const seed = () =>
    seedPlans(
      new Request("http://localhost/api/exercise-plans/seed", {
        method: "POST",
      }) as any,
    );

  const allTemplatePlans = () =>
    STARTER_PLAN_TEMPLATES.map((template, index) =>
      planRow({
        id: `plan-${index}`,
        name: template.name,
        focus: template.focus,
        difficulty: template.difficulty,
        durationMinutes: template.durationMinutes,
        frequencyPerWeek: template.frequencyPerWeek,
        description: template.description,
        isActive: index === 0,
        items: template.items.map((item, itemIndex) =>
          itemRow({
            ...item,
            id: `item-${index}-${itemIndex}`,
            planId: `plan-${index}`,
          }),
        ),
      }),
    );

  it("returns 401 when unauthenticated", async () => {
    mockAuth.mockResolvedValueOnce({ userId: null });
    const res = await seed();
    expect(res.status).toBe(401);
  });

  it("returns 404 when the user is missing", async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce(null);
    const res = await seed();
    expect(res.status).toBe(404);
  });

  it("skips existing starter names and returns created 0", async () => {
    const existing = allTemplatePlans();
    mockPrisma.exercisePlan.findMany.mockResolvedValueOnce(existing);

    const res = await seed();
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.created).toBe(0);
    expect(json.plans).toHaveLength(STARTER_PLAN_TEMPLATES.length);
    expect(json.plans[0]).toMatchObject({
      id: "plan-0",
      name: "Full Body Strength",
      isActive: true,
    });
    expect(mockPrisma.exercisePlan.create).not.toHaveBeenCalled();
    expect(mockPrisma.exercisePlan.findMany).toHaveBeenCalledTimes(1);
    expect(mockInvalidateUserCache).not.toHaveBeenCalled();
  });

  it("creates missing starter plans and keeps them inactive when an active plan exists", async () => {
    const existingActive = planRow({
      id: "existing",
      name: "Existing Plan",
      isActive: true,
    });
    const finalPlans = allTemplatePlans();
    mockPrisma.exercisePlan.findMany
      .mockResolvedValueOnce([existingActive])
      .mockResolvedValueOnce(finalPlans);

    const res = await seed();
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.created).toBe(STARTER_PLAN_TEMPLATES.length);
    expect(json.plans).toHaveLength(STARTER_PLAN_TEMPLATES.length);

    expect(mockPrisma.exercisePlan.create).toHaveBeenCalledTimes(
      STARTER_PLAN_TEMPLATES.length,
    );
    STARTER_PLAN_TEMPLATES.forEach((template, index) => {
      const call = mockPrisma.exercisePlan.create.mock.calls[index][0];
      expect(call).toEqual({
        data: {
          userId: "user-1",
          name: template.name,
          focus: template.focus,
          difficulty: template.difficulty,
          durationMinutes: template.durationMinutes,
          frequencyPerWeek: template.frequencyPerWeek,
          description: template.description,
          isActive: false,
          items: {
            create: template.items.map((item, itemIndex) => ({
              dayOfWeek: item.dayOfWeek,
              order: item.order ?? itemIndex,
              name: item.name,
              exerciseId: item.exerciseId ?? null,
              category: item.category ?? "strength",
              muscleGroup: item.muscleGroup ?? null,
              sets: item.sets ?? null,
              reps: item.reps ?? null,
              durationMinutes: item.durationMinutes ?? null,
              calories: item.calories ?? null,
              notes: item.notes ?? null,
            })),
          },
        },
      });
    });
    expect(mockInvalidateUserCache).toHaveBeenCalledWith("user-1");
  });

  it("skips existing starter names and creates only missing ones", async () => {
    const existingStarter = planRow({
      id: "existing",
      name: "Full Body Strength",
      isActive: true,
    });
    mockPrisma.exercisePlan.findMany
      .mockResolvedValueOnce([existingStarter])
      .mockResolvedValueOnce(allTemplatePlans());

    const res = await seed();
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.created).toBe(STARTER_PLAN_TEMPLATES.length - 1);
    expect(
      mockPrisma.exercisePlan.create.mock.calls.map(
        ([args]: any[]) => args.data.name,
      ),
    ).toEqual(STARTER_PLAN_TEMPLATES.slice(1).map((template) => template.name));
    expect(
      mockPrisma.exercisePlan.create.mock.calls.every(
        ([args]: any[]) => args.data.isActive === false,
      ),
    ).toBe(true);
    expect(mockInvalidateUserCache).toHaveBeenCalledWith("user-1");
  });

  it("creates missing plans and activates the first when the user has none", async () => {
    const finalPlans = allTemplatePlans();
    mockPrisma.exercisePlan.findMany
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce(finalPlans);

    const res = await seed();
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.created).toBe(STARTER_PLAN_TEMPLATES.length);
    expect(json.plans[0].isActive).toBe(true);

    const activeFlags = mockPrisma.exercisePlan.create.mock.calls.map(
      ([args]: any[]) => args.data.isActive,
    );
    expect(activeFlags).toEqual([true, false, false, false, false, false]);
    expect(mockPrisma.exercisePlan.create.mock.calls[0][0].data.name).toBe(
      "Full Body Strength",
    );
    expect(mockInvalidateUserCache).toHaveBeenCalledWith("user-1");
  });

  it("activates the first created starter when existing plans are all inactive", async () => {
    const inactiveExisting = planRow({
      id: "custom",
      name: "My Custom Plan",
      isActive: false,
    });
    mockPrisma.exercisePlan.findMany
      .mockResolvedValueOnce([inactiveExisting])
      .mockResolvedValueOnce([
        ...allTemplatePlans(),
        inactiveExisting,
      ]);

    const res = await seed();
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.created).toBe(STARTER_PLAN_TEMPLATES.length);

    const activeFlags = mockPrisma.exercisePlan.create.mock.calls.map(
      ([args]: any[]) => args.data.isActive,
    );
    expect(activeFlags[0]).toBe(true);
    expect(activeFlags.slice(1).every((flag: boolean) => flag === false)).toBe(
      true,
    );
    expect(mockInvalidateUserCache).toHaveBeenCalledWith("user-1");
  });
});
