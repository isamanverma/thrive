import type { Prisma } from "@/generated/prisma";
import { computeTargets, getCustomTargets, resolveEffectiveWeight } from "@/lib/nutritionTargets";
import { prisma } from "@/lib/prisma";

import {
  ADMIN_DEFAULT_PAGE_SIZE,
  clampPage,
  escapeLikePattern,
  parsePageParam,
  readEnumParam,
  readStringParam,
  type SearchParamsRecord,
} from "./format";
import { ADMIN_ROLE, normalizeUserRole } from "./roles";

export const USER_ROLE_FILTERS = ["all", "admin", "user"] as const;
export type UserRoleFilter = (typeof USER_ROLE_FILTERS)[number];

export interface UsersFilters {
  q: string;
  role: UserRoleFilter;
  page: number;
}

export function parseUsersFilters(
  params: SearchParamsRecord,
): UsersFilters {
  return {
    q: readStringParam(params.q, 120),
    role: readEnumParam(params.role, USER_ROLE_FILTERS, "all"),
    page: parsePageParam(params.page),
  };
}

export function buildUsersWhere(
  filters: Pick<UsersFilters, "q" | "role">,
): Prisma.UserWhereInput {
  const where: Prisma.UserWhereInput = {};
  if (filters.role === "admin") where.role = ADMIN_ROLE;
  else if (filters.role === "user") where.role = { not: ADMIN_ROLE };
  if (filters.q) {
    const q = escapeLikePattern(filters.q);
    where.OR = [
      { email: { contains: q, mode: "insensitive" } },
      { name: { contains: q, mode: "insensitive" } },
      { id: { equals: filters.q } },
      { clerkId: { equals: filters.q } },
    ];
  }
  return where;
}

export interface AdminUserListItem {
  id: string;
  email: string;
  name: string | null;
  role: ReturnType<typeof normalizeUserRole>;
  createdAt: Date;
  mealsCount: number;
  lastActiveAt: Date | null;
}

export interface AdminUsersResult {
  rows: AdminUserListItem[];
  total: number;
  page: number;
  pageCount: number;
  pageSize: number;
  filters: UsersFilters;
}

function latestDate(...dates: Array<Date | null | undefined>): Date | null {
  let latest: Date | null = null;
  for (const date of dates) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) continue;
    if (!latest || date.getTime() > latest.getTime()) latest = date;
  }
  return latest;
}

export async function listUsers(
  filters: UsersFilters,
): Promise<AdminUsersResult> {
  const where = buildUsersWhere(filters);
  const total = await prisma.user.count({ where });
  const page = clampPage(filters.page, total, ADMIN_DEFAULT_PAGE_SIZE);
  const rows = await prisma.user.findMany({
    where,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * ADMIN_DEFAULT_PAGE_SIZE,
    take: ADMIN_DEFAULT_PAGE_SIZE,
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  const ids = rows.map((row) => row.id);
  const [mealGroups, progressGroups, exerciseGroups] =
    ids.length > 0
      ? await Promise.all([
          prisma.mealEntry.groupBy({
            by: ["userId"],
            where: { userId: { in: ids }, completed: true },
            _count: { _all: true },
            _max: { createdAt: true },
          }),
          prisma.progress.groupBy({
            by: ["userId"],
            where: { userId: { in: ids } },
            _max: { createdAt: true },
          }),
          prisma.exerciseCompletion.groupBy({
            by: ["userId"],
            where: { userId: { in: ids } },
            _max: { completedAt: true },
          }),
        ])
      : [[], [], []];

  const mealsByUser = new Map<string, { count: number; latest: Date | null }>();
  for (const group of mealGroups) {
    mealsByUser.set(group.userId, {
      count: group._count._all,
      latest: group._max.createdAt ?? null,
    });
  }
  const progressByUser = new Map<string, Date | null>();
  for (const group of progressGroups) {
    progressByUser.set(group.userId, group._max.createdAt ?? null);
  }
  const exerciseByUser = new Map<string, Date | null>();
  for (const group of exerciseGroups) {
    exerciseByUser.set(group.userId, group._max.completedAt ?? null);
  }

  return {
    rows: rows.map((row) => ({
      id: row.id,
      email: row.email,
      name: row.name,
      role: normalizeUserRole(row.role),
      createdAt: row.createdAt,
      mealsCount: mealsByUser.get(row.id)?.count ?? 0,
      lastActiveAt: latestDate(
        mealsByUser.get(row.id)?.latest,
        progressByUser.get(row.id),
        exerciseByUser.get(row.id),
      ),
    })),
    total,
    page,
    pageCount: Math.max(1, Math.ceil(total / ADMIN_DEFAULT_PAGE_SIZE)),
    pageSize: ADMIN_DEFAULT_PAGE_SIZE,
    filters: { ...filters, page },
  };
}

export function isUuidLike(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value,
  );
}

function readMealCalories(macros: unknown): number | null {
  if (!macros || typeof macros !== "object") return null;
  const calories = (macros as { calories?: unknown }).calories;
  return typeof calories === "number" && Number.isFinite(calories)
    ? Math.round(calories)
    : null;
}

export async function getUserDetail(id: string) {
  if (!id || id.length > 80 || !isUuidLike(id)) return null;

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      clerkId: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      updatedAt: true,
      age: true,
      weight: true,
      height: true,
      sex: true,
      activityLevel: true,
      goals: true,
      diet_preference: true,
      targetCalories: true,
      targetProtein: true,
      targetCarbs: true,
      targetFat: true,
      preferences: {
        select: {
          weekStartDay: true,
          dayCount: true,
          theme: true,
          timezone: true,
          emailRecap: true,
          emailReminders: true,
          mealSlots: true,
          updatedAt: true,
        },
      },
      _count: {
        select: {
          mealEntries: true,
          progress: true,
          exercisePlans: true,
          exerciseCompletions: true,
          notifications: true,
          emailLogs: true,
        },
      },
    },
  });
  if (!user) return null;

  const [
    eatenMeals,
    unreadNotifications,
    appLogsCount,
    recentMeals,
    recentWeights,
    recentNotifications,
    recentEmails,
    recentLogs,
  ] = await Promise.all([
    prisma.mealEntry.count({ where: { userId: id, completed: true } }),
    prisma.notification.count({ where: { userId: id, readAt: null } }),
    prisma.appLog.count({ where: { userId: id } }),
    prisma.mealEntry.findMany({
      where: { userId: id },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 8,
      select: {
        id: true,
        date: true,
        slot: true,
        title: true,
        macros: true,
        completed: true,
        reviewedAt: true,
        createdAt: true,
      },
    }),
    prisma.progress.findMany({
      where: { userId: id, weight: { not: null } },
      orderBy: [{ date: "desc" }, { id: "desc" }],
      take: 6,
      select: { id: true, date: true, weight: true, createdAt: true },
    }),
    prisma.notification.findMany({
      where: { userId: id },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 5,
      select: { id: true, type: true, title: true, readAt: true, createdAt: true },
    }),
    prisma.emailLog.findMany({
      where: { userId: id },
      orderBy: [{ sentAt: "desc" }, { id: "desc" }],
      take: 8,
      select: { id: true, type: true, dedupeKey: true, sentAt: true },
    }),
    prisma.appLog.findMany({
      where: { userId: id },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 8,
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
        createdAt: true,
        statusCode: true,
        durationMs: true,
      },
    }),
  ]);

  const effectiveWeight = resolveEffectiveWeight(
    user.weight,
    recentWeights[0]?.weight ?? null,
  );
  const profileInput = {
    age: user.age,
    weight: effectiveWeight ?? user.weight,
    height: user.height,
    sex: user.sex,
    activityLevel: user.activityLevel,
    goals: user.goals,
  };
  const recommended = computeTargets(profileInput);
  const custom = getCustomTargets(user);
  const active = computeTargets({
    ...profileInput,
    targetCalories: user.targetCalories,
    targetProtein: user.targetProtein,
    targetCarbs: user.targetCarbs,
    targetFat: user.targetFat,
  });

  return {
    user: {
      ...user,
      role: normalizeUserRole(user.role),
    },
    preferences: user.preferences ?? null,
    counts: {
      mealsTotal: user._count.mealEntries,
      mealsEaten: eatenMeals,
      mealsPlanned: Math.max(0, user._count.mealEntries - eatenMeals),
      weighIns: user._count.progress,
      exercisePlans: user._count.exercisePlans,
      exerciseCompletions: user._count.exerciseCompletions,
      notifications: user._count.notifications,
      notificationsUnread: unreadNotifications,
      emails: user._count.emailLogs,
      appLogs: appLogsCount,
    },
    targets: {
      mode: custom ? ("custom" as const) : ("recommended" as const),
      active,
      recommended,
      effectiveWeight,
    },
    recentMeals: recentMeals.map((meal) => ({
      ...meal,
      calories: readMealCalories(meal.macros),
    })),
    recentWeights,
    recentNotifications,
    recentEmails,
    recentLogs,
  };
}

export type AdminUserDetail = NonNullable<Awaited<ReturnType<typeof getUserDetail>>>;
