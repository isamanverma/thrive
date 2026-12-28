const mockPrisma: Record<string, any> = {
  user: { findUnique: jest.fn(), findMany: jest.fn(), count: jest.fn() },
  userPreference: { count: jest.fn() },
  mealEntry: { count: jest.fn(), findMany: jest.fn(), groupBy: jest.fn() },
  progress: { count: jest.fn(), findMany: jest.fn(), groupBy: jest.fn() },
  exerciseCompletion: {
    count: jest.fn(),
    findMany: jest.fn(),
    groupBy: jest.fn(),
  },
  notification: { count: jest.fn(), findMany: jest.fn(), groupBy: jest.fn() },
  emailLog: { count: jest.fn(), findMany: jest.fn(), groupBy: jest.fn() },
  appLog: {
    count: jest.fn(),
    findFirst: jest.fn(),
    findMany: jest.fn(),
    groupBy: jest.fn(),
  },
  $queryRaw: jest.fn(),
};

jest.mock("../src/lib/prisma", () => ({ prisma: mockPrisma }));

import { countActiveUsersSince } from "../src/lib/admin/activity";
import { getAnalytics } from "../src/lib/admin/analytics";
import { getCronOverview, readCronSummary } from "../src/lib/admin/cron";
import {
  buildEmailsWhere,
  listEmails,
  parseEmailsFilters,
} from "../src/lib/admin/emails";
import {
  buildLogsWhere,
  listLogs,
  parseLogsFilters,
} from "../src/lib/admin/logs";
import { getAdminOverview } from "../src/lib/admin/overview";
import {
  buildUsersWhere,
  getUserDetail,
  listUsers,
  parseUsersFilters,
} from "../src/lib/admin/users";

const USER_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

function iso(value: string) {
  return new Date(value);
}

beforeEach(() => {
  jest.clearAllMocks();
  for (const model of Object.values(mockPrisma)) {
    if (typeof model === "function") continue;
    for (const fn of Object.values(model)) {
      if (typeof fn === "function" && "mockReset" in fn) {
        (fn as jest.Mock).mockReset();
      }
    }
  }
});

describe("users queries", () => {
  it("parses defaults and accepts valid filters", () => {
    expect(parseUsersFilters({})).toEqual({ q: "", role: "all", page: 1 });
    expect(
      parseUsersFilters({
        q: ["  ada ", "ignored"],
        role: "admin",
        page: "3",
      }),
    ).toEqual({ q: "ada", role: "admin", page: 3 });
    expect(parseUsersFilters({ role: "owner", page: "bad" })).toEqual({
      q: "",
      role: "all",
      page: 1,
    });
  });

  it("builds where clauses with escaped search and role filters", () => {
    expect(buildUsersWhere({ q: "", role: "all" })).toEqual({});
    expect(buildUsersWhere({ q: "", role: "admin" })).toEqual({
      role: "admin",
    });
    expect(buildUsersWhere({ q: "", role: "user" })).toEqual({
      role: { not: "admin" },
    });
    const where = buildUsersWhere({ q: "50%_ada", role: "all" });
    expect(where).toEqual({
      OR: [
        { email: { contains: "50\\%\\_ada", mode: "insensitive" } },
        { name: { contains: "50\\%\\_ada", mode: "insensitive" } },
        { id: { equals: "50%_ada" } },
        { clerkId: { equals: "50%_ada" } },
      ],
    });
  });

  it("clamps pages and joins per-user activity for the current page", async () => {
    const created = iso("2026-12-01T00:00:00.000Z");
    const updated = iso("2026-12-02T00:00:00.000Z");
    mockPrisma.user.count.mockResolvedValue(45);
    mockPrisma.user.findMany.mockResolvedValue([
      {
        id: "u1",
        email: "ada@example.com",
        name: "Ada",
        role: "admin",
        createdAt: created,
        updatedAt: updated,
      },
      {
        id: "u2",
        email: "grace@example.com",
        name: null,
        role: "unknown",
        createdAt: created,
        updatedAt: updated,
      },
    ]);
    mockPrisma.mealEntry.groupBy.mockResolvedValue([
      {
        userId: "u1",
        _count: { _all: 4 },
        _max: { createdAt: iso("2026-12-27T10:00:00.000Z") },
      },
    ]);
    mockPrisma.progress.groupBy.mockResolvedValue([
      { userId: "u1", _max: { createdAt: iso("2026-12-28T09:00:00.000Z") } },
    ]);
    mockPrisma.exerciseCompletion.groupBy.mockResolvedValue([
      { userId: "u2", _max: { completedAt: iso("2026-12-26T08:00:00.000Z") } },
    ]);

    const result = await listUsers({ q: "", role: "all", page: 99 });

    expect(result.total).toBe(45);
    expect(result.page).toBe(3);
    expect(result.pageCount).toBe(3);
    expect(mockPrisma.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 40, take: 20 }),
    );
    expect(result.rows[0]).toMatchObject({
      id: "u1",
      role: "admin",
      mealsCount: 4,
      lastActiveAt: iso("2026-12-28T09:00:00.000Z"),
    });
    expect(result.rows[1]).toMatchObject({
      id: "u2",
      role: "user",
      mealsCount: 0,
      lastActiveAt: iso("2026-12-26T08:00:00.000Z"),
    });
    expect(
      mockPrisma.mealEntry.groupBy.mock.calls[0][0].where,
    ).toEqual({ userId: { in: ["u1", "u2"] }, completed: true });
  });

  it("skips per-user activity queries when a page is empty", async () => {
    mockPrisma.user.count.mockResolvedValue(0);
    mockPrisma.user.findMany.mockResolvedValue([]);
    const result = await listUsers({ q: "nobody", role: "user", page: 2 });
    expect(result.page).toBe(1);
    expect(result.pageCount).toBe(1);
    expect(result.rows).toEqual([]);
    expect(mockPrisma.mealEntry.groupBy).not.toHaveBeenCalled();
    expect(mockPrisma.progress.groupBy).not.toHaveBeenCalled();
    expect(mockPrisma.exerciseCompletion.groupBy).not.toHaveBeenCalled();
  });

  it("rejects malformed or unknown user IDs without leaking queries", async () => {
    expect(await getUserDetail("not-a-uuid")).toBeNull();
    expect(await getUserDetail("")).toBeNull();
    expect(await getUserDetail("a".repeat(81))).toBeNull();
    expect(mockPrisma.user.findUnique).not.toHaveBeenCalled();

    mockPrisma.user.findUnique.mockResolvedValue(null);
    expect(await getUserDetail(USER_ID)).toBeNull();
    expect(mockPrisma.mealEntry.findMany).not.toHaveBeenCalled();
  });

  it("returns a support summary without meal content fields", async () => {
    const now = iso("2026-12-28T12:00:00.000Z");
    mockPrisma.user.findUnique.mockResolvedValue({
      id: USER_ID,
      clerkId: "clerk_1",
      email: "u@example.com",
      name: "Uma",
      role: "user",
      createdAt: now,
      updatedAt: now,
      age: 30,
      weight: 80,
      height: 180,
      sex: "Male",
      activityLevel: "Moderately Active",
      goals: "Lose Weight",
      diet_preference: "None",
      targetCalories: 1800,
      targetProtein: 140,
      targetCarbs: 180,
      targetFat: 60,
      preferences: {
        weekStartDay: 1,
        dayCount: 7,
        theme: "system",
        timezone: "UTC",
        emailRecap: true,
        emailReminders: false,
        mealSlots: "breakfast,lunch",
        updatedAt: now,
      },
      _count: {
        mealEntries: 6,
        progress: 3,
        exercisePlans: 2,
        exerciseCompletions: 5,
        notifications: 4,
        emailLogs: 2,
      },
    });
    mockPrisma.mealEntry.count.mockResolvedValue(4);
    mockPrisma.notification.count.mockResolvedValue(1);
    mockPrisma.appLog.count.mockResolvedValue(9);
    mockPrisma.mealEntry.findMany.mockResolvedValue([
      {
        id: "m1",
        date: "2026-12-28",
        slot: "lunch",
        title: "Dal",
        macros: { calories: 520.4 },
        completed: true,
        reviewedAt: null,
        createdAt: now,
      },
      {
        id: "m2",
        date: "2026-12-29",
        slot: "dinner",
        title: "Planned dinner",
        macros: null,
        completed: false,
        reviewedAt: null,
        createdAt: now,
      },
    ]);
    mockPrisma.progress.findMany.mockResolvedValue([
      { id: "p1", date: now, weight: 78.5, createdAt: now },
    ]);
    mockPrisma.notification.findMany.mockResolvedValue([]);
    mockPrisma.emailLog.findMany.mockResolvedValue([]);
    mockPrisma.appLog.findMany.mockResolvedValue([]);

    const detail = await getUserDetail(USER_ID);
    expect(detail).not.toBeNull();
    expect(detail!.user.role).toBe("user");
    expect(detail!.counts).toMatchObject({
      mealsTotal: 6,
      mealsEaten: 4,
      mealsPlanned: 2,
      notificationsUnread: 1,
      appLogs: 9,
    });
    expect(detail!.recentMeals.map((meal) => meal.calories)).toEqual([
      520,
      null,
    ]);
    expect(detail!.targets.mode).toBe("custom");
    expect(detail!.targets.active).toEqual({
      calories: 1800,
      protein: 140,
      carbs: 180,
      fat: 60,
    });
    expect(detail!.targets.effectiveWeight).toBe(78.5);
    expect(detail!.targets.recommended.calories).not.toBe(1800);

    const mealSelect = mockPrisma.mealEntry.findMany.mock.calls[0][0].select;
    expect(mealSelect).not.toHaveProperty("ingredients");
    expect(mealSelect).not.toHaveProperty("transcript");
    expect(mealSelect).not.toHaveProperty("chatNote");
    expect(mockPrisma.appLog.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: USER_ID }, take: 8 }),
    );
    const logSelect = mockPrisma.appLog.findMany.mock.calls[0][0].select;
    expect(logSelect).toMatchObject({
      context: true,
      route: true,
      method: true,
      userId: true,
    });
  });
});

describe("logs queries", () => {
  it("parses defaults and rejects invalid values", () => {
    expect(parseLogsFilters({})).toEqual({
      level: "all",
      range: "7d",
      scope: "",
      q: "",
      userId: "",
      page: 1,
    });
    expect(
      parseLogsFilters({
        level: "debug",
        range: "2y",
        userId: "bad id!",
        q: ["  hi ", "ignored"],
        page: "3",
      }),
    ).toEqual({
      level: "all",
      range: "7d",
      scope: "",
      q: "hi",
      userId: "",
      page: 3,
    });
    expect(
      parseLogsFilters({ level: "warn", range: "24h", userId: "user_1" }),
    ).toMatchObject({
      level: "warn",
      range: "24h",
      userId: "user_1",
    });
  });

  it("builds bounded where clauses with escaped search", () => {
    const now = iso("2026-12-28T12:00:00.000Z");
    const where = buildLogsWhere(
      {
        level: "error",
        range: "24h",
        scope: "api/meals",
        q: "50% boom",
        userId: "u1",
      },
      now,
    );
    expect(where.level).toBe("error");
    expect(where.scope).toBe("api/meals");
    expect(where.userId).toBe("u1");
    expect(where.createdAt).toEqual({
      gte: iso("2026-12-27T12:00:00.000Z"),
    });
    expect(where.OR?.[0]).toEqual({
      message: { contains: "50\\% boom", mode: "insensitive" },
    });
    expect(
      buildLogsWhere(
        { level: "all", range: "all", scope: "", q: "", userId: "" },
        now,
      ),
    ).toEqual({});
    expect(
      buildLogsWhere(
        { level: "all", range: "30d", scope: "", q: "", userId: "" },
        now,
      ).createdAt,
    ).toEqual({ gte: iso("2026-11-28T12:00:00.000Z") });
  });

  it("lists logs with pagination, user labels and scope options", async () => {
    const now = iso("2026-12-28T12:00:00.000Z");
    mockPrisma.appLog.count.mockResolvedValue(120);
    mockPrisma.appLog.findMany.mockResolvedValue([
      {
        id: "l1",
        level: "error",
        event: "meal.parse_failed",
        scope: "api/meals/parse",
        message: "boom",
        context: { attempt: 1 },
        userId: "u1",
        route: "/api/meals/parse",
        method: "POST",
        statusCode: 500,
        durationMs: 12,
        createdAt: now,
      },
    ]);
    mockPrisma.appLog.groupBy.mockResolvedValue([
      { scope: "api/meals/parse", _count: { _all: 5 } },
    ]);
    mockPrisma.user.findMany.mockResolvedValue([
      { id: "u1", email: "ada@example.com", name: "Ada" },
    ]);

    const result = await listLogs(
      {
        level: "all",
        range: "7d",
        scope: "",
        q: "",
        userId: "u1",
        page: 3,
      },
      now,
    );

    expect(result.page).toBe(3);
    expect(result.pageCount).toBe(3);
    expect(mockPrisma.appLog.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 100, take: 50 }),
    );
    expect(result.scopes).toEqual(["api/meals/parse"]);
    expect(result.userLabels).toEqual({ u1: "Ada · ada@example.com" });
    expect(mockPrisma.user.findMany).toHaveBeenCalledWith({
      where: { id: { in: ["u1"] } },
      select: { id: true, email: true, name: true },
    });
  });
});

describe("email queries", () => {
  it("parses filters and ignores unknown types", () => {
    expect(parseEmailsFilters({})).toEqual({
      type: "",
      range: "30d",
      q: "",
      page: 1,
    });
    expect(
      parseEmailsFilters({
        type: "weekly_recap",
        range: "all",
        q: "  ada ",
        page: "4",
      }),
    ).toEqual({ type: "weekly_recap", range: "all", q: "ada", page: 4 });
    expect(parseEmailsFilters({ type: "spam", range: "2y" })).toEqual({
      type: "",
      range: "30d",
      q: "",
      page: 1,
    });
  });

  it("builds where clauses with escaped recipient search", () => {
    const now = iso("2026-12-28T12:00:00.000Z");
    const where = buildEmailsWhere(
      { type: "welcome", range: "7d", q: "a_b%" },
      now,
    );
    expect(where.type).toBe("welcome");
    expect(where.sentAt).toEqual({ gte: iso("2026-12-21T12:00:00.000Z") });
    expect(where.user).toEqual({
      is: {
        OR: [
          { email: { contains: "a\\_b\\%", mode: "insensitive" } },
          { name: { contains: "a\\_b\\%", mode: "insensitive" } },
          { id: { equals: "a_b%" } },
        ],
      },
    });
    expect(
      buildEmailsWhere({ type: "", range: "all", q: "" }, now),
    ).toEqual({});
  });

  it("lists emails with all type counts including zeroes", async () => {
    const now = iso("2026-12-28T12:00:00.000Z");
    mockPrisma.emailLog.count.mockResolvedValue(30);
    mockPrisma.emailLog.findMany.mockResolvedValue([
      {
        id: "e1",
        type: "welcome",
        dedupeKey: "welcome",
        sentAt: now,
        user: { id: "u1", email: "ada@example.com", name: "Ada" },
      },
    ]);
    mockPrisma.emailLog.groupBy.mockResolvedValue([
      { type: "welcome", _count: { _all: 5 } },
      { type: "weekly_recap", _count: { _all: 2 } },
    ]);

    const result = await listEmails(
      { type: "", range: "30d", q: "", page: 2 },
      now,
    );

    expect(result.page).toBe(2);
    expect(result.pageCount).toBe(2);
    expect(result.rows[0].user.email).toBe("ada@example.com");
    expect(result.typeCounts).toEqual([
      { type: "welcome", label: "Welcome", count: 5 },
      { type: "weekly_recap", label: "Weekly recap", count: 2 },
      { type: "meal_reminder", label: "Meal reminder", count: 0 },
      { type: "weigh_in_nudge", label: "Weigh-in nudge", count: 0 },
    ]);
  });
});

describe("cron queries", () => {
  it("reads typed summary contexts only", () => {
    expect(
      readCronSummary({
        usersScanned: 3,
        notificationsCreated: 1,
        emailsSent: 1,
        errors: 0,
      }),
    ).toEqual({
      usersScanned: 3,
      notificationsCreated: 1,
      emailsSent: 1,
      errors: 0,
    });
    expect(readCronSummary(null)).toBeNull();
    expect(readCronSummary("nope")).toBeNull();
    expect(readCronSummary([])).toBeNull();
    expect(
      readCronSummary({
        usersScanned: 3,
        notificationsCreated: 1,
        emailsSent: 1,
      }),
    ).toBeNull();
    expect(
      readCronSummary({
        usersScanned: -1,
        notificationsCreated: 1,
        emailsSent: 1,
        errors: 0,
      }),
    ).toBeNull();
  });

  it("loads cron overview and maps the last completed summary", async () => {
    const now = iso("2026-12-28T12:00:00.000Z");
    const lastCompleted = {
      id: "c1",
      level: "info",
      event: "cron.run_completed",
      scope: "cron/hourly",
      message: "scanned=3 notifications=1 emails=1 errors=0",
      context: {
        usersScanned: 3,
        notificationsCreated: 1,
        emailsSent: 1,
        errors: 0,
      },
      userId: null,
      route: null,
      method: null,
      statusCode: null,
      durationMs: 42,
      createdAt: now,
    };
    mockPrisma.appLog.findFirst
      .mockResolvedValueOnce(lastCompleted)
      .mockResolvedValueOnce(null);
    mockPrisma.appLog.count
      .mockResolvedValueOnce(5)
      .mockResolvedValueOnce(1);
    mockPrisma.appLog.findMany.mockResolvedValue([lastCompleted]);

    const result = await getCronOverview(now);

    expect(result.lastCompleted).toBe(lastCompleted);
    expect(result.lastFailure).toBeNull();
    expect(result.completed7d).toBe(5);
    expect(result.failed7d).toBe(1);
    expect(result.recent).toHaveLength(1);
    expect(result.lastCompletedSummary).toEqual({
      usersScanned: 3,
      notificationsCreated: 1,
      emailsSent: 1,
      errors: 0,
    });
    expect(mockPrisma.appLog.count).toHaveBeenNthCalledWith(2, {
      where: {
        event: { in: ["cron.run_failed", "cron.config_missing"] },
        createdAt: { gte: iso("2026-12-21T12:00:00.000Z") },
      },
    });
  });
});

describe("activity, analytics and overview", () => {
  it("counts active users via the union query", async () => {
    mockPrisma.$queryRaw.mockResolvedValueOnce([{ count: BigInt(4) }]);
    await expect(
      countActiveUsersSince(iso("2026-12-21T00:00:00.000Z")),
    ).resolves.toBe(4);
    expect(mockPrisma.$queryRaw).toHaveBeenCalledTimes(1);

    mockPrisma.$queryRaw.mockResolvedValueOnce(null);
    await expect(countActiveUsersSince(new Date())).resolves.toBe(0);
  });

  it("aggregates analytics series, totals and adoption", async () => {
    const now = iso("2026-12-28T18:00:00.000Z");
    mockPrisma.$queryRaw
      .mockResolvedValueOnce([
        { day: "2026-12-23", count: 2 },
        { day: "2026-12-28", count: 1 },
        { day: "2026-12-20", count: 99 },
      ])
      .mockResolvedValueOnce([
        { day: "2026-12-23", eaten: 2, planned: 1 },
        { day: "2026-12-28", eaten: 1, planned: 0 },
      ])
      .mockResolvedValueOnce([{ count: 4 }]);
    mockPrisma.exerciseCompletion.count.mockResolvedValue(3);
    mockPrisma.progress.count.mockResolvedValue(4);
    mockPrisma.emailLog.count.mockResolvedValue(6);
    mockPrisma.notification.count.mockResolvedValue(7);
    mockPrisma.mealEntry.groupBy.mockResolvedValue([
      { slot: "lunch", _count: { _all: 5 } },
      { slot: "brunch", _count: { _all: 1 } },
    ]);
    mockPrisma.emailLog.groupBy.mockResolvedValue([
      { type: "welcome", _count: { _all: 4 } },
      { type: "weekly_recap", _count: { _all: 1 } },
    ]);
    mockPrisma.user.count
      .mockResolvedValueOnce(10)
      .mockResolvedValueOnce(2);
    mockPrisma.userPreference.count
      .mockResolvedValueOnce(8)
      .mockResolvedValueOnce(1)
      .mockResolvedValueOnce(2);

    const result = await getAnalytics("7d", now);

    expect(result.days).toBe(7);
    expect(result.signupSeries.map((row) => row.day)).toEqual([
      "2026-12-22",
      "2026-12-23",
      "2026-12-24",
      "2026-12-25",
      "2026-12-26",
      "2026-12-27",
      "2026-12-28",
    ]);
    expect(result.signupSeries[1].count).toBe(2);
    expect(result.signupSeries[6].count).toBe(1);
    expect(result.totals).toMatchObject({
      signups: 3,
      activeUsers: 4,
      mealsEaten: 3,
      mealsPlanned: 1,
      exerciseCompletions: 3,
      weighIns: 4,
      emailsSent: 6,
      notificationsCreated: 7,
    });
    expect(result.slots).toEqual([
      { slot: "breakfast", label: "Breakfast", count: 0 },
      { slot: "lunch", label: "Lunch", count: 5 },
      { slot: "snack", label: "Snack", count: 0 },
      { slot: "dinner", label: "Dinner", count: 0 },
      { slot: "brunch", label: "brunch", count: 1 },
    ]);
    expect(result.emailTypes).toEqual([
      { type: "welcome", label: "Welcome", count: 4 },
      { type: "weekly_recap", label: "Weekly recap", count: 1 },
      { type: "meal_reminder", label: "Meal reminder", count: 0 },
      { type: "weigh_in_nudge", label: "Weigh-in nudge", count: 0 },
    ]);
    expect(result.adoption).toEqual({
      totalUsers: 10,
      customTargetUsers: 2,
      recommendedTargetUsers: 8,
      usersWithPreferences: 8,
      recapOn: 9,
      remindersOn: 8,
    });
    expect(mockPrisma.$queryRaw).toHaveBeenCalledTimes(3);
  });

  it("builds the overview snapshot with 14-day series and cron summary", async () => {
    const now = iso("2026-12-28T18:00:00.000Z");
    mockPrisma.user.count
      .mockResolvedValueOnce(12)
      .mockResolvedValueOnce(4);
    mockPrisma.$queryRaw
      .mockResolvedValueOnce([{ count: 5 }])
      .mockResolvedValueOnce([{ day: "2026-12-28", count: 2 }])
      .mockResolvedValueOnce([
        { day: "2026-12-28", eaten: 3, planned: 1 },
      ]);
    mockPrisma.mealEntry.count
      .mockResolvedValueOnce(9)
      .mockResolvedValueOnce(2);
    mockPrisma.progress.count.mockResolvedValue(3);
    mockPrisma.exerciseCompletion.count.mockResolvedValue(4);
    mockPrisma.emailLog.count.mockResolvedValue(5);
    mockPrisma.appLog.count.mockResolvedValue(1);
    mockPrisma.appLog.findMany.mockResolvedValue([
      {
        id: "e1",
        event: "meal.parse_failed",
        scope: "api/meals/parse",
        message: "boom",
        route: "/api/meals/parse",
        statusCode: 500,
        createdAt: now,
      },
    ]);
    mockPrisma.user.findMany.mockResolvedValue([
      {
        id: "u1",
        email: "ada@example.com",
        name: "Ada",
        role: "admin",
        createdAt: now,
      },
    ]);
    mockPrisma.appLog.findFirst.mockResolvedValue({
      id: "c1",
      level: "info",
      event: "cron.run_completed",
      message: "scanned=2",
      context: {
        usersScanned: 2,
        notificationsCreated: 1,
        emailsSent: 1,
        errors: 0,
      },
      createdAt: now,
    });

    const result = await getAdminOverview(now);

    expect(result.stats).toEqual({
      totalUsers: 12,
      newUsers7d: 4,
      activeUsers7d: 5,
      mealsEaten7d: 9,
      mealsPlanned7d: 2,
      errors24h: 1,
    });
    expect(result.weekly).toEqual({
      weighIns: 3,
      workouts: 4,
      emailsSent: 5,
      mealsPlanned: 2,
    });
    expect(result.signupSeries).toHaveLength(14);
    expect(result.signupSeries[13]).toEqual({
      day: "2026-12-28",
      count: 2,
    });
    expect(result.mealSeries[13]).toEqual({
      day: "2026-12-28",
      eaten: 3,
      planned: 1,
    });
    expect(result.recentUsers[0].role).toBe("admin");
    expect(result.lastCron?.summary).toEqual({
      usersScanned: 2,
      notificationsCreated: 1,
      emailsSent: 1,
      errors: 0,
    });
    expect(result.lastCron?.context).toBeUndefined();
  });
});
