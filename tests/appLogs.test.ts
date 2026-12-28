const mockPrisma = {
  appLog: {
    create: jest.fn(),
    findMany: jest.fn(),
    count: jest.fn(),
    deleteMany: jest.fn(),
  },
};

jest.mock("../src/lib/prisma", () => ({ prisma: mockPrisma }));

import {
  buildAppLogRecord,
  cleanupAppLogs,
  persistAppLogEntry,
  sanitizeAppLogContext,
} from "../src/lib/appLogs";

const originalEnv = { ...process.env };

beforeEach(() => {
  jest.clearAllMocks();
  process.env = { ...originalEnv, APP_LOG_DB: "true" };
  mockPrisma.appLog.create.mockImplementation(async (opts: any) => ({
    id: "app-log-1",
    ...opts.data,
  }));
  mockPrisma.appLog.findMany.mockResolvedValue([]);
  mockPrisma.appLog.count.mockResolvedValue(0);
  mockPrisma.appLog.deleteMany.mockResolvedValue({ count: 0 });
});

afterAll(() => {
  process.env = originalEnv;
});

describe("app log sanitization", () => {
  it("drops sensitive context keys and scrubs string values", () => {
    const context = sanitizeAppLogContext({
      mealId: "meal-1",
      email: "person@example.com",
      title: "Private meal title",
      note: "contact person@example.com",
      retryAfter: 30,
      nested: { bad: true } as never,
    });
    expect(context).toEqual({
      mealId: "meal-1",
      note: "contact [email]",
      retryAfter: 30,
    });
  });

  it("builds a bounded record with sanitized error text", () => {
    const record = buildAppLogRecord({
      level: "error",
      event: "meals.create_failed",
      scope: "api/meals",
      message: "POST failed",
      error: new Error("Failed for person@example.com re_1234567890"),
      userId: "user-1",
      route: "/api/meals",
      method: "post",
      statusCode: 500,
      durationMs: 12.6,
      context: { slot: "dinner", ingredientCount: 3 },
    });
    expect(record).toMatchObject({
      level: "error",
      event: "meals.create_failed",
      scope: "api/meals",
      userId: "user-1",
      route: "/api/meals",
      method: "POST",
      statusCode: 500,
      durationMs: 13,
      context: { slot: "dinner", ingredientCount: 3 },
    });
    expect(record.message).toContain("[email]");
    expect(record.message).not.toContain("person@example.com");
    expect(record.message).not.toContain("re_1234567890");
  });
});

describe("persistAppLogEntry", () => {
  it("writes the curated record to app_logs", async () => {
    const record = buildAppLogRecord({
      level: "info",
      event: "meal.logged",
      scope: "api/meals",
      message: "Meal saved",
      userId: "user-1",
      route: "/api/meals",
      method: "POST",
      statusCode: 201,
      context: { slot: "lunch" },
    });
    await persistAppLogEntry(record);
    expect(mockPrisma.appLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        level: "info",
        event: "meal.logged",
        scope: "api/meals",
        message: "Meal saved",
        userId: "user-1",
        route: "/api/meals",
        method: "POST",
        statusCode: 201,
        context: { slot: "lunch" },
      }),
    });
  });

  it("never throws when the DB write fails", async () => {
    mockPrisma.appLog.create.mockRejectedValueOnce(new Error("db down"));
    const record = buildAppLogRecord({
      level: "error",
      event: "test.failed",
      scope: "test",
      message: "Failure",
    });
    await expect(persistAppLogEntry(record)).resolves.toBeUndefined();
  });
});

describe("cleanupAppLogs", () => {
  it("deletes expired rows in bounded batches and trims overflow", async () => {
    process.env.APP_LOG_RETENTION_DAYS = "30";
    process.env.APP_LOG_MAX_ROWS = "1000";
    mockPrisma.appLog.findMany
      .mockResolvedValueOnce([{ id: "old-1" }, { id: "old-2" }])
      .mockResolvedValueOnce([{ id: "overflow-1" }]);
    mockPrisma.appLog.deleteMany
      .mockResolvedValueOnce({ count: 2 })
      .mockResolvedValueOnce({ count: 1 });
    mockPrisma.appLog.count.mockResolvedValueOnce(1001);

    const result = await cleanupAppLogs(new Date("2026-12-28T00:00:00.000Z"));
    expect(result).toEqual({ expiredDeleted: 2, overflowDeleted: 1 });
    expect(mockPrisma.appLog.findMany).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        where: {
          createdAt: { lt: new Date("2026-11-28T00:00:00.000Z") },
        },
        take: 3000,
      }),
    );
    expect(mockPrisma.appLog.deleteMany).toHaveBeenCalledTimes(2);
  });

  it("trims overflow across bounded batches when far above the row cap", async () => {
    process.env.APP_LOG_RETENTION_DAYS = "30";
    process.env.APP_LOG_MAX_ROWS = "1000";
    mockPrisma.appLog.findMany
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce(
        Array.from({ length: 3000 }, (_, i) => ({ id: `old-${i}` })),
      )
      .mockResolvedValueOnce(
        Array.from({ length: 500 }, (_, i) => ({ id: `new-${i}` })),
      );
    mockPrisma.appLog.deleteMany
      .mockResolvedValueOnce({ count: 3000 })
      .mockResolvedValueOnce({ count: 500 });
    mockPrisma.appLog.count.mockResolvedValueOnce(4500);

    const result = await cleanupAppLogs(new Date("2026-12-28T00:00:00.000Z"));
    expect(result).toEqual({ expiredDeleted: 0, overflowDeleted: 3500 });
    expect(mockPrisma.appLog.findMany).toHaveBeenCalledTimes(3);
    expect(mockPrisma.appLog.deleteMany).toHaveBeenCalledTimes(2);
  });

  it("skips cleanup in test environment unless APP_LOG_DB is enabled", async () => {
    process.env.APP_LOG_DB = "false";
    const result = await cleanupAppLogs();
    expect(result).toEqual({ expiredDeleted: 0, overflowDeleted: 0 });
    expect(mockPrisma.appLog.findMany).not.toHaveBeenCalled();
  });
});
