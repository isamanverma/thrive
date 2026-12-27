const mockPrisma: Record<string, any> = {
  user: { findUnique: jest.fn() },
  notification: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    count: jest.fn(),
    create: jest.fn(),
    upsert: jest.fn(),
    updateMany: jest.fn(),
    findFirst: jest.fn(),
  },
  mealEntry: { findMany: jest.fn() },
  progress: { findMany: jest.fn() },
};

jest.mock("../src/lib/prisma", () => ({ prisma: mockPrisma }));

const mockAuth = jest.fn();
jest.mock("@clerk/nextjs/server", () => ({ auth: () => mockAuth() }));

import { addDays, todayDateKey } from "../src/lib/mealDate";
import { formatNotificationTime } from "../src/lib/notificationTypes";

const {
  createNotification,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  notificationExists,
} = require("../src/lib/notifications");
const {
  notifyPlanCompleted,
  notifyStreakMilestone,
  notifyWeighInMilestones,
  notifyWelcome,
} = require("../src/lib/notificationTriggers");
const { GET: listRoute } = require("../src/app/api/notifications/route");
const { PATCH: readRoute } = require("../src/app/api/notifications/[id]/route");
const { POST: readAllRoute } = require("../src/app/api/notifications/read-all/route");

const userId = "user-1";
const profile = { id: userId, clerkId: "test-user" };

function row(overrides: Record<string, unknown> = {}) {
  return {
    id: "n-1",
    userId,
    type: "welcome",
    title: "Welcome to Thrive",
    body: "Log a meal in one sentence.",
    href: "/dashboard",
    readAt: null,
    dedupeKey: "welcome",
    createdAt: new Date("2026-12-26T09:00:00.000Z"),
    ...overrides,
  };
}

beforeEach(() => {
  jest.clearAllMocks();
  mockAuth.mockResolvedValue({ userId: "test-user" });
  mockPrisma.user.findUnique.mockResolvedValue(profile);
  mockPrisma.notification.findMany.mockResolvedValue([]);
  mockPrisma.notification.count.mockResolvedValue(0);
  mockPrisma.notification.create.mockImplementation(async ({ data }: any) =>
    row({ ...data, id: "n-created" }),
  );
  mockPrisma.notification.upsert.mockImplementation(async ({ create }: any) =>
    row({ ...create, id: "n-upserted" }),
  );
  mockPrisma.notification.updateMany.mockResolvedValue({ count: 1 });
  mockPrisma.notification.findFirst.mockImplementation(async () => row());
  mockPrisma.mealEntry.findMany.mockResolvedValue([]);
  mockPrisma.progress.findMany.mockResolvedValue([]);
});

describe("formatNotificationTime", () => {
  const now = Date.parse("2026-12-26T12:00:00.000Z");
  it("formats relative times and falls back to a short date", () => {
    expect(formatNotificationTime("2026-12-26T11:59:40.000Z", now)).toBe(
      "just now",
    );
    expect(formatNotificationTime("2026-12-26T11:45:00.000Z", now)).toBe(
      "15m ago",
    );
    expect(formatNotificationTime("2026-12-26T09:00:00.000Z", now)).toBe(
      "3h ago",
    );
    expect(formatNotificationTime("2026-12-23T12:00:00.000Z", now)).toBe(
      "3d ago",
    );
    expect(formatNotificationTime("2026-12-01T12:00:00.000Z", now)).toContain(
      "Dec",
    );
    expect(formatNotificationTime("not-a-date", now)).toBe("");
  });
});

describe("notifications lib", () => {
  it("creates deduped notifications via upsert and sanitizes links", async () => {
    const view = await createNotification({
      userId,
      type: "welcome",
      title: "  Welcome to Thrive  ",
      body: "  Log a meal.  ",
      href: "javascript:alert(1)",
      dedupeKey: "welcome",
    });
    expect(view).toMatchObject({
      id: "n-upserted",
      type: "welcome",
      title: "Welcome to Thrive",
      body: "Log a meal.",
      href: null,
    });
    expect(mockPrisma.notification.upsert).toHaveBeenCalledWith({
      where: { userId_dedupeKey: { userId, dedupeKey: "welcome" } },
      create: {
        userId,
        type: "welcome",
        title: "Welcome to Thrive",
        body: "Log a meal.",
        href: null,
        dedupeKey: "welcome",
      },
      update: {},
    });
  });

  it("creates non-deduped notifications and validates required text", async () => {
    await createNotification({
      userId,
      type: "system",
      title: "Heads up",
      body: "Something happened",
      href: "/dashboard/settings",
    });
    expect(mockPrisma.notification.create).toHaveBeenCalledWith({
      data: {
        userId,
        type: "system",
        title: "Heads up",
        body: "Something happened",
        href: "/dashboard/settings",
      },
    });
    await expect(
      createNotification({
        userId,
        type: "system",
        title: "   ",
        body: "Body",
      }),
    ).rejects.toThrow("title must not be empty");
  });

  it("lists latest notifications with unread count and view mapping", async () => {
    mockPrisma.notification.findMany.mockResolvedValueOnce([
      row({
        type: "unknown",
        href: "https://external.example",
        readAt: new Date("2026-12-26T10:00:00.000Z"),
      }),
    ]);
    mockPrisma.notification.count.mockResolvedValueOnce(2);

    const data = await listNotifications(userId);
    expect(mockPrisma.notification.findMany).toHaveBeenCalledWith({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 30,
    });
    expect(mockPrisma.notification.count).toHaveBeenCalledWith({
      where: { userId, readAt: null },
    });
    expect(data).toEqual({
      unreadCount: 2,
      notifications: [
        {
          id: "n-1",
          type: "system",
          title: "Welcome to Thrive",
          body: "Log a meal in one sentence.",
          href: null,
          readAt: "2026-12-26T10:00:00.000Z",
          createdAt: "2026-12-26T09:00:00.000Z",
        },
      ],
    });
  });

  it("marks one notification read owner-scoped and returns null when missing", async () => {
    const read = await markNotificationRead(userId, "n-1");
    expect(mockPrisma.notification.updateMany).toHaveBeenCalledWith({
      where: { id: "n-1", userId, readAt: null },
      data: { readAt: expect.any(Date) },
    });
    expect(mockPrisma.notification.findFirst).toHaveBeenCalledWith({
      where: { id: "n-1", userId },
    });
    expect(read).toMatchObject({ id: "n-1" });

    mockPrisma.notification.findFirst.mockResolvedValueOnce(null);
    expect(await markNotificationRead(userId, "missing")).toBeNull();
  });

  it("checks notification existence by user + dedupe key", async () => {
    mockPrisma.notification.findUnique.mockResolvedValueOnce({ id: "n-1" });
    expect(await notificationExists(userId, "welcome")).toBe(true);
    expect(mockPrisma.notification.findUnique).toHaveBeenLastCalledWith({
      where: { userId_dedupeKey: { userId, dedupeKey: "welcome" } },
      select: { id: true },
    });

    mockPrisma.notification.findUnique.mockResolvedValueOnce(null);
    expect(await notificationExists(userId, "missing")).toBe(false);
    expect(await notificationExists(userId, "  ")).toBe(false);
  });

  it("marks all unread notifications read", async () => {
    mockPrisma.notification.updateMany.mockResolvedValueOnce({ count: 3 });
    expect(await markAllNotificationsRead(userId)).toBe(3);
    expect(mockPrisma.notification.updateMany).toHaveBeenCalledWith({
      where: { userId, readAt: null },
      data: { readAt: expect.any(Date) },
    });
  });
});

describe("notification API routes", () => {
  it("GET returns auth errors, list data, and server errors", async () => {
    mockAuth.mockResolvedValueOnce({ userId: null });
    expect((await listRoute()).status).toBe(401);

    mockPrisma.user.findUnique.mockResolvedValueOnce(null);
    expect((await listRoute()).status).toBe(404);

    mockPrisma.notification.findMany.mockResolvedValueOnce([row()]);
    mockPrisma.notification.count.mockResolvedValueOnce(1);
    const res = await listRoute();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      unreadCount: 1,
      notifications: [expect.objectContaining({ id: "n-1", type: "welcome" })],
    });

    mockPrisma.notification.findMany.mockRejectedValueOnce(new Error("db"));
    expect((await listRoute()).status).toBe(500);
  });

  it("PATCH marks an owned notification read and rejects missing ones", async () => {
    const params = (id = "n-1") => ({ params: Promise.resolve({ id }) });
    const req = new Request("http://localhost/api/notifications/n-1", {
      method: "PATCH",
    });

    mockAuth.mockResolvedValueOnce({ userId: null });
    expect((await readRoute(req as any, params())).status).toBe(401);

    mockPrisma.notification.findFirst.mockResolvedValueOnce(null);
    const missing = await readRoute(req as any, params("missing"));
    expect(missing.status).toBe(404);
    expect(mockPrisma.notification.updateMany).toHaveBeenLastCalledWith({
      where: { id: "missing", userId, readAt: null },
      data: { readAt: expect.any(Date) },
    });

    const ok = await readRoute(req as any, params());
    expect(ok.status).toBe(200);
    expect((await ok.json()).notification.id).toBe("n-1");
  });

  it("POST read-all marks unread items and handles failures", async () => {
    mockAuth.mockResolvedValueOnce({ userId: null });
    expect((await readAllRoute()).status).toBe(401);

    mockPrisma.notification.updateMany.mockResolvedValueOnce({ count: 4 });
    const res = await readAllRoute();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ updated: 4, unreadCount: 0 });

    mockPrisma.notification.updateMany.mockRejectedValueOnce(new Error("db"));
    expect((await readAllRoute()).status).toBe(500);
  });
});

describe("notification triggers", () => {
  it("creates a deduped welcome notification", async () => {
    await notifyWelcome(userId);
    expect(mockPrisma.notification.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId_dedupeKey: { userId, dedupeKey: "welcome" } },
      }),
    );
  });

  it("fires the 7-day streak milestone only when the streak is at least 7", async () => {
    const today = todayDateKey();
    mockPrisma.mealEntry.findMany.mockResolvedValueOnce(
      Array.from({ length: 6 }, (_, index) => ({
        date: addDays(today, -index),
      })),
    );
    await notifyStreakMilestone(userId);
    expect(mockPrisma.notification.upsert).not.toHaveBeenCalled();

    mockPrisma.mealEntry.findMany.mockResolvedValueOnce(
      Array.from({ length: 7 }, (_, index) => ({
        date: addDays(today, -index),
      })),
    );
    await notifyStreakMilestone(userId);
    expect(mockPrisma.notification.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: expect.objectContaining({
          type: "streak",
          dedupeKey: "streak:7",
        }),
      }),
    );
  });

  it("fires weigh-in milestones for 5 logs and a 2 kg move", async () => {
    mockPrisma.progress.findMany.mockResolvedValueOnce([
      { weight: 80 },
      { weight: 79 },
      { weight: 78.5 },
      { weight: 78 },
      { weight: 77.5 },
    ]);
    await notifyWeighInMilestones(userId);
    expect(mockPrisma.notification.upsert).toHaveBeenCalledTimes(2);
    expect(
      mockPrisma.notification.upsert.mock.calls.map(
        (call: any) => call[0].where.userId_dedupeKey.dedupeKey,
      ),
    ).toEqual(["weigh-ins:5", "weight-change:2"]);

    mockPrisma.notification.upsert.mockClear();
    mockPrisma.progress.findMany.mockResolvedValueOnce([
      { weight: 80 },
      { weight: 79.5 },
    ]);
    await notifyWeighInMilestones(userId);
    expect(mockPrisma.notification.upsert).not.toHaveBeenCalled();
  });

  it("notifies on plan completion and swallows trigger failures", async () => {
    await notifyPlanCompleted(userId, "plan-1", "Full Body Strength");
    expect(mockPrisma.notification.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          userId_dedupeKey: {
            userId,
            dedupeKey: "plan-completed:plan-1",
          },
        },
        create: expect.objectContaining({
          type: "plan",
          body: expect.stringContaining("Full Body Strength"),
        }),
      }),
    );

    mockPrisma.notification.upsert.mockRejectedValueOnce(new Error("down"));
    await expect(notifyWelcome(userId)).resolves.toBeUndefined();
  });
});
