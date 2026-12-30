import { logAppEvent } from "@/lib/appLogs";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@clerk/nextjs/server";
import { Prisma } from "@/generated/prisma";
import {
  exerciseWeekKeys,
  parseExercisePlanItemPatch,
  toExercisePlanView,
  ValidationError,
} from "@/lib/exercisePlans";
import {
  EXERCISE_PLANS_ORDER_BY,
  loadExercisePlanViews,
} from "@/lib/exercisePlanQueries";
import { enrichExercisePlanView, validateExerciseLinks } from "@/lib/exercisePlanCatalog";
import { isDateKey, todayDateKey } from "@/lib/mealDate";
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

function isRecordNotFound(error: unknown): boolean {
  return (error as { code?: string })?.code === "P2025";
}

function isSerializationFailure(error: unknown): boolean {
  return (error as { code?: string })?.code === "P2034";
}

async function runSerializable<T>(
  fn: (tx: Prisma.TransactionClient) => Promise<T>,
): Promise<T> {
  let lastError: unknown;
  const maxAttempts = 4;
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    try {
      return await prisma.$transaction(fn, {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      });
    } catch (error) {
      if (!isSerializationFailure(error) || attempt === maxAttempts - 1) {
        throw error;
      }
      lastError = error;
      // Small jittered backoff helps concurrent bursts settle before retrying.
      await new Promise((resolve) =>
        setTimeout(resolve, 25 * (attempt + 1) + Math.random() * 25),
      );
    }
  }
  throw lastError;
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

    const body: unknown = await request.json().catch(() => {
      throw new ValidationError("Invalid JSON body");
    });
    const patch = parseExercisePlanItemPatch(body);
    validateExerciseLinks([{ exerciseId: patch.exerciseId }]);

    const dateKey = patch.date ?? todayDateKey();
    const week = exerciseWeekKeys(dateKey);

    // Metadata updates only; completion is stored per date in ExerciseCompletion.
    const itemData: Prisma.ExercisePlanItemUpdateManyMutationInput = {};
    if (patch.name !== undefined) itemData.name = patch.name;
    if (patch.exerciseId !== undefined) itemData.exerciseId = patch.exerciseId;
    if (patch.dayOfWeek !== undefined) itemData.dayOfWeek = patch.dayOfWeek;
    if (patch.order !== undefined) itemData.order = patch.order;
    if (patch.sets !== undefined) itemData.sets = patch.sets;
    if (patch.reps !== undefined) itemData.reps = patch.reps;
    if (patch.durationMinutes !== undefined) {
      itemData.durationMinutes = patch.durationMinutes;
    }
    if (patch.notes !== undefined) itemData.notes = patch.notes;

    const result = await runSerializable(async (tx) => {
      const plan = await tx.exercisePlan.findFirst({
        where: { id, userId: user.id },
        select: { id: true },
      });
      if (!plan) return { kind: "plan-missing" } as const;

      const item = await tx.exercisePlanItem.findFirst({
        where: {
          id: itemId,
          planId: plan.id,
          plan: { userId: user.id },
        },
        select: { id: true },
      });
      if (!item) return { kind: "item-missing" } as const;

      if (Object.keys(itemData).length > 0) {
        const updateResult = await tx.exercisePlanItem.updateMany({
          where: {
            id: item.id,
            planId: plan.id,
            plan: { userId: user.id },
          },
          data: itemData,
        });
        if (updateResult.count === 0) return { kind: "item-missing" } as const;
      }

      if (patch.completed !== undefined) {
        if (patch.completed) {
          await tx.exerciseCompletion.upsert({
            where: {
              planItemId_date: { planItemId: item.id, date: dateKey },
            },
            create: {
              userId: user.id,
              planItemId: item.id,
              date: dateKey,
              completedAt: new Date(),
            },
            update: { completedAt: new Date() },
          });
        } else {
          await tx.exerciseCompletion.deleteMany({
            where: {
              userId: user.id,
              planItemId: item.id,
              date: dateKey,
            },
          });
        }
      }

      const updated = await tx.exercisePlan.findFirst({
        where: { id: plan.id, userId: user.id },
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
      });
      if (!updated) return { kind: "plan-missing" } as const;
      return { kind: "ok", plan: updated } as const;
    });

    if (result.kind === "plan-missing") {
      return jsonError("Exercise plan not found", 404);
    }
    if (result.kind === "item-missing") {
      return jsonError("Exercise plan item not found", 404);
    }

    await invalidateUserCache(user.id);
    return NextResponse.json(
      enrichExercisePlanView(toExercisePlanView(result.plan, { dateKey })),
    );
  } catch (error) {
    if (error instanceof ValidationError) {
      return jsonError(error.message, 400);
    }
    if (error instanceof SyntaxError) {
      return jsonError("Invalid JSON body", 400);
    }
    if (isRecordNotFound(error)) {
      return jsonError("Exercise plan not found", 404);
    }
    logAppEvent({
      level: "error",
      event: "exercise_item.update_failed",
      scope: "api/exercise-plans/[id]/items/[itemId]",
      message: "PATCH failed",
      error,
      route: "/api/exercise-plans/[id]/items/[itemId]",
      method: "PATCH",
      statusCode: 500,
    });
    return jsonError("Failed to update exercise plan item", 500);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; itemId: string }> },
) {
  try {
    const resolved = await resolveUserAndIds(params);
    if ("error" in resolved) return resolved.error;
    const { user, id, itemId } = resolved;

    const url = new URL(request.url);
    const dateParam = url.searchParams.get("date");
    if (dateParam !== null && !isDateKey(dateParam)) {
      return jsonError("date must be YYYY-MM-DD", 400);
    }
    const dateKey = dateParam ?? todayDateKey();

    const result = await runSerializable(async (tx) => {
      const plan = await tx.exercisePlan.findFirst({
        where: { id, userId: user.id },
        select: { id: true },
      });
      if (!plan) return { kind: "plan-missing" } as const;

      const item = await tx.exercisePlanItem.findFirst({
        where: {
          id: itemId,
          planId: plan.id,
          plan: { userId: user.id },
        },
        select: { id: true, dayOfWeek: true },
      });
      if (!item) return { kind: "item-missing" } as const;

      const plans = await tx.exercisePlan.findMany({
        where: { userId: user.id },
        include: {
          items: {
            where: { dayOfWeek: item.dayOfWeek },
            orderBy: [{ order: "asc" }, { createdAt: "asc" }],
          },
        },
        orderBy: EXERCISE_PLANS_ORDER_BY,
      });
      const entries: Array<{
        id: string;
        order: number;
        planIndex: number;
        itemIndex: number;
      }> = [];
      plans.forEach((entry, planIndex) => {
        entry.items.forEach((dayItem, itemIndex) => {
          if (dayItem.id === item.id) return;
          entries.push({
            id: dayItem.id,
            order: dayItem.order,
            planIndex,
            itemIndex,
          });
        });
      });
      entries.sort(
        (a, b) =>
          a.order - b.order ||
          a.planIndex - b.planIndex ||
          a.itemIndex - b.itemIndex,
      );

      await tx.exercisePlanItem.deleteMany({
        where: { id: item.id, planId: plan.id },
      });

      for (let index = 0; index < entries.length; index += 1) {
        const entry = entries[index];
        if (entry.order === index) continue;
        await tx.exercisePlanItem.update({
          where: { id: entry.id },
          data: { order: index },
        });
      }

      return { kind: "ok" } as const;
    });

    if (result.kind === "plan-missing") {
      return jsonError("Exercise plan not found", 404);
    }
    if (result.kind === "item-missing") {
      return jsonError("Exercise plan item not found", 404);
    }

    await invalidateUserCache(user.id);
    const plans = await loadExercisePlanViews(prisma, user.id, dateKey);
    logAppEvent({
      level: "info",
      event: "exercise_item.deleted",
      scope: "api/exercise-plans/[id]/items/[itemId]",
      message: "Exercise item deleted",
      userId: user.id,
      route: "/api/exercise-plans/[id]/items/[itemId]",
      method: "DELETE",
      statusCode: 200,
      context: { planId: id, itemId },
    });
    return NextResponse.json({ plans });
  } catch (error) {
    if (isRecordNotFound(error)) {
      return jsonError("Exercise plan item not found", 404);
    }
    logAppEvent({
      level: "error",
      event: "exercise_item.delete_failed",
      scope: "api/exercise-plans/[id]/items/[itemId]",
      message: "DELETE failed",
      error,
      route: "/api/exercise-plans/[id]/items/[itemId]",
      method: "DELETE",
      statusCode: 500,
    });
    return jsonError("Failed to delete exercise plan item", 500);
  }
}
