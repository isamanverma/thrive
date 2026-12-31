const mockPrisma: Record<string, any> = {
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    upsert: jest.fn(),
  },
  userPreference: {
    findUnique: jest.fn(),
    create: jest.fn(),
    upsert: jest.fn(),
  },
  progress: { findMany: jest.fn(), findFirst: jest.fn() },
  mealEntry: { findMany: jest.fn() },
  exercisePlan: { findMany: jest.fn() },
  exerciseActivity: { findMany: jest.fn() },
  notification: { findMany: jest.fn() },
  emailLog: { findMany: jest.fn() },
};

jest.mock("../src/lib/prisma", () => ({ prisma: mockPrisma }));

const mockInvalidateUserCache = jest.fn(async (..._args: unknown[]) => undefined);
jest.mock("../src/lib/redis", () => ({
  invalidateUserCache: (...args: unknown[]) =>
    mockInvalidateUserCache(...(args as [string])),
}));

const mockAuth = jest.fn();
jest.mock("@clerk/nextjs/server", () => ({ auth: () => mockAuth() }));

const { GET: getUser, PATCH: patchUser } = require("../src/app/api/user/route");
const {
  GET: getPreferences,
  PATCH: patchPreferences,
} = require("../src/app/api/user/preferences/route");
const { GET: exportUserData } = require("../src/app/api/user/export/route");

const baseUser = {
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
  diet_preference: "None",
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
};

function jsonRequest(body: unknown, url = "http://localhost/api/user") {
  return new Request(url, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("GET/PATCH /api/user", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAuth.mockResolvedValue({ userId: "test-user" });
    mockPrisma.user.findUnique.mockResolvedValue(baseUser);
    mockPrisma.progress.findFirst.mockResolvedValue(null);
  });

  it("returns 401 when unauthenticated", async () => {
    mockAuth.mockResolvedValueOnce({ userId: null });
    const res = await getUser();
    expect(res.status).toBe(401);
  });

  it("returns the profile and computed targets", async () => {
    const res = await getUser();
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.user.email).toBe("test@example.com");
    expect(data.user.clerkId).toBeUndefined();
    expect(data.targets.calories).toBeGreaterThan(0);
    expect(data.latestWeight).toBeNull();
    expect(data.effectiveWeight).toBe(80);
    expect(mockInvalidateUserCache).not.toHaveBeenCalled();
  });

  it("uses the latest weigh-in over profile weight for recommended targets", async () => {
    mockPrisma.progress.findFirst.mockResolvedValueOnce({ weight: 70 });
    const { computeTargets } = require("../src/lib/nutritionTargets");

    const res = await getUser();
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.latestWeight).toBe(70);
    expect(data.effectiveWeight).toBe(70);
    expect(data.targets).toEqual(
      computeTargets({ ...baseUser, weight: 70 }),
    );
    expect(mockPrisma.progress.findFirst).toHaveBeenCalledWith({
      where: { userId: "user-1", weight: { not: null } },
      orderBy: [{ date: "desc" }, { id: "desc" }],
      select: { weight: true },
    });
  });

  it("provisions a missing user with a race-safe upsert", async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce(null);
    mockPrisma.user.upsert.mockImplementationOnce(async ({ create }: any) => ({
      ...baseUser,
      ...create,
      id: "user-new",
    }));

    const res = await getUser();
    expect(res.status).toBe(200);
    expect(mockPrisma.user.upsert).toHaveBeenCalledWith({
      where: { clerkId: "test-user" },
      update: {},
      create: {
        clerkId: "test-user",
        email: "test-user@placeholder.local",
      },
    });
    expect((await res.json()).user.email).toBe(
      "test-user@placeholder.local",
    );
  });

  it("updates valid profile fields and returns fresh targets", async () => {
    mockPrisma.user.update.mockImplementation(async ({ data }: any) => ({
      ...baseUser,
      ...data,
    }));

    const res = await patchUser(
      jsonRequest({
        name: "Updated Name",
        age: 35,
        weight: 72.5,
        height: 178,
        sex: "Female",
        activityLevel: "Very Active",
        goals: ["Build Muscle", "Gain Strength"],
        diet_preference: ["Vegetarian", "Gluten-Free"],
      }),
    );

    expect(res.status).toBe(200);
    expect(mockPrisma.user.update).toHaveBeenCalledWith({
      where: { id: "user-1" },
      data: expect.objectContaining({
        name: "Updated Name",
        age: 35,
        weight: 72.5,
        height: 178,
        sex: "Female",
        activityLevel: "Very Active",
        goals: "Build Muscle, Gain Strength",
        diet_preference: "Vegetarian, Gluten-Free",
      }),
    });
    const data = await res.json();
    expect(data.user.name).toBe("Updated Name");
    expect(data.targets.calories).toBeGreaterThan(0);
    expect(mockInvalidateUserCache).toHaveBeenCalledWith("user-1");
  });

  it("deduplicates repeated tokens in list fields", async () => {
    mockPrisma.user.update.mockImplementation(async ({ data }: any) => ({
      ...baseUser,
      ...data,
    }));

    const res = await patchUser(
      jsonRequest({ diet_preference: "None, None" }),
    );
    expect(res.status).toBe(200);
    expect(mockPrisma.user.update).toHaveBeenCalledWith({
      where: { id: "user-1" },
      data: { diet_preference: "None" },
    });
  });

  it("saves and clears custom daily targets", async () => {
    mockPrisma.user.update.mockImplementation(async ({ data }: any) => ({
      ...baseUser,
      ...data,
    }));

    const saved = await patchUser(
      jsonRequest({
        targetCalories: 2350,
        targetProtein: 180,
        targetCarbs: 260,
        targetFat: 75,
      }),
    );
    expect(saved.status).toBe(200);
    expect(mockPrisma.user.update).toHaveBeenCalledWith({
      where: { id: "user-1" },
      data: {
        targetCalories: 2350,
        targetProtein: 180,
        targetCarbs: 260,
        targetFat: 75,
      },
    });
    const savedData = await saved.json();
    expect(savedData.user.targetCalories).toBe(2350);
    expect(savedData.targets).toEqual({
      calories: 2350,
      protein: 180,
      carbs: 260,
      fat: 75,
    });

    mockPrisma.user.update.mockClear();
    const cleared = await patchUser(
      jsonRequest({
        targetCalories: null,
        targetProtein: null,
        targetCarbs: null,
        targetFat: null,
      }),
    );
    expect(cleared.status).toBe(200);
    expect(mockPrisma.user.update).toHaveBeenCalledWith({
      where: { id: "user-1" },
      data: {
        targetCalories: null,
        targetProtein: null,
        targetCarbs: null,
        targetFat: null,
      },
    });
    const clearedData = await cleared.json();
    expect(clearedData.user.targetCalories).toBeNull();
    expect(clearedData.targets.calories).toBeGreaterThan(0);
  });

  it("rejects partial or out-of-range custom targets", async () => {
    mockPrisma.user.update.mockClear();
    const partial = await patchUser(jsonRequest({ targetCalories: 2200 }));
    expect(partial.status).toBe(400);

    const mixed = await patchUser(
      jsonRequest({
        targetCalories: 2200,
        targetProtein: null,
        targetCarbs: null,
        targetFat: null,
      }),
    );
    expect(mixed.status).toBe(400);

    const outOfRange = await patchUser(
      jsonRequest({
        targetCalories: 100,
        targetProtein: 150,
        targetCarbs: 200,
        targetFat: 65,
      }),
    );
    expect(outOfRange.status).toBe(400);

    const nonInteger = await patchUser(
      jsonRequest({
        targetCalories: 2200.5,
        targetProtein: 150,
        targetCarbs: 200,
        targetFat: 65,
      }),
    );
    expect(nonInteger.status).toBe(400);
    expect(mockPrisma.user.update).not.toHaveBeenCalled();
  });

  it("rejects invalid age, email changes, and unknown preferences", async () => {
    const badAge = await patchUser(jsonRequest({ age: 200 }));
    expect(badAge.status).toBe(400);

    const emailChange = await patchUser(
      jsonRequest({ email: "other@example.com" }),
    );
    expect(emailChange.status).toBe(400);

    const badGoal = await patchUser(jsonRequest({ goals: "Become a wizard" }));
    expect(badGoal.status).toBe(400);

    const badDiet = await patchUser(
      jsonRequest({ diet_preference: "None, Vegan" }),
    );
    expect(badDiet.status).toBe(400);
    expect(mockPrisma.user.update).not.toHaveBeenCalled();
  });
});

describe("GET/PATCH /api/user/preferences", () => {
  const prefs = {
    id: "pref-1",
    userId: "user-1",
    weekStartDay: 1,
    dayCount: 7,
    theme: "system",
    mealSlots: "breakfast,lunch,snack,dinner",
    textSize: "default",
    highContrast: false,
    reduceMotion: false,
    underlineLinks: false,
    strongFocus: false,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockAuth.mockResolvedValue({ userId: "test-user" });
    mockPrisma.user.findUnique.mockResolvedValue(baseUser);
    mockPrisma.userPreference.findUnique.mockResolvedValue(prefs);
    mockPrisma.userPreference.upsert.mockImplementation(async ({ update, create }: any) => ({
      ...prefs,
      ...create,
      ...update,
    }));
  });

  it("returns preferences for the current user", async () => {
    const res = await getPreferences();
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.weekStartDay).toBe(1);
    expect(data.theme).toBe("system");
    expect(data.mealSlots).toEqual([
      "breakfast",
      "lunch",
      "snack",
      "dinner",
    ]);
    expect(data.textSize).toBe("default");
    expect(data.highContrast).toBe(false);
    expect(data.reduceMotion).toBe(false);
    expect(data.underlineLinks).toBe(false);
    expect(data.strongFocus).toBe(false);
    expect(mockInvalidateUserCache).not.toHaveBeenCalled();
  });

  it("rejects invalid preference values", async () => {
    const badWeek = await patchPreferences(jsonRequest({ weekStartDay: 9 }));
    expect(badWeek.status).toBe(400);

    const badDays = await patchPreferences(jsonRequest({ dayCount: 30 }));
    expect(badDays.status).toBe(400);

    const badTheme = await patchPreferences(jsonRequest({ theme: "neon" }));
    expect(badTheme.status).toBe(400);

    const noMealSlots = await patchPreferences(
      jsonRequest({ mealSlots: [] }),
    );
    expect(noMealSlots.status).toBe(400);

    const badMealSlots = await patchPreferences(
      jsonRequest({ mealSlots: ["breakfast", "brunch"] }),
    );
    expect(badMealSlots.status).toBe(400);

    const badMealSlotsType = await patchPreferences(
      jsonRequest({ mealSlots: "breakfast,lunch" }),
    );
    expect(badMealSlotsType.status).toBe(400);

    const badTextSize = await patchPreferences(
      jsonRequest({ textSize: "huge" }),
    );
    expect(badTextSize.status).toBe(400);
    expect(await badTextSize.json()).toEqual({
      error: "Text size must be one of: default, large, xlarge.",
    });

    const badContrast = await patchPreferences(
      jsonRequest({ highContrast: "yes" }),
    );
    expect(badContrast.status).toBe(400);
    expect(await badContrast.json()).toEqual({
      error: "highContrast must be a boolean.",
    });

    const badMotion = await patchPreferences(
      jsonRequest({ reduceMotion: 1 }),
    );
    expect(badMotion.status).toBe(400);
    expect(mockPrisma.userPreference.upsert).not.toHaveBeenCalled();
  });

  it("saves valid preferences", async () => {
    const res = await patchPreferences(
      jsonRequest({
        weekStartDay: 0,
        dayCount: 5,
        theme: "dark",
        mealSlots: ["dinner", "lunch", "lunch"],
      }),
    );
    expect(res.status).toBe(200);
    expect(mockPrisma.userPreference.upsert).toHaveBeenCalledWith({
      where: { userId: "user-1" },
      update: {
        weekStartDay: 0,
        dayCount: 5,
        theme: "dark",
        mealSlots: "lunch,dinner",
      },
      create: {
        userId: "user-1",
        weekStartDay: 0,
        dayCount: 5,
        theme: "dark",
        timezone: "UTC",
        emailRecap: true,
        emailReminders: true,
        mealSlots: "lunch,dinner",
        textSize: "default",
        highContrast: false,
        reduceMotion: false,
        underlineLinks: false,
        strongFocus: false,
      },
    });
    const data = await res.json();
    expect(data.weekStartDay).toBe(0);
    expect(data.dayCount).toBe(5);
    expect(data.theme).toBe("dark");
    expect(data.mealSlots).toEqual(["lunch", "dinner"]);
    expect(mockInvalidateUserCache).toHaveBeenCalledWith("user-1");
  });

  it("saves timezone and email toggles and rejects invalid values", async () => {
    const badTz = await patchPreferences(
      jsonRequest({ timezone: "Invalid/Zone" }),
    );
    expect(badTz.status).toBe(400);
    expect(await badTz.json()).toEqual({
      error: "Timezone must be a valid IANA timezone.",
    });

    const badRecap = await patchPreferences(
      jsonRequest({ emailRecap: "false" }),
    );
    expect(badRecap.status).toBe(400);

    const badReminders = await patchPreferences(
      jsonRequest({ emailReminders: 1 }),
    );
    expect(badReminders.status).toBe(400);
    expect(mockPrisma.userPreference.upsert).not.toHaveBeenCalled();

    const res = await patchPreferences(
      jsonRequest({
        timezone: "Asia/Kolkata",
        emailRecap: false,
        emailReminders: false,
      }),
    );
    expect(res.status).toBe(200);
    expect(mockPrisma.userPreference.upsert).toHaveBeenCalledWith({
      where: { userId: "user-1" },
      update: {
        timezone: "Asia/Kolkata",
        emailRecap: false,
        emailReminders: false,
      },
      create: {
        userId: "user-1",
        weekStartDay: 1,
        dayCount: 7,
        theme: "system",
        timezone: "Asia/Kolkata",
        emailRecap: false,
        emailReminders: false,
        mealSlots: "breakfast,lunch,snack,dinner",
        textSize: "default",
        highContrast: false,
        reduceMotion: false,
        underlineLinks: false,
        strongFocus: false,
      },
    });
    const data = await res.json();
    expect(data.timezone).toBe("Asia/Kolkata");
    expect(data.emailRecap).toBe(false);
    expect(data.emailReminders).toBe(false);
  });

  it("saves accessibility preferences and reset defaults", async () => {
    const res = await patchPreferences(
      jsonRequest({
        textSize: "xlarge",
        highContrast: true,
        reduceMotion: true,
        underlineLinks: true,
        strongFocus: true,
      }),
    );
    expect(res.status).toBe(200);
    expect(mockPrisma.userPreference.upsert).toHaveBeenCalledWith({
      where: { userId: "user-1" },
      update: {
        textSize: "xlarge",
        highContrast: true,
        reduceMotion: true,
        underlineLinks: true,
        strongFocus: true,
      },
      create: {
        userId: "user-1",
        weekStartDay: 1,
        dayCount: 7,
        theme: "system",
        timezone: "UTC",
        emailRecap: true,
        emailReminders: true,
        mealSlots: "breakfast,lunch,snack,dinner",
        textSize: "xlarge",
        highContrast: true,
        reduceMotion: true,
        underlineLinks: true,
        strongFocus: true,
      },
    });
    const data = await res.json();
    expect(data.textSize).toBe("xlarge");
    expect(data.highContrast).toBe(true);
    expect(data.reduceMotion).toBe(true);
    expect(data.underlineLinks).toBe(true);
    expect(data.strongFocus).toBe(true);
    expect(mockInvalidateUserCache).toHaveBeenCalledWith("user-1");

    jest.clearAllMocks();
    mockAuth.mockResolvedValue({ userId: "test-user" });
    mockPrisma.user.findUnique.mockResolvedValue(baseUser);
    mockPrisma.userPreference.upsert.mockImplementation(
      async ({ update, create }: any) => ({
        ...prefs,
        ...create,
        ...update,
      }),
    );

    const reset = await patchPreferences(
      jsonRequest({
        textSize: "default",
        highContrast: false,
        reduceMotion: false,
        underlineLinks: false,
        strongFocus: false,
      }),
    );
    expect(reset.status).toBe(200);
    expect(mockPrisma.userPreference.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        update: {
          textSize: "default",
          highContrast: false,
          reduceMotion: false,
          underlineLinks: false,
          strongFocus: false,
        },
      }),
    );
  });
});

describe("GET /api/user/export", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAuth.mockResolvedValue({ userId: "test-user" });
    mockPrisma.user.findUnique.mockResolvedValue(baseUser);
    mockPrisma.userPreference.findUnique.mockResolvedValue({
      weekStartDay: 1,
      dayCount: 7,
      theme: "dark",
    });
    mockPrisma.progress.findMany.mockResolvedValue([]);
    mockPrisma.exercisePlan.findMany.mockResolvedValue([]);
    mockPrisma.exerciseActivity.findMany.mockResolvedValue([]);
    mockPrisma.notification.findMany.mockResolvedValue([]);
    mockPrisma.emailLog.findMany.mockResolvedValue([]);
    mockPrisma.mealEntry.findMany.mockResolvedValue([
      {
        date: "2026-12-25",
        timestamp: new Date("2026-12-25T08:00:00.000Z"),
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
      },
    ]);
  });

  it("requires authentication and an existing user", async () => {
    mockAuth.mockResolvedValueOnce({ userId: null });
    expect((await exportUserData()).status).toBe(401);

    mockPrisma.user.findUnique.mockResolvedValueOnce(null);
    expect((await exportUserData()).status).toBe(404);
  });

  it("returns the user's data as a JSON attachment", async () => {
    const res = await exportUserData();
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Disposition")).toContain(
      "attachment; filename=\"thrive-data-",
    );
    const data = await res.json();
    expect(data.profile.email).toBe("test@example.com");
    expect(data.profile.targetCalories).toBeNull();
    expect(data.preferences).toEqual({
      weekStartDay: 1,
      dayCount: 7,
      theme: "dark",
      mealSlots: ["breakfast", "lunch", "snack", "dinner"],
      textSize: "default",
      highContrast: false,
      reduceMotion: false,
      underlineLinks: false,
      strongFocus: false,
    });
    expect(data.mealEntries).toHaveLength(1);
    expect(data.mealEntries[0].title).toBe("Oats");
    expect(data.mealEntries[0].userId).toBeUndefined();
    expect(data.exercisePlans).toEqual([]);
    expect(data.notifications).toEqual([]);
  });

  it("includes notifications with read state in the export", async () => {
    mockPrisma.notification.findMany.mockResolvedValueOnce([
      {
        id: "n-1",
        userId: "user-1",
        type: "welcome",
        title: "Welcome to Thrive",
        body: "Log a meal in one sentence.",
        href: "/dashboard",
        readAt: new Date("2026-12-26T10:00:00.000Z"),
        dedupeKey: "welcome",
        createdAt: new Date("2026-12-26T09:00:00.000Z"),
      },
    ]);
    const res = await exportUserData();
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.notifications).toEqual([
      {
        id: "n-1",
        type: "welcome",
        title: "Welcome to Thrive",
        body: "Log a meal in one sentence.",
        href: "/dashboard",
        readAt: "2026-12-26T10:00:00.000Z",
        createdAt: "2026-12-26T09:00:00.000Z",
      },
    ]);
  });

  it("includes email preferences and email log metadata in the export", async () => {
    mockPrisma.userPreference.findUnique.mockResolvedValueOnce({
      weekStartDay: 1,
      dayCount: 7,
      theme: "dark",
      timezone: "Asia/Kolkata",
      emailRecap: false,
      emailReminders: true,
      textSize: "large",
      highContrast: true,
      reduceMotion: true,
      underlineLinks: false,
      strongFocus: true,
    });
    mockPrisma.emailLog.findMany.mockResolvedValueOnce([
      {
        id: "el-1",
        userId: "user-1",
        type: "weekly_recap",
        dedupeKey: "recap:2026-W53",
        providerId: "email-1",
        sentAt: new Date("2026-12-28T08:00:00.000Z"),
      },
    ]);
    const res = await exportUserData();
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.preferences).toEqual({
      weekStartDay: 1,
      dayCount: 7,
      theme: "dark",
      timezone: "Asia/Kolkata",
      emailRecap: false,
      emailReminders: true,
      mealSlots: ["breakfast", "lunch", "snack", "dinner"],
      textSize: "large",
      highContrast: true,
      reduceMotion: true,
      underlineLinks: false,
      strongFocus: true,
    });
    expect(data.emailLogs).toEqual([
      {
        id: "el-1",
        type: "weekly_recap",
        dedupeKey: "recap:2026-W53",
        providerId: "email-1",
        sentAt: "2026-12-28T08:00:00.000Z",
      },
    ]);
  });

  it("includes exercise plans and items in the export", async () => {
    mockPrisma.exercisePlan.findMany.mockResolvedValueOnce([
      {
        name: "Half Marathon",
        focus: "Cardio",
        difficulty: "Intermediate",
        durationMinutes: 45,
        frequencyPerWeek: 4,
        description: "Run plan",
        isActive: true,
        completed: false,
        completedAt: null,
        items: [
          {
            dayOfWeek: 5,
            order: 0,
            name: "Long Run",
            category: "cardio",
            muscleGroup: null,
            sets: null,
            reps: null,
            durationMinutes: 35,
            calories: 320,
            notes: "Easy pace",
            completions: [
              {
                date: "2026-12-26",
                completedAt: new Date("2026-12-26T09:00:00.000Z"),
              },
            ],
          },
        ],
      },
    ]);

    const res = await exportUserData();
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.exercisePlans).toHaveLength(1);
    expect(data.exercisePlans[0]).toMatchObject({
      name: "Half Marathon",
      isActive: true,
    });
    expect(data.exercisePlans[0].items[0]).toMatchObject({
      dayOfWeek: 5,
      name: "Long Run",
      completions: [
        { date: "2026-12-26", completedAt: "2026-12-26T09:00:00.000Z" },
      ],
    });
  });
});

export {};
