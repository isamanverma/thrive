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
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await prisma.$transaction(fn, {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      });
    } catch (error) {
      if (!isSerializationFailure(error) || attempt === 2) throw error;
      lastError = error;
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

    const itemData: Prisma.ExercisePlanItemUpdateManyMutationInput = {};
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

    const result = await runSerializable(async (tx) => {
      const plan = await tx.exercisePlan.findFirst({
        where: { id, userId: user.id },
        include: { items: { orderBy: ITEMS_ORDER_BY } },
      });
      if (!plan) return { kind: "plan-missing" } as const;

      const item = plan.items.find((entry) => entry.id === itemId);
      if (!item) return { kind: "item-missing" } as const;

      const updateResult = await tx.exercisePlanItem.updateMany({
        where: {
          id: item.id,
          planId: plan.id,
          plan: { userId: user.id },
        },
        data: itemData,
      });
      if (updateResult.count === 0) return { kind: "item-missing" } as const;

      const itemsAfter = plan.items.map((entry) =>
        entry.id === item.id
          ? { ...entry, completed: patch.completed ?? entry.completed }
          : entry,
      );
      const progress = computePlanProgress(itemsAfter);
      const completedAt = progress.completed
        ? (plan.completedAt ?? new Date())
        : null;

      const updated = await tx.exercisePlan.update({
        where: { id: plan.id, userId: user.id },
        data: {
          completed: progress.completed,
          completedAt,
        },
        include: { items: { orderBy: ITEMS_ORDER_BY } },
      });

      return { kind: "ok", plan: updated } as const;
    });

    if (result.kind === "plan-missing") {
      return jsonError("Exercise plan not found", 404);
    }
    if (result.kind === "item-missing") {
      return jsonError("Exercise plan item not found", 404);
    }

    await invalidateUserCache(user.id);
    return NextResponse.json(toExercisePlanView(result.plan));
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
    logger.error("api/exercise-plans/[id]/items/[itemId]", "PATCH failed", error);
    return jsonError("Failed to update exercise plan item", 500);
  }
}
