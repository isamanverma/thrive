import { logger } from "@/lib/logger";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@clerk/nextjs/server";
import { Prisma } from "@/generated/prisma";
import {
  parseExercisePlanDraft,
  toExercisePlanView,
  ValidationError,
  type ExercisePlanItemDraft,
} from "@/lib/exercisePlans";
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
    category: item.category ?? "strength",
    muscleGroup: item.muscleGroup ?? null,
    sets: item.sets ?? null,
    reps: item.reps ?? null,
    durationMinutes: item.durationMinutes ?? null,
    calories: item.calories ?? null,
    notes: item.notes ?? null,
  }));
}

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) return jsonError("Unauthorized", 401);

    const user = await prisma.user.findUnique({ where: { clerkId: userId } });
    if (!user) return jsonError("User not found", 404);

    const version = await getUserCacheVersion(user.id);
    const cacheKey = `exercise-plans:${user.id}:v${version}`;
    const cached = await cacheGet<{ plans: ReturnType<typeof toExercisePlanView>[] }>(
      cacheKey,
    );
    if (cached) return NextResponse.json(cached);

    const rows = await prisma.exercisePlan.findMany({
      where: { userId: user.id },
      include: { items: { orderBy: ITEMS_ORDER_BY } },
      orderBy: PLANS_ORDER_BY,
    });

    const responseData = { plans: rows.map(toExercisePlanView) };
    await cacheSet(cacheKey, responseData, { ex: CACHE_TTL_SECONDS });

    return NextResponse.json(responseData);
  } catch (error) {
    logger.error("api/exercise-plans", "GET failed", error);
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

    return NextResponse.json(toExercisePlanView(created), { status: 201 });
  } catch (error) {
    if (error instanceof ValidationError) {
      return jsonError(error.message, 400);
    }
    if (error instanceof SyntaxError) {
      return jsonError("Invalid JSON body", 400);
    }
    logger.error("api/exercise-plans", "POST failed", error);
    return jsonError("Failed to create exercise plan", 500);
  }
}
