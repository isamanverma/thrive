const mockPrisma: Record<string, any> = {
  appLog: {
    count: jest.fn(),
    aggregate: jest.fn(),
  },
  $queryRaw: jest.fn(),
};
const mockIsRedisAvailable = jest.fn();

jest.mock("../src/lib/prisma", () => ({ prisma: mockPrisma }));
jest.mock("../src/lib/redis", () => ({
  isRedisAvailable: () => mockIsRedisAvailable(),
}));

import {
  getAppLogConfig,
  getEnvPresence,
  getSystemStatus,
} from "../src/lib/admin/system";

beforeEach(() => {
  jest.clearAllMocks();
  mockPrisma.$queryRaw.mockReset();
  mockPrisma.appLog.count.mockReset();
  mockPrisma.appLog.aggregate.mockReset();
  mockIsRedisAvailable.mockReset();
});

describe("env presence", () => {
  it("reports only configured booleans and never values", () => {
    const env = {
      NODE_ENV: "production",
      DATABASE_URL: "postgres://super-secret-db-value",
      CLERK_SECRET_KEY: "sk_live_super-secret-clerk-value",
      ADMIN_BOOTSTRAP_CLERK_IDS: "user_super-secret-bootstrap-id",
      LOG_LEVEL: "   ",
    } as NodeJS.ProcessEnv;
    const groups = getEnvPresence(env);
    const serialized = JSON.stringify(groups);

    expect(serialized).not.toContain("super-secret");
    expect(serialized).not.toContain("sk_live");
    expect(serialized).not.toContain("user_super");
    expect(serialized).not.toContain("postgres://");

    const byKey = Object.fromEntries(
      groups.flatMap((group) =>
        group.keys.map((item) => [item.key, item.configured]),
      ),
    );
    expect(byKey.DATABASE_URL).toBe(true);
    expect(byKey.CLERK_SECRET_KEY).toBe(true);
    expect(byKey.ADMIN_BOOTSTRAP_CLERK_IDS).toBe(true);
    expect(byKey.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY).toBe(false);
    expect(byKey.LOG_LEVEL).toBe(false);

    const core = groups.find((group) => group.id === "core");
    expect(core?.keys.map((item) => item.key)).toContain("DATABASE_URL");
    expect(groups.map((group) => group.id)).toEqual([
      "core",
      "ai",
      "email",
      "cache",
      "admin",
    ]);
  });
});

describe("app log config", () => {
  it("uses safe defaults and clamps overrides", () => {
    expect(getAppLogConfig({ NODE_ENV: "production" } as NodeJS.ProcessEnv)).toEqual({
      dbEnabled: true,
      retentionDays: 30,
      maxRows: 100_000,
    });
    expect(
      getAppLogConfig({
        NODE_ENV: "production",
        APP_LOG_DB: "false",
        APP_LOG_RETENTION_DAYS: "2",
        APP_LOG_MAX_ROWS: "10",
      } as NodeJS.ProcessEnv),
    ).toEqual({
      dbEnabled: false,
      retentionDays: 7,
      maxRows: 1_000,
    });
    expect(
      getAppLogConfig({
        NODE_ENV: "production",
        APP_LOG_RETENTION_DAYS: "500",
        APP_LOG_MAX_ROWS: "999999999",
      } as NodeJS.ProcessEnv),
    ).toEqual({
      dbEnabled: true,
      retentionDays: 90,
      maxRows: 500_000,
    });
    expect(
      getAppLogConfig({
        NODE_ENV: "test",
        APP_LOG_RETENTION_DAYS: "abc",
      } as NodeJS.ProcessEnv).dbEnabled,
    ).toBe(false);
    expect(
      getAppLogConfig({
        NODE_ENV: "test",
        APP_LOG_DB: "true",
      } as NodeJS.ProcessEnv).dbEnabled,
    ).toBe(true);
  });
});

describe("system status", () => {
  const now = new Date("2026-12-28T18:00:00.000Z");
  const oldest = new Date("2026-12-01T00:00:00.000Z");
  const newest = new Date("2026-12-28T17:00:00.000Z");

  function healthyDb() {
    mockPrisma.$queryRaw.mockResolvedValue([{ "?column?": 1 }]);
    mockPrisma.appLog.count.mockImplementation(async (opts: any) =>
      opts?.where ? 2 : 42,
    );
    mockPrisma.appLog.aggregate.mockResolvedValue({
      _min: { createdAt: oldest },
      _max: { createdAt: newest },
    });
  }

  it("reports db, logs, redis, env and runtime without values", async () => {
    healthyDb();
    mockIsRedisAvailable.mockReturnValue(true);
    const env = {
      NODE_ENV: "production",
      DATABASE_URL: "postgres://super-secret-db-value",
      UPSTASH_REDIS_REST_URL: "https://redis.example",
      UPSTASH_REDIS_REST_TOKEN: "super-secret-redis-token-value",
      VERCEL_ENV: "production",
      VERCEL_REGION: "iad1",
      VERCEL_GIT_COMMIT_SHA: "abcdef1234567890",
      APP_LOG_RETENTION_DAYS: "45",
      APP_LOG_MAX_ROWS: "5000",
    } as NodeJS.ProcessEnv;

    const status = await getSystemStatus(now, env);
    const serialized = JSON.stringify(status);

    expect(serialized).not.toContain("super-secret");
    expect(serialized).not.toContain("postgres://");
    expect(serialized).not.toContain("redis.example");
    expect(serialized).not.toContain("abcdef1234567890");

    expect(status.db.ok).toBe(true);
    expect(status.db.latencyMs).toBeGreaterThanOrEqual(0);
    expect(status.db.errorCode).toBeNull();
    expect(status.appLogs).toMatchObject({
      rows: 42,
      errors24h: 2,
      oldest,
      newest,
      dbEnabled: true,
      retentionDays: 45,
      maxRows: 5000,
    });
    expect(status.redis).toEqual({
      configured: true,
      available: true,
      disabled: false,
    });
    expect(status.runtime).toMatchObject({
      nodeVersion: process.version,
      nodeEnv: "production",
      deploymentEnv: "production",
      region: "iad1",
      commit: "abcdef1",
    });
    expect(status.checkedAt).toBe(now);
    expect(mockPrisma.$queryRaw).toHaveBeenCalledTimes(1);
  });

  it("fails soft with a sanitized database error code", async () => {
    mockPrisma.$queryRaw.mockRejectedValue({
      code: "P1001",
      message: "cannot reach postgres://super-secret-host",
    });
    mockIsRedisAvailable.mockReturnValue(false);
    const env = {
      NODE_ENV: "production",
      APP_LOG_RETENTION_DAYS: "14",
    } as NodeJS.ProcessEnv;

    const status = await getSystemStatus(now, env);

    expect(status.db).toEqual({
      ok: false,
      latencyMs: null,
      errorCode: "P1001",
    });
    expect(status.appLogs).toMatchObject({
      rows: null,
      oldest: null,
      newest: null,
      errors24h: null,
      dbEnabled: true,
      retentionDays: 14,
      maxRows: 100_000,
    });
    expect(JSON.stringify(status)).not.toContain("super-secret");
    expect(mockPrisma.appLog.count).not.toHaveBeenCalled();
  });

  it("drops unexpected error codes and messages", async () => {
    mockPrisma.$queryRaw.mockRejectedValue(
      new Error("connect ECONNREFUSED super-secret-host"),
    );
    const status = await getSystemStatus(now, {} as NodeJS.ProcessEnv);
    expect(status.db).toEqual({
      ok: false,
      latencyMs: null,
      errorCode: null,
    });
    expect(JSON.stringify(status)).not.toContain("super-secret");
  });

  it("hides log metrics when the log aggregate fails", async () => {
    mockPrisma.$queryRaw.mockResolvedValue([{ "?column?": 1 }]);
    mockPrisma.appLog.count.mockRejectedValue(new Error("aggregate failed"));
    mockPrisma.appLog.aggregate.mockResolvedValue({
      _min: { createdAt: null },
      _max: { createdAt: null },
    });
    const status = await getSystemStatus(now, {
      NODE_ENV: "production",
    } as NodeJS.ProcessEnv);
    expect(status.db.ok).toBe(true);
    expect(status.appLogs.rows).toBeNull();
    expect(status.appLogs.errors24h).toBeNull();
  });

  it("reports redis disabled and non-vercel runtime safely", async () => {
    healthyDb();
    mockIsRedisAvailable.mockReturnValue(true);
    const env = {
      NODE_ENV: "development",
      UPSTASH_REDIS_REST_URL: "https://redis.example",
      UPSTASH_REDIS_REST_TOKEN: "super-secret-redis-token-value",
      REDIS_DISABLED: "true",
      VERCEL_ENV: "preview-unknown",
    } as NodeJS.ProcessEnv;

    const status = await getSystemStatus(now, env);
    expect(status.redis).toEqual({
      configured: false,
      available: false,
      disabled: true,
    });
    expect(status.runtime.deploymentEnv).toBe("local");
    expect(status.runtime.region).toBeNull();
    expect(status.runtime.commit).toBeNull();
  });
});
