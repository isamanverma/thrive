import type { Prisma } from "@/generated/prisma";
import { prisma } from "@/lib/prisma";

import {
  ADMIN_LOGS_PAGE_SIZE,
  clampPage,
  escapeLikePattern,
  parsePageParam,
  readEnumParam,
  readStringParam,
  type SearchParamsRecord,
} from "./format";

export const LOG_LEVEL_FILTERS = ["all", "error", "warn", "info"] as const;
export type LogLevelFilter = (typeof LOG_LEVEL_FILTERS)[number];

export const LOG_RANGE_KEYS = ["1h", "24h", "7d", "30d", "all"] as const;
export type LogRangeKey = (typeof LOG_RANGE_KEYS)[number];

export const LOG_RANGE_LABELS: Record<LogRangeKey, string> = {
  "1h": "Last hour",
  "24h": "Last 24 hours",
  "7d": "Last 7 days",
  "30d": "Last 30 days",
  all: "All time",
};

export const LOG_LEVEL_LABELS: Record<LogLevelFilter, string> = {
  all: "All levels",
  error: "Error",
  warn: "Warn",
  info: "Info",
};

const RANGE_MS: Record<Exclude<LogRangeKey, "all">, number> = {
  "1h": 60 * 60 * 1000,
  "24h": 24 * 60 * 60 * 1000,
  "7d": 7 * 24 * 60 * 60 * 1000,
  "30d": 30 * 24 * 60 * 60 * 1000,
};

export interface LogsFilters {
  level: LogLevelFilter;
  range: LogRangeKey;
  scope: string;
  q: string;
  userId: string;
  page: number;
}

export function parseLogsFilters(params: SearchParamsRecord): LogsFilters {
  const rawUserId = readStringParam(params.userId, 80);
  const userId = /^[A-Za-z0-9_-]{1,80}$/.test(rawUserId) ? rawUserId : "";
  return {
    level: readEnumParam(params.level, LOG_LEVEL_FILTERS, "all"),
    range: readEnumParam(params.range, LOG_RANGE_KEYS, "7d"),
    scope: readStringParam(params.scope, 80),
    q: readStringParam(params.q, 200),
    userId,
    page: parsePageParam(params.page),
  };
}

export function getLogRangeStart(
  range: LogRangeKey,
  now: Date = new Date(),
): Date | null {
  if (range === "all") return null;
  return new Date(now.getTime() - RANGE_MS[range]);
}

export function buildLogsWhere(
  filters: Pick<LogsFilters, "level" | "range" | "scope" | "q" | "userId">,
  now: Date = new Date(),
): Prisma.AppLogWhereInput {
  const where: Prisma.AppLogWhereInput = {};
  if (filters.level !== "all") where.level = filters.level;
  if (filters.scope) where.scope = filters.scope;
  if (filters.userId) where.userId = filters.userId;
  const since = getLogRangeStart(filters.range, now);
  if (since) where.createdAt = { gte: since };
  if (filters.q) {
    const q = escapeLikePattern(filters.q);
    where.OR = [
      { message: { contains: q, mode: "insensitive" } },
      { event: { contains: q, mode: "insensitive" } },
      { scope: { contains: q, mode: "insensitive" } },
      { route: { contains: q, mode: "insensitive" } },
      { userId: { contains: q, mode: "insensitive" } },
    ];
  }
  return where;
}

export async function listLogs(filters: LogsFilters, now: Date = new Date()) {
  const where = buildLogsWhere(filters, now);
  const total = await prisma.appLog.count({ where });
  const page = clampPage(filters.page, total, ADMIN_LOGS_PAGE_SIZE);
  const [rows, scopeGroups] = await Promise.all([
    prisma.appLog.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * ADMIN_LOGS_PAGE_SIZE,
      take: ADMIN_LOGS_PAGE_SIZE,
      select: {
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
      },
    }),
    prisma.appLog.groupBy({
      by: ["scope"],
      _count: { _all: true },
      orderBy: { scope: "asc" },
      take: 100,
    }),
  ]);

  const userIds = new Set<string>();
  if (filters.userId) userIds.add(filters.userId);
  for (const row of rows) {
    if (row.userId) userIds.add(row.userId);
  }
  const users =
    userIds.size > 0
      ? await prisma.user.findMany({
          where: { id: { in: Array.from(userIds) } },
          select: { id: true, email: true, name: true },
        })
      : [];
  const userLabels: Record<string, string> = {};
  for (const user of users) {
    userLabels[user.id] = user.name ? `${user.name} · ${user.email}` : user.email;
  }

  return {
    rows,
    total,
    page,
    pageCount: Math.max(1, Math.ceil(total / ADMIN_LOGS_PAGE_SIZE)),
    pageSize: ADMIN_LOGS_PAGE_SIZE,
    filters: { ...filters, page },
    scopes: scopeGroups.map((group) => group.scope),
    userLabels,
  };
}
