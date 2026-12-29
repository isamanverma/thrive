import { logAppEvent } from "@/lib/appLogs";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@clerk/nextjs/server";
import { Prisma } from "@/generated/prisma";
import {
  exerciseWeekKeys,
  parseExercisePlanDraft,
  toExercisePlanView,
  ValidationError,
  type ExercisePlanItemDraft,
  type ExercisePlanView,
} from "@/lib/exercisePlans";
import { enrichExercisePlanView, validateExerciseLinks } from "@/lib/exercisePlanCatalog";
import { isDateKey, todayDateKey } from "@/lib/mealDate";
import { prisma } from "@/lib/prisma";
import {
  cacheGet,
  cacheSet,
  getUserCacheVersion,
  invalidateUserCache,
} from "@/lib/redis";

export const dynamic = "force-dynamic";

const CACHE_TTL_SECONDS = 60 * 60;

const ITEMS_ORDER_BY: Prisma.ExercisePlanItemOrderByWithRelationInput[] = [
  { dayOfWeek: "asc" },
  { order: "asc" },
];

const PLANS_ORDER_BY: Prisma.ExercisePlanOrderByWithRelationInput[] = [
  { isActive: "desc" },
  { createdAt: "asc" },
];

function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

function mapDraftItems(items: ExercisePlanItemDraft[]) {
  return items.map((item, index) => ({
    dayOfWeek: item.dayOfWeek,
    order: item.order ?? index,
    name: item.name,
    exerciseId: item.exerciseId ?? null,
    category: item.category ?? "strength",
    muscleGroup: item.muscleGroup ?? null,
    sets: item.sets ?? null,
    reps: item.reps ?? null,
    durationMinutes: item.durationMinutes ?? null,
    calories: item.calories ?? null,
    notes: item.notes ?? null,
  }));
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
    const dateKey = dateParam ?? todayDateKey();
    const week = exerciseWeekKeys(dateKey);

    const version = await getUserCacheVersion(user.id);
    const cacheKey = `exercise-plans:${user.id}:${dateKey}:v${version}`;
    const cached = await cacheGet<{ plans: ExercisePlanView[] }>(cacheKey);
    if (cached) return NextResponse.json(cached);

    const rows = await prisma.exercisePlan.findMany({
      where: { userId: user.id },
      include: {
        items: {
          orderBy: ITEMS_ORDER_BY,
          include: {
            completions: {
              where: {
                date: { gte: week.weekStartKey, lte: week.weekEndKey },
              },
              select: { date: true, completedAt: true },
            },
          },
        },
      },
      orderBy: PLANS_ORDER_BY,
    });

    const responseData = {
      plans: rows.map((plan) =>
        enrichExercisePlanView(toExercisePlanView(plan, { dateKey })),
      ),
    };
    await cacheSet(cacheKey, responseData, { ex: CACHE_TTL_SECONDS });

    return NextResponse.json(responseData);
  } catch (error) {
    logAppEvent({
      level: "error",
      event: "exercise_plans.load_failed",
      scope: "api/exercise-plans",
      message: "GET failed",
      error,
      route: "/api/exercise-plans",
      method: "GET",
      statusCode: 500,
    });
    return jsonError("Failed to load exercise plans", 500);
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
    const draft = parseExercisePlanDraft(body);
    validateExerciseLinks(draft.items);

    const created = await prisma.$transaction(async (tx) => {
      const existingCount = await tx.exercisePlan.count({
        where: { userId: user.id },
      });
      const shouldActivate = draft.isActive === true || existingCount === 0;

      if (shouldActivate) {
        await tx.exercisePlan.updateMany({
          where: { userId: user.id, isActive: true },
          data: { isActive: false },
        });
      }

      return tx.exercisePlan.create({
        data: {
          userId: user.id,
          name: draft.name,
          focus: draft.focus,
          difficulty: draft.difficulty,
          durationMinutes: draft.durationMinutes,
          frequencyPerWeek: draft.frequencyPerWeek,
          description: draft.description ?? null,
          isActive: shouldActivate,
          items: { create: mapDraftItems(draft.items) },
        },
        include: { items: { orderBy: ITEMS_ORDER_BY } },
      });
    });

    await invalidateUserCache(user.id);
    logAppEvent({
      level: "info",
      event: "exercise_plan.created",
      scope: "api/exercise-plans",
      message: "Exercise plan created",
      userId: user.id,
      route: "/api/exercise-plans",
      method: "POST",
      statusCode: 201,
      context: {
        planId: created.id,
        isActive: created.isActive,
        itemCount: created.items.length,
      },
    });

    return NextResponse.json(
      enrichExercisePlanView(
        toExercisePlanView(created, { dateKey: todayDateKey() }),
      ),
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof ValidationError) {
      return jsonError(error.message, 400);
    }
    if (error instanceof SyntaxError) {
      return jsonError("Invalid JSON body", 400);
    }
    logAppEvent({
      level: "error",
      event: "exercise_plans.create_failed",
      scope: "api/exercise-plans",
      message: "POST failed",
      error,
      route: "/api/exercise-plans",
      method: "POST",
      statusCode: 500,
    });
    return jsonError("Failed to create exercise plan", 500);
  }
}
