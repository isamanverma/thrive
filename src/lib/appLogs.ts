import { after } from "next/server";

import type { Prisma } from "@/generated/prisma";
import {
  formatLogError,
  logger,
  sanitizeLogText,
  type LogFields,
} from "./logger";
import { prisma } from "./prisma";

export type AppLogLevel = "info" | "warn" | "error";
export type AppLogContextValue = string | number | boolean | null | undefined;
export type AppLogContext = Record<string, AppLogContextValue>;

export interface AppLogInput {
  level: AppLogLevel;
  /** Stable machine key, e.g. "meal.logged" or "cron.run_completed". */
  event: string;
  /** Module/route scope, e.g. "api/meals". */
  scope: string;
  message: string;
  error?: unknown;
  userId?: string | null;
  route?: string;
  method?: string;
  statusCode?: number;
  durationMs?: number;
  context?: AppLogContext;
  /** Set false for stdout-only events. */
  persist?: boolean;
}

export interface AppLogRecord {
  level: AppLogLevel;
  event: string;
  scope: string;
  message: string;
  context: Record<string, string | number | boolean | null> | null;
  userId: string | null;
  route: string | null;
  method: string | null;
  statusCode: number | null;
  durationMs: number | null;
}

const MAX_CONTEXT_ENTRIES = 12;
const MAX_CONTEXT_STRING = 200;
const DB_WRITE_TIMEOUT_MS = 2000;
const DB_FAILURE_COOLDOWN_MS = 60_000;
const CLEANUP_BATCH_SIZE = 3000;
const MAX_CLEANUP_BATCHES = 2;

const SENSITIVE_CONTEXT_KEYS = new Set(
  [
    "email",
    "emails",
    "emailaddress",
    "recipient",
    "recipients",
    "name",
    "fullname",
    "displayname",
    "title",
    "body",
    "html",
    "ingredient",
    "ingredients",
    "assumption",
    "assumptions",
    "chatnote",
    "transcript",
    "prompt",
    "prompts",
    "secret",
    "token",
    "password",
    "authorization",
    "cookie",
    "providerid",
  ].map((key) => key.toLowerCase()),
);

let dbLogCooldownUntil = 0;

function clampInt(raw: string | undefined, fallback: number, min: number, max: number): number {
  const parsed = Number.parseInt(raw ?? "", 10);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

function isDbLoggingEnabled(): boolean {
  if (process.env.APP_LOG_DB === "false") return false;
  if (process.env.NODE_ENV === "test" && process.env.APP_LOG_DB !== "true") {
    return false;
  }
  return true;
}

export function sanitizeAppLogContext(
  context?: AppLogContext,
): Record<string, string | number | boolean | null> | null {
  if (!context) return null;
  const clean: Record<string, string | number | boolean | null> = {};
  let count = 0;
  for (const [key, value] of Object.entries(context)) {
    if (count >= MAX_CONTEXT_ENTRIES) break;
    if (value === undefined) continue;
    if (SENSITIVE_CONTEXT_KEYS.has(key.toLowerCase())) continue;
    if (typeof value === "string") {
      clean[key] = sanitizeLogText(value, MAX_CONTEXT_STRING);
    } else if (typeof value === "number") {
      clean[key] = Number.isFinite(value) ? value : null;
    } else if (typeof value === "boolean" || value === null) {
      clean[key] = value;
    } else {
      continue;
    }
    count += 1;
  }
  return Object.keys(clean).length > 0 ? clean : null;
}

export function buildAppLogRecord(input: AppLogInput): AppLogRecord {
  const errorText = input.error !== undefined ? formatLogError(input.error) : "";
  const baseMessage = sanitizeLogText(input.message);
  const message = sanitizeLogText(
    errorText ? `${baseMessage}: ${errorText}` : baseMessage,
    500,
  );
  const method =
    typeof input.method === "string"
      ? sanitizeLogText(input.method.toUpperCase(), 10)
      : null;

  return {
    level: input.level,
    event: sanitizeLogText(input.event, 80),
    scope: sanitizeLogText(input.scope, 80),
    message,
    context: sanitizeAppLogContext(input.context),
    userId: input.userId ? sanitizeLogText(input.userId, 80) : null,
    route: input.route ? sanitizeLogText(input.route, 160) : null,
    method: method || null,
    statusCode:
      typeof input.statusCode === "number" && Number.isInteger(input.statusCode)
        ? input.statusCode
        : null,
    durationMs:
      typeof input.durationMs === "number" &&
      Number.isFinite(input.durationMs) &&
      input.durationMs >= 0
        ? Math.round(input.durationMs)
        : null,
  };
}

function buildStdoutFields(record: AppLogRecord): LogFields {
  const fields: LogFields = { event: record.event };
  if (record.route) fields.route = record.route;
  if (record.method) fields.method = record.method;
  if (record.statusCode !== null) fields.statusCode = record.statusCode;
  if (record.durationMs !== null) fields.durationMs = record.durationMs;
  if (record.context) {
    for (const [key, value] of Object.entries(record.context)) {
      if (fields[key] === undefined) fields[key] = value;
    }
  }
  return fields;
}

/**
 * Persist one curated log row. Never throws; failures open a short circuit
 * breaker and emit one plain stdout warning so logging cannot break requests.
 */
export async function persistAppLogEntry(record: AppLogRecord): Promise<void> {
  if (!isDbLoggingEnabled()) return;
  if (Date.now() < dbLogCooldownUntil) return;
  const appLog = (prisma as unknown as { appLog?: typeof prisma.appLog }).appLog;
  if (!appLog) return;

  const data: Prisma.AppLogUncheckedCreateInput = {
    level: record.level,
    event: record.event,
    scope: record.scope,
    message: record.message,
    context: record.context
      ? (record.context as Prisma.InputJsonValue)
      : undefined,
    userId: record.userId,
    route: record.route,
    method: record.method,
    statusCode: record.statusCode,
    durationMs: record.durationMs,
  };

  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      appLog.create({ data }),
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error("App log write timed out")),
          DB_WRITE_TIMEOUT_MS,
        );
      }),
    ]);
  } catch (error) {
    dbLogCooldownUntil = Date.now() + DB_FAILURE_COOLDOWN_MS;
    logger.warn(
      "app-logs",
      "Persisting app log failed; pausing DB log writes briefly",
      error,
    );
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function schedulePersist(record: AppLogRecord): void {
  if (!isDbLoggingEnabled()) return;
  try {
    after(() => persistAppLogEntry(record));
  } catch {
    // Best-effort outside a request scope (scripts/tests): never block and
    // allow the process to exit if it is short-lived.
    void persistAppLogEntry(record);
  }
}

/**
 * Log a curated, important application event to stdout and (by default) the
 * bounded app_logs table. Do NOT call this for UI interactions, toggles, slot
 * moves, read receipts or per-request success noise.
 */
export function logAppEvent(input: AppLogInput): void {
  try {
    const record = buildAppLogRecord(input);
    logger[record.level](
      record.scope,
      input.message,
      input.error,
      buildStdoutFields(record),
    );
    if (input.persist !== false) schedulePersist(record);
  } catch {
    // Logging must never throw into application code.
  }
}

export interface AppLogCleanupResult {
  expiredDeleted: number;
  overflowDeleted: number;
}

/**
 * Bounded retention cleanup for app_logs (default 30 days, 100k rows max).
 * Called from the hourly cron; failures are non-fatal.
 */
export async function cleanupAppLogs(
  now: Date = new Date(),
): Promise<AppLogCleanupResult> {
  const result: AppLogCleanupResult = {
    expiredDeleted: 0,
    overflowDeleted: 0,
  };
  const appLog = (prisma as unknown as { appLog?: typeof prisma.appLog }).appLog;
  if (!appLog || !isDbLoggingEnabled()) return result;

  const retentionDays = clampInt(
    process.env.APP_LOG_RETENTION_DAYS,
    30,
    7,
    90,
  );
  const maxRows = clampInt(process.env.APP_LOG_MAX_ROWS, 100_000, 1_000, 500_000);
  const cutoff = new Date(now.getTime() - retentionDays * 24 * 60 * 60 * 1000);

  for (let batch = 0; batch < MAX_CLEANUP_BATCHES; batch += 1) {
    const expired = await appLog.findMany({
      where: { createdAt: { lt: cutoff } },
      select: { id: true },
      orderBy: { createdAt: "asc" },
      take: CLEANUP_BATCH_SIZE,
    });
    if (expired.length === 0) break;
    const deleted = await appLog.deleteMany({
      where: { id: { in: expired.map((row) => row.id) } },
    });
    result.expiredDeleted += deleted.count;
    if (expired.length < CLEANUP_BATCH_SIZE) break;
  }

  let overflow = (await appLog.count()) - maxRows;
  for (
    let batch = 0;
    batch < MAX_CLEANUP_BATCHES && overflow > 0;
    batch += 1
  ) {
    const oldest = await appLog.findMany({
      select: { id: true },
      orderBy: { createdAt: "asc" },
      take: Math.min(CLEANUP_BATCH_SIZE, overflow),
    });
    if (oldest.length === 0) break;
    const deleted = await appLog.deleteMany({
      where: { id: { in: oldest.map((row) => row.id) } },
    });
    result.overflowDeleted += deleted.count;
    overflow -= deleted.count;
    if (oldest.length < CLEANUP_BATCH_SIZE) break;
  }

  return result;
}
