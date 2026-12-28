import type { Prisma } from "@/generated/prisma";
import { prisma } from "@/lib/prisma";

export interface CronRunSummary {
  usersScanned: number;
  notificationsCreated: number;
  emailsSent: number;
  errors: number;
}

export const CRON_EVENT_LABELS: Record<string, string> = {
  "cron.run_completed": "Run completed",
  "cron.run_failed": "Run failed",
  "cron.config_missing": "Config missing",
  "cron.batch_truncated": "Batch truncated",
};

const CRON_LOG_SELECT = {
  id: true,
  level: true,
  event: true,
  scope: true,
  message: true,
  context: true,
  userId: true,
  route: true,
  method: true,
  statusCode: true,
  durationMs: true,
  createdAt: true,
} satisfies Prisma.AppLogSelect;

const FAILURE_EVENTS = ["cron.run_failed", "cron.config_missing"];

function readNonNegativeInt(value: unknown): number | null {
  return typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0
    ? Math.round(value)
    : null;
}

/** Read the structured cron summary from a persisted app_logs context. */
export function readCronSummary(context: unknown): CronRunSummary | null {
  if (!context || typeof context !== "object" || Array.isArray(context)) {
    return null;
  }
  const record = context as Record<string, unknown>;
  const usersScanned = readNonNegativeInt(record.usersScanned);
  const notificationsCreated = readNonNegativeInt(record.notificationsCreated);
  const emailsSent = readNonNegativeInt(record.emailsSent);
  const errors = readNonNegativeInt(record.errors);
  if (
    usersScanned === null ||
    notificationsCreated === null ||
    emailsSent === null ||
    errors === null
  ) {
    return null;
  }
  return { usersScanned, notificationsCreated, emailsSent, errors };
}

export async function getCronOverview(now: Date = new Date()) {
  const since7d = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const [lastCompleted, lastFailure, completed7d, failed7d, recent] =
    await Promise.all([
      prisma.appLog.findFirst({
        where: { event: "cron.run_completed" },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        select: CRON_LOG_SELECT,
      }),
      prisma.appLog.findFirst({
        where: { event: { in: FAILURE_EVENTS } },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        select: CRON_LOG_SELECT,
      }),
      prisma.appLog.count({
        where: { event: "cron.run_completed", createdAt: { gte: since7d } },
      }),
      prisma.appLog.count({
        where: { event: { in: FAILURE_EVENTS }, createdAt: { gte: since7d } },
      }),
      prisma.appLog.findMany({
        where: { event: { startsWith: "cron." } },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: 20,
        select: CRON_LOG_SELECT,
      }),
    ]);

  return {
    lastCompleted,
    lastFailure,
    completed7d,
    failed7d,
    recent,
    lastCompletedSummary: readCronSummary(lastCompleted?.context),
  };
}
