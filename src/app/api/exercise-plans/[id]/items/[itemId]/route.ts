import { logger } from "@/lib/logger";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@clerk/nextjs/server";
import { Prisma } from "@/generated/prisma";
import {
  computePlanProgress,
  parseExercisePlanItemPatch,
  toExercisePlanView,
  ValidationError,
} from "@/lib/exercisePlans";
import { prisma } from "@/lib/prisma";
import { invalidateUserCache } from "@/lib/redis";

export const dynamic = "force-dynamic";

const ITEMS_ORDER_BY: Prisma.ExercisePlanItemOrderByWithRelationInput[] = [
  { dayOfWeek: "asc" },
  { order: "asc" },
];

function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

async function resolveUserAndIds(
  params: Promise<{ id: string; itemId: string }>,
) {
  const { userId } = await auth();
  if (!userId) return { error: jsonError("Unauthorized", 401) } as const;

  const user = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (!user) return { error: jsonError("User not found", 404) } as const;

  const { id, itemId } = await params;
  if (!id || typeof id !== "string") {
    return { error: jsonError("Exercise plan id is required", 400) } as const;
  }
  if (!itemId || typeof itemId !== "string") {
    return { error: jsonError("Exercise plan item id is required", 400) } as const;
  }

  return { user, id, itemId } as const;
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; itemId: string }> },
) {
  try {
    const resolved = await resolveUserAndIds(params);
    if ("error" in resolved) return resolved.error;
    const { user, id, itemId } = resolved;

    const plan = await prisma.exercisePlan.findFirst({
      where: { id, userId: user.id },
    });
    if (!plan) return jsonError("Exercise plan not found", 404);

    const item = await prisma.exercisePlanItem.findFirst({
      where: { id: itemId, planId: plan.id },
    });
    if (!item) return jsonError("Exercise plan item not found", 404);

    const body: unknown = await request.json().catch(() => {
      throw new ValidationError("Invalid JSON body");
    });
    const patch = parseExercisePlanItemPatch(body);

    const itemData: Prisma.ExercisePlanItemUpdateInput = {};
    if (patch.completed !== undefined) {
      itemData.completed = patch.completed;
      itemData.completedAt = patch.completed ? new Date() : null;
    }
    if (patch.name !== undefined) itemData.name = patch.name;
    if (patch.sets !== undefined) itemData.sets = patch.sets;
    if (patch.reps !== undefined) itemData.reps = patch.reps;
    if (patch.durationMinutes !== undefined) {
      itemData.durationMinutes = patch.durationMinutes;
    }
    if (patch.notes !== undefined) itemData.notes = patch.notes;

    await prisma.exercisePlanItem.update({
      where: { id: item.id },
      data: itemData,
    });

    const refreshed = await prisma.exercisePlan.findFirst({
      where: { id: plan.id, userId: user.id },
      include: { items: { orderBy: ITEMS_ORDER_BY } },
    });
    if (!refreshed) return jsonError("Exercise plan not found", 404);

    const progress = computePlanProgress(refreshed.items);
    const completedAt = progress.completed
      ? (refreshed.completedAt ?? new Date())
      : null;

    const updated = await prisma.exercisePlan.update({
      where: { id: plan.id },
      data: {
        completed: progress.completed,
        completedAt,
      },
      include: { items: { orderBy: ITEMS_ORDER_BY } },
    });
    await invalidateUserCache(user.id);

    return NextResponse.json(toExercisePlanView(updated));
  } catch (error) {
    if (error instanceof ValidationError) {
      return jsonError(error.message, 400);
    }
    if (error instanceof SyntaxError) {
      return jsonError("Invalid JSON body", 400);
    }
    logger.error("api/exercise-plans/[id]/items/[itemId]", "PATCH failed", error);
    return jsonError("Failed to update exercise plan item", 500);
  }
}
