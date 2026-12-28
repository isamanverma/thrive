import { isRedisAvailable } from "@/lib/redis";
import { prisma } from "@/lib/prisma";

export type EnvImportance = "required" | "recommended" | "optional";

export interface EnvKeyDefinition {
  key: string;
  label: string;
  importance: EnvImportance;
  note?: string;
}

export interface EnvGroupDefinition {
  id: string;
  label: string;
  keys: EnvKeyDefinition[];
}

export const ADMIN_ENV_GROUPS: EnvGroupDefinition[] = [
  {
    id: "core",
    label: "Core",
    keys: [
      { key: "DATABASE_URL", label: "Postgres connection", importance: "required" },
      {
        key: "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY",
        label: "Clerk publishable key",
        importance: "required",
      },
      { key: "CLERK_SECRET_KEY", label: "Clerk secret key", importance: "required" },
      {
        key: "NEXT_PUBLIC_APP_URL",
        label: "Public app URL",
        importance: "recommended",
        note: "Used in email links and redirects",
      },
    ],
  },
  {
    id: "ai",
    label: "Meal parsing (LLM)",
    keys: [
      { key: "OPENCODE_API_KEY", label: "Inference API key", importance: "required" },
      { key: "OPENCODE_MODEL", label: "Inference model", importance: "required" },
      { key: "OPENAI_BASE_URL", label: "Inference base URL", importance: "required" },
    ],
  },
  {
    id: "email",
    label: "Email & cron",
    keys: [
      {
        key: "RESEND_API_KEY",
        label: "Resend API key",
        importance: "recommended",
        note: "Missing key skips sends safely",
      },
      { key: "EMAIL_FROM", label: "Sender address", importance: "recommended" },
      {
        key: "CRON_SECRET",
        label: "Cron bearer secret",
        importance: "required",
        note: "Hourly route rejects requests without it",
      },
    ],
  },
  {
    id: "cache",
    label: "Cache & logging",
    keys: [
      {
        key: "UPSTASH_REDIS_REST_URL",
        label: "Upstash Redis URL",
        importance: "optional",
        note: "Optional; caching is disabled without it",
      },
      { key: "UPSTASH_REDIS_REST_TOKEN", label: "Upstash Redis token", importance: "optional" },
      {
        key: "REDIS_DISABLED",
        label: "Redis disable flag",
        importance: "optional",
        note: "Set to true to bypass cache",
      },
      {
        key: "APP_LOG_DB",
        label: "App log DB flag",
        importance: "optional",
        note: "Set to false to skip app_logs writes",
      },
      {
        key: "APP_LOG_RETENTION_DAYS",
        label: "Log retention days",
        importance: "optional",
        note: "Defaults to 30 (range 7–90)",
      },
      {
        key: "APP_LOG_MAX_ROWS",
        label: "Log max rows",
        importance: "optional",
        note: "Defaults to 100000 (range 1000–500000)",
      },
      { key: "LOG_LEVEL", label: "Stdout log level", importance: "optional" },
    ],
  },
  {
    id: "admin",
    label: "Admin",
    keys: [
      {
        key: "ADMIN_BOOTSTRAP_CLERK_IDS",
        label: "Bootstrap admin Clerk IDs",
        importance: "optional",
        note: "Promotes a matching user only while no admin exists; remove after bootstrap",
      },
    ],
  },
];

export interface EnvKeyStatus extends EnvKeyDefinition {
  configured: boolean;
}

export interface EnvGroupStatus {
  id: string;
  label: string;
  keys: EnvKeyStatus[];
}

export function isEnvConfigured(
  key: string,
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  const value = env[key];
  return typeof value === "string" && value.trim().length > 0;
}

/** Presence only — values never leave this function. */
export function getEnvPresence(
  env: NodeJS.ProcessEnv = process.env,
): EnvGroupStatus[] {
  return ADMIN_ENV_GROUPS.map((group) => ({
    id: group.id,
    label: group.label,
    keys: group.keys.map((definition) => ({
      ...definition,
      configured: isEnvConfigured(definition.key, env),
    })),
  }));
}

function clampInt(
  raw: string | undefined,
  fallback: number,
  min: number,
  max: number,
): number {
  const parsed = Number.parseInt(raw ?? "", 10);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

export function getAppLogConfig(env: NodeJS.ProcessEnv = process.env) {
  const dbFlag = env.APP_LOG_DB;
  const dbEnabled =
    dbFlag !== "false" && (env.NODE_ENV !== "test" || dbFlag === "true");
  return {
    dbEnabled,
    retentionDays: clampInt(env.APP_LOG_RETENTION_DAYS, 30, 7, 90),
    maxRows: clampInt(env.APP_LOG_MAX_ROWS, 100_000, 1_000, 500_000),
  };
}

function readErrorCode(error: unknown): string | null {
  const code = (error as { code?: unknown } | null)?.code;
  return typeof code === "string" && /^[A-Z0-9_]{1,32}$/.test(code)
    ? code
    : null;
}

function readDeploymentEnv(value: string | undefined): string {
  return value === "production" || value === "preview" || value === "development"
    ? value
    : "local";
}

export async function getSystemStatus(
  now: Date = new Date(),
  env: NodeJS.ProcessEnv = process.env,
) {
  const startedAt = Date.now();
  let dbOk = false;
  let dbLatencyMs: number | null = null;
  let dbErrorCode: string | null = null;
  try {
    await prisma.$queryRaw`SELECT 1`;
    dbOk = true;
    dbLatencyMs = Date.now() - startedAt;
  } catch (error) {
    dbErrorCode = readErrorCode(error);
  }

  let appLogRows: number | null = null;
  let appLogOldest: Date | null = null;
  let appLogNewest: Date | null = null;
  let appLogErrors24h: number | null = null;
  if (dbOk) {
    try {
      const since24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      const [rows, bounds, errors24h] = await Promise.all([
        prisma.appLog.count(),
        prisma.appLog.aggregate({
          _min: { createdAt: true },
          _max: { createdAt: true },
        }),
        prisma.appLog.count({
          where: { level: "error", createdAt: { gte: since24h } },
        }),
      ]);
      appLogRows = rows;
      appLogOldest = bounds._min.createdAt ?? null;
      appLogNewest = bounds._max.createdAt ?? null;
      appLogErrors24h = errors24h;
    } catch {
      appLogRows = null;
    }
  }

  const logConfig = getAppLogConfig(env);
  const redisConfigured =
    isEnvConfigured("UPSTASH_REDIS_REST_URL", env) &&
    isEnvConfigured("UPSTASH_REDIS_REST_TOKEN", env) &&
    env.REDIS_DISABLED !== "true";
  const redisAvailable = redisConfigured ? isRedisAvailable() : false;
  const commit = env.VERCEL_GIT_COMMIT_SHA?.trim();

  return {
    checkedAt: now,
    db: {
      ok: dbOk,
      latencyMs: dbLatencyMs,
      errorCode: dbErrorCode,
    },
    appLogs: {
      rows: appLogRows,
      oldest: appLogOldest,
      newest: appLogNewest,
      errors24h: appLogErrors24h,
      ...logConfig,
    },
    redis: {
      configured: redisConfigured,
      available: redisAvailable,
      disabled: env.REDIS_DISABLED === "true",
    },
    env: getEnvPresence(env),
    runtime: {
      nodeVersion: process.version,
      nodeEnv: env.NODE_ENV ?? "unknown",
      deploymentEnv: readDeploymentEnv(env.VERCEL_ENV),
      region: env.VERCEL_REGION?.trim() || null,
      commit: commit ? commit.slice(0, 7) : null,
    },
  };
}

export type SystemStatus = Awaited<ReturnType<typeof getSystemStatus>>;
