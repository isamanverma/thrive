import { EMAIL_TYPES } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { MEAL_SLOT_LABELS, MEAL_SLOT_OPTIONS } from "@/lib/profileOptions";

import { countActiveUsersSince } from "./activity";
import { EMAIL_TYPE_LABELS } from "./emails";
import {
  addUtcDays,
  buildUtcDayKeys,
  fillDaySeries,
  fillMealSeries,
  startOfUtcDay,
} from "./series";

export const ANALYTICS_RANGE_KEYS = ["7d", "30d", "90d"] as const;
export type AnalyticsRangeKey = (typeof ANALYTICS_RANGE_KEYS)[number];

export const ANALYTICS_RANGE_LABELS: Record<AnalyticsRangeKey, string> = {
  "7d": "Last 7 days",
  "30d": "Last 30 days",
  "90d": "Last 90 days",
};

export const ANALYTICS_RANGE_DAYS: Record<AnalyticsRangeKey, number> = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
};

interface DayCountQueryRow {
  day: string;
  count: number | bigint;
}

interface DayMealQueryRow {
  day: string;
  eaten: number | bigint;
  planned: number | bigint;
}

export async function getAnalytics(
  rangeKey: AnalyticsRangeKey,
  now: Date = new Date(),
) {
  const days = ANALYTICS_RANGE_DAYS[rangeKey];
  const keys = buildUtcDayKeys(days, now);
  const start = addUtcDays(startOfUtcDay(now), -(days - 1));

  const [
    signupRows,
    mealRows,
    activeUsers,
    exerciseCompletions,
    weighIns,
    emailsSent,
    notificationsCreated,
    slotGroups,
    emailTypeGroups,
    totalUsers,
    customTargetUsers,
    prefsTotal,
    recapOff,
    remindersOff,
  ] = await Promise.all([
    prisma.$queryRaw<DayCountQueryRow[]>`
      SELECT to_char(date_trunc('day', "createdAt"), 'YYYY-MM-DD') AS day,
             COUNT(*)::int AS count
      FROM "User"
      WHERE "createdAt" >= ${start}
      GROUP BY 1
      ORDER BY 1
    `,
    prisma.$queryRaw<DayMealQueryRow[]>`
      SELECT to_char(date_trunc('day', "createdAt"), 'YYYY-MM-DD') AS day,
             COUNT(*) FILTER (WHERE "completed" = true)::int AS eaten,
             COUNT(*) FILTER (WHERE "completed" = false)::int AS planned
      FROM "MealEntry"
      WHERE "createdAt" >= ${start}
      GROUP BY 1
      ORDER BY 1
    `,
    countActiveUsersSince(start),
    prisma.exerciseCompletion.count({ where: { completedAt: { gte: start } } }),
    prisma.progress.count({
      where: { weight: { not: null }, createdAt: { gte: start } },
    }),
    prisma.emailLog.count({ where: { sentAt: { gte: start } } }),
    prisma.notification.count({ where: { createdAt: { gte: start } } }),
    prisma.mealEntry.groupBy({
      by: ["slot"],
      where: { completed: true, createdAt: { gte: start } },
      _count: { _all: true },
    }),
    prisma.emailLog.groupBy({
      by: ["type"],
      where: { sentAt: { gte: start } },
      _count: { _all: true },
    }),
    prisma.user.count(),
    prisma.user.count({ where: { targetCalories: { not: null } } }),
    prisma.userPreference.count(),
    prisma.userPreference.count({ where: { emailRecap: false } }),
    prisma.userPreference.count({ where: { emailReminders: false } }),
  ]);

  const signupSeries = fillDaySeries(keys, signupRows ?? []);
  const mealSeries = fillMealSeries(keys, mealRows ?? []);

  const slotCounts = new Map<string, number>();
  for (const group of slotGroups) {
    slotCounts.set(group.slot, group._count._all);
  }
  const knownSlots = new Set<string>(MEAL_SLOT_OPTIONS);
  const slots = [
    ...MEAL_SLOT_OPTIONS.map((slot) => ({
      slot,
      label: MEAL_SLOT_LABELS[slot],
      count: slotCounts.get(slot) ?? 0,
    })),
    ...slotGroups
      .filter((group) => !knownSlots.has(group.slot))
      .map((group) => ({
        slot: group.slot,
        label: group.slot,
        count: group._count._all,
      })),
  ];

  const emailCounts = new Map<string, number>();
  for (const group of emailTypeGroups) {
    emailCounts.set(group.type, group._count._all);
  }
  const emailTypes = EMAIL_TYPES.map((type) => ({
    type,
    label: EMAIL_TYPE_LABELS[type],
    count: emailCounts.get(type) ?? 0,
  }));

  const signups = signupSeries.reduce((total, row) => total + row.count, 0);
  const mealsEaten = mealSeries.reduce((total, row) => total + row.eaten, 0);
  const mealsPlanned = mealSeries.reduce((total, row) => total + row.planned, 0);

  return {
    rangeKey,
    days,
    start,
    signupSeries,
    mealSeries,
    totals: {
      signups,
      activeUsers,
      mealsEaten,
      mealsPlanned,
      exerciseCompletions,
      weighIns,
      emailsSent,
      notificationsCreated,
    },
    slots,
    emailTypes,
    adoption: {
      totalUsers,
      customTargetUsers,
      recommendedTargetUsers: Math.max(0, totalUsers - customTargetUsers),
      usersWithPreferences: prefsTotal,
      recapOn: Math.max(0, totalUsers - recapOff),
      remindersOn: Math.max(0, totalUsers - remindersOff),
    },
  };
}
