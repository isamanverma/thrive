import { logAppEvent } from "@/lib/appLogs";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@clerk/nextjs/server";
import { Prisma } from "@/generated/prisma";
import {
  isDateKey,
  lastNDaysRange,
  slotAnchorTimestampUtc,
  todayDateKey,
} from "@/lib/mealDate";
import {
  buildDailyTotals,
  parseMealDraft,
  toMealEntryView,
  ValidationError,
} from "@/lib/mealEntry";
import type { GetMealsResponse } from "@/lib/mealsClient";
import { notifyStreakMilestone } from "@/lib/notificationTriggers";
import {
  computeTargets,
  resolveEffectiveWeight,
} from "@/lib/nutritionTargets";
import { prisma } from "@/lib/prisma";
import {
  cacheGet,
  cacheSet,
  getUserCacheVersion,
  invalidateUserCache,
} from "@/lib/redis";

export const dynamic = "force-dynamic";

const CACHE_TTL_SECONDS = 60 * 60;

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
    const rawFrom = url.searchParams.get("from");
    const rawTo = url.searchParams.get("to");

    let from: string;
    let to: string;
    if (rawFrom || rawTo) {
      if (!rawFrom || !rawTo) {
        return jsonError("Both from and to are required", 400);
      }
      if (!isDateKey(rawFrom) || !isDateKey(rawTo)) {
        return jsonError("from and to must be YYYY-MM-DD", 400);
      }
      if (rawFrom > rawTo) {
        return jsonError("from must be before or equal to to", 400);
      }
      from = rawFrom;
      to = rawTo;
    } else {
      const range = lastNDaysRange(todayDateKey(), 7);
      from = range.from;
      to = range.to;
    }

    const version = await getUserCacheVersion(user.id);
    const cacheKey = `meals:${user.id}:${from}:${to}:v${version}`;
    const cached = await cacheGet<GetMealsResponse>(cacheKey);
    if (cached) return NextResponse.json(cached);

    const [rows, latestWeightLog] = await Promise.all([
      prisma.mealEntry.findMany({
        where: {
          userId: user.id,
          date: { gte: from, lte: to },
        },
        orderBy: [{ date: "asc" }, { timestamp: "asc" }],
      }),
      prisma.progress
        .findFirst({
          where: { userId: user.id, weight: { not: null } },
          orderBy: { date: "desc" },
          select: { weight: true },
        })
        .catch(() => null as { weight: number | null } | null),
    ]);

    const entries = rows.map(toMealEntryView);
    const effectiveWeight = resolveEffectiveWeight(
      user.weight,
      latestWeightLog?.weight ?? null,
    );
    const responseData: GetMealsResponse = {
      entries,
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
      dailyTotals: buildDailyTotals(entries),
    };

    await cacheSet(cacheKey, responseData, { ex: CACHE_TTL_SECONDS });

    return NextResponse.json(responseData);
  } catch (error) {
    logAppEvent({
      level: "error",
      event: "meals.load_failed",
      scope: "api/meals",
      message: "GET failed",
      error,
      route: "/api/meals",
      method: "GET",
      statusCode: 500,
    });
    return jsonError("Failed to load meals", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return jsonError("Unauthorized", 401);

    const user = await prisma.user.findUnique({ where: { clerkId: userId } });
    if (!user) return jsonError("User not found", 404);

    const body: unknown = await request.json().catch(() => {
      throw new ValidationError("Invalid JSON body");
    });
    const draft = parseMealDraft(body);

    if (draft.sourceEntryId) {
      const source = await prisma.mealEntry.findFirst({
        where: { id: draft.sourceEntryId, userId: user.id },
        select: { id: true },
      });
      if (!source) {
        throw new ValidationError(
          "sourceEntryId must reference one of your meals",
        );
      }
    }

    const createData = {
      userId: user.id,
      date: draft.date,
      timestamp: draft.timestamp
        ? new Date(draft.timestamp)
        : draft.completed === false
          ? slotAnchorTimestampUtc(draft.date, draft.slot)
          : new Date(),
      slot: draft.slot,
      title: draft.title,
      ingredients: draft.ingredients as unknown as Prisma.InputJsonValue,
      macros: draft.macros as unknown as Prisma.InputJsonValue,
      assumptions: draft.assumptions as unknown as Prisma.InputJsonValue,
      visualMode: draft.visualMode ?? "none",
      chatNote: draft.chatNote ?? null,
      ...(draft.transcript
        ? {
            transcript: draft.transcript as unknown as Prisma.InputJsonValue,
          }
        : {}),
      sourceEntryId: draft.sourceEntryId ?? null,
      completed: draft.completed ?? true,
      ...(draft.reviewedAt !== undefined
        ? {
            reviewedAt: draft.reviewedAt
              ? new Date(draft.reviewedAt)
              : null,
          }
        : {}),
    } satisfies Prisma.MealEntryUncheckedCreateInput;

    const created = await prisma.mealEntry.create({ data: createData });
    await invalidateUserCache(user.id);
    await notifyStreakMilestone(user.id);
    logAppEvent({
      level: "info",
      event: "meal.logged",
      scope: "api/meals",
      message: "Meal saved",
      userId: user.id,
      route: "/api/meals",
      method: "POST",
      statusCode: 201,
      context: {
        mealId: created.id,
        slot: draft.slot,
        completed: draft.completed ?? true,
        hasSource: Boolean(draft.sourceEntryId),
        ingredientCount: Array.isArray(draft.ingredients)
          ? draft.ingredients.length
          : 0,
      },
    });

    return NextResponse.json(toMealEntryView(created), { status: 201 });
  } catch (error) {
    if (error instanceof ValidationError) {
      return jsonError(error.message, 400);
    }
    if (error instanceof SyntaxError) {
      return jsonError("Invalid JSON body", 400);
    }
    logAppEvent({
      level: "error",
      event: "meals.create_failed",
      scope: "api/meals",
      message: "POST failed",
      error,
      route: "/api/meals",
      method: "POST",
      statusCode: 500,
    });
    return jsonError("Failed to create meal", 500);
  }
}
