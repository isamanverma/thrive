import { prisma } from "@/lib/prisma";

import { countActiveUsersSince } from "./activity";
import { readCronSummary, type CronRunSummary } from "./cron";
import {
  addUtcDays,
  buildUtcDayKeys,
  fillDaySeries,
  fillMealSeries,
  startOfUtcDay,
} from "./series";
import { normalizeUserRole } from "./roles";

const DAY_MS = 24 * 60 * 60 * 1000;
const OVERVIEW_CHART_DAYS = 14;

interface DayCountQueryRow {
  day: string;
  count: number | bigint;
}

interface DayMealQueryRow {
  day: string;
  eaten: number | bigint;
  planned: number | bigint;
}

export async function getAdminOverview(now: Date = new Date()) {
  const last7 = new Date(now.getTime() - 7 * DAY_MS);
  const last24 = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const keys = buildUtcDayKeys(OVERVIEW_CHART_DAYS, now);
  const chartStart = addUtcDays(
    startOfUtcDay(now),
    -(OVERVIEW_CHART_DAYS - 1),
  );

  const [
    totalUsers,
    newUsers7d,
    activeUsers7d,
    mealsEaten7d,
    mealsPlanned7d,
    weighIns7d,
    workouts7d,
    emailsSent7d,
    errors24h,
    recentErrors,
    recentUsers,
    signupRows,
    mealRows,
    lastCron,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { createdAt: { gte: last7 } } }),
    countActiveUsersSince(last7),
    prisma.mealEntry.count({
      where: { completed: true, createdAt: { gte: last7 } },
    }),
    prisma.mealEntry.count({
      where: { completed: false, createdAt: { gte: last7 } },
    }),
    prisma.progress.count({
      where: { weight: { not: null }, createdAt: { gte: last7 } },
    }),
    prisma.exerciseCompletion.count({ where: { completedAt: { gte: last7 } } }),
    prisma.emailLog.count({ where: { sentAt: { gte: last7 } } }),
    prisma.appLog.count({
      where: { level: "error", createdAt: { gte: last24 } },
    }),
    prisma.appLog.findMany({
      where: { level: "error" },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 5,
      select: {
        id: true,
        event: true,
        scope: true,
        message: true,
        route: true,
        statusCode: true,
        createdAt: true,
      },
    }),
    prisma.user.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 5,
      select: { id: true, email: true, name: true, role: true, createdAt: true },
    }),
    prisma.$queryRaw<DayCountQueryRow[]>`
      SELECT to_char(date_trunc('day', "createdAt"), 'YYYY-MM-DD') AS day,
             COUNT(*)::int AS count
      FROM "User"
      WHERE "createdAt" >= ${chartStart}
      GROUP BY 1
      ORDER BY 1
    `,
    prisma.$queryRaw<DayMealQueryRow[]>`
      SELECT to_char(date_trunc('day', "createdAt"), 'YYYY-MM-DD') AS day,
             COUNT(*) FILTER (WHERE "completed" = true)::int AS eaten,
             COUNT(*) FILTER (WHERE "completed" = false)::int AS planned
      FROM "MealEntry"
      WHERE "createdAt" >= ${chartStart}
      GROUP BY 1
      ORDER BY 1
    `,
    prisma.appLog.findFirst({
      where: {
        event: {
          in: ["cron.run_completed", "cron.run_failed", "cron.config_missing"],
        },
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      select: {
        id: true,
        level: true,
        event: true,
        message: true,
        context: true,
        createdAt: true,
      },
    }),
  ]);

  return {
    stats: {
      totalUsers,
      newUsers7d,
      activeUsers7d,
      mealsEaten7d,
      mealsPlanned7d,
      errors24h,
    },
    weekly: {
      weighIns: weighIns7d,
      workouts: workouts7d,
      emailsSent: emailsSent7d,
      mealsPlanned: mealsPlanned7d,
    },
    signupSeries: fillDaySeries(keys, signupRows ?? []),
    mealSeries: fillMealSeries(keys, mealRows ?? []),
    recentErrors,
    recentUsers: recentUsers.map((user) => ({
      ...user,
      role: normalizeUserRole(user.role),
    })),
    lastCron: lastCron
      ? {
          ...lastCron,
          context: undefined,
          summary: readCronSummary(lastCron.context) as CronRunSummary | null,
        }
      : null,
  };
}
