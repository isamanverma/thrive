import { logAppEvent } from "@/lib/appLogs";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@clerk/nextjs/server";
import { Prisma } from "@/generated/prisma";
import { addDays, isDateKey, parseDateKey, todayDateKey } from "@/lib/mealDate";
import {
  computeTargets,
  resolveEffectiveWeight,
} from "@/lib/nutritionTargets";
import {
  buildProgressOverview,
  CONSISTENCY_DAYS,
  parseWeightEntryInput,
  ProgressValidationError,
  progressDateToStorageDate,
  toProgressEntryView,
  type ProgressOverview,
} from "@/lib/progress";
import { toExerciseActivityView } from "@/lib/exerciseActivities";
import { notifyWeighInMilestones } from "@/lib/notificationTriggers";
import { prisma } from "@/lib/prisma";
import {
  cacheGet,
  cacheSet,
  getUserCacheVersion,
  invalidateUserCache,
} from "@/lib/redis";

export const dynamic = "force-dynamic";

const DEFAULT_DAYS = 56;
const MIN_DAYS = 7;
const MAX_DAYS = 365;
const CACHE_TTL_SECONDS = 60 * 60;

const EXERCISE_ITEMS_ORDER_BY: Prisma.ExercisePlanItemOrderByWithRelationInput[] =
  [{ dayOfWeek: "asc" }, { order: "asc" }];

function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return jsonError("Unauthorized", 401);

    const user = await prisma.user.findUnique({ where: { clerkId: userId } });
    if (!user) return jsonError("User not found", 404);

    const url = new URL(request.url);
    const dateParam = url.searchParams.get("date");
    if (dateParam !== null && !isDateKey(dateParam)) {
      return jsonError("date must be YYYY-MM-DD", 400);
    }
    const todayKey = dateParam ?? todayDateKey();

    const daysParam = url.searchParams.get("days");
    let days = DEFAULT_DAYS;
    if (daysParam !== null) {
      const parsed = Number(daysParam);
      if (!Number.isInteger(parsed) || parsed < MIN_DAYS || parsed > MAX_DAYS) {
        return jsonError(
          `days must be an integer between ${MIN_DAYS} and ${MAX_DAYS}`,
          400,
        );
      }
      days = parsed;
    }

    const version = await getUserCacheVersion(user.id);
    const cacheKey = `progress:overview:${user.id}:${todayKey}:${days}:v${version}:s2`;
    const cached = await cacheGet<ProgressOverview>(cacheKey);
    if (cached) return NextResponse.json(cached);

    const fromKey = addDays(todayKey, -(days - 1));
    const fromDate = parseDateKey(fromKey);
    const toExclusive = parseDateKey(addDays(todayKey, 1));
    const consistencyFrom = addDays(todayKey, -(CONSISTENCY_DAYS - 1));
    const completionsFrom =
      fromKey < consistencyFrom ? fromKey : consistencyFrom;

    const activitiesFrom =
      fromKey < consistencyFrom ? fromKey : consistencyFrom;

    const [
      progressRows,
      mealEntries,
      activePlan,
      activityRows,
      latestWeightLog,
    ] = await Promise.all([
        prisma.progress.findMany({
          where: {
            userId: user.id,
            date: { gte: fromDate, lt: toExclusive },
          },
          orderBy: { date: "asc" },
        }),
        prisma.mealEntry.findMany({
          where: {
            userId: user.id,
            date: { gte: consistencyFrom, lte: todayKey },
          },
          select: { date: true, completed: true, macros: true },
          orderBy: [{ date: "asc" }, { timestamp: "asc" }],
        }),
        prisma.exercisePlan.findFirst({
          where: { userId: user.id, isActive: true },
          include: {
            items: {
              orderBy: EXERCISE_ITEMS_ORDER_BY,
              include: {
                completions: {
                  where: {
                    date: { gte: completionsFrom, lte: todayKey },
                  },
                  select: { date: true, completedAt: true },
                },
              },
            },
          },
          orderBy: { createdAt: "asc" },
        }),
        prisma.exerciseActivity.findMany({
          where: {
            userId: user.id,
            date: { gte: activitiesFrom, lte: todayKey },
          },
          orderBy: [{ date: "asc" }, { createdAt: "asc" }],
        }),
        prisma.progress.findFirst({
          where: { userId: user.id, weight: { not: null } },
          orderBy: { date: "desc" },
          select: { weight: true },
        }),
      ]);

    const effectiveWeight = resolveEffectiveWeight(
      user.weight,
      latestWeightLog?.weight ?? null,
    );

    const responseData = buildProgressOverview({
      todayKey,
      days,
      progressRows,
      mealEntries,
      activePlan,
      activities: activityRows.map(toExerciseActivityView),
      targets: computeTargets({
        age: user.age,
        weight: effectiveWeight,
        height: user.height,
        sex: user.sex,
        activityLevel: user.activityLevel,
        goals: user.goals,
        targetCalories: user.targetCalories,
        targetProtein: user.targetProtein,
        targetCarbs: user.targetCarbs,
        targetFat: user.targetFat,
      }),
      profileWeight: user.weight,
      goalLabel: user.goals,
    });
    await cacheSet(cacheKey, responseData, { ex: CACHE_TTL_SECONDS });

    return NextResponse.json(responseData);
  } catch (error) {
    logAppEvent({
      level: "error",
      event: "progress.load_failed",
      scope: "api/progress",
      message: "GET failed",
      error,
      route: "/api/progress",
      method: "GET",
      statusCode: 500,
    });
    return jsonError("Failed to load progress", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return jsonError("Unauthorized", 401);

    const user = await prisma.user.findUnique({ where: { clerkId: userId } });
    if (!user) return jsonError("User not found", 404);

    const body: unknown = await request.json().catch(() => {
      throw new ProgressValidationError("Invalid JSON body");
    });
    const input = parseWeightEntryInput(body);
    const dayStart = progressDateToStorageDate(input.date);
    const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.progress.findFirst({
        where: {
          userId: user.id,
          date: { gte: dayStart, lt: dayEnd },
        },
        orderBy: { date: "desc" },
      });

      if (existing) {
        const updated = await tx.progress.update({
          where: { id: existing.id, userId: user.id },
          data: {
            date: dayStart,
            weight: input.weight,
            notes: input.notes,
          },
        });
        return { entry: updated, created: false };
      }

      const created = await tx.progress.create({
        data: {
          userId: user.id,
          date: dayStart,
          weight: input.weight,
          notes: input.notes,
        },
      });
      return { entry: created, created: true };
    });

    await invalidateUserCache(user.id);
    await notifyWeighInMilestones(user.id);
    logAppEvent({
      level: "info",
      event: result.created ? "weight.logged" : "weight.updated",
      scope: "api/progress",
      message: result.created ? "Weight entry logged" : "Weight entry updated",
      userId: user.id,
      route: "/api/progress",
      method: "POST",
      statusCode: result.created ? 201 : 200,
      context: { created: result.created, date: input.date },
    });

    return NextResponse.json(
      { entry: toProgressEntryView(result.entry) },
      { status: result.created ? 201 : 200 },
    );
  } catch (error) {
    if (error instanceof ProgressValidationError) {
      return jsonError(error.message, 400);
    }
    if (error instanceof SyntaxError) {
      return jsonError("Invalid JSON body", 400);
    }
    logAppEvent({
      level: "error",
      event: "weight.save_failed",
      scope: "api/progress",
      message: "POST failed",
      error,
      route: "/api/progress",
      method: "POST",
      statusCode: 500,
    });
    return jsonError("Failed to save weight entry", 500);
  }
}
