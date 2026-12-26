import { logger } from "@/lib/logger";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@clerk/nextjs/server";
import { Prisma } from "@/generated/prisma";
import {
  parseExercisePlanPatch,
  toExercisePlanView,
  ValidationError,
  type ExercisePlanItemDraft,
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

interface ComparablePlanItem {
  dayOfWeek: number;
  order: number;
  name: string;
  category: string;
  muscleGroup: string | null;
  sets: number | null;
  reps: number | null;
  durationMinutes: number | null;
  calories: number | null;
  notes: string | null;
}

function itemsMatch(
  existing: ComparablePlanItem[],
  incoming: ComparablePlanItem[],
): boolean {
  if (existing.length !== incoming.length) return false;
  return existing.every((item, index) => {
    const next = incoming[index];
    return (
      item.dayOfWeek === next.dayOfWeek &&
      item.order === next.order &&
      item.name === next.name &&
      item.category === next.category &&
      (item.muscleGroup ?? null) === (next.muscleGroup ?? null) &&
      (item.sets ?? null) === (next.sets ?? null) &&
      (item.reps ?? null) === (next.reps ?? null) &&
      (item.durationMinutes ?? null) === (next.durationMinutes ?? null) &&
      (item.calories ?? null) === (next.calories ?? null) &&
      (item.notes ?? null) === (next.notes ?? null)
    );
  });
}

function mapDraftItems(
  items: ExercisePlanItemDraft[],
  completedAt?: Date | null,
) {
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
    ...(completedAt !== undefined
      ? { completed: completedAt !== null, completedAt }
      : {}),
  }));
}

async function resolveUserAndId(params: Promise<{ id: string }>) {
  const { userId } = await auth();
  if (!userId) return { error: jsonError("Unauthorized", 401) } as const;

  const user = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (!user) return { error: jsonError("User not found", 404) } as const;

  const { id } = await params;
  if (!id || typeof id !== "string") {
    return { error: jsonError("Exercise plan id is required", 400) } as const;
  }

  return { user, id } as const;
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const resolved = await resolveUserAndId(params);
    if ("error" in resolved) return resolved.error;
    const { user, id } = resolved;

    const plan = await prisma.exercisePlan.findFirst({
      where: { id, userId: user.id },
      include: { items: { orderBy: ITEMS_ORDER_BY } },
    });
    if (!plan) return jsonError("Exercise plan not found", 404);

    return NextResponse.json(toExercisePlanView(plan));
  } catch (error) {
    logger.error("api/exercise-plans/[id]", "GET failed", error);
    return jsonError("Failed to load exercise plan", 500);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const resolved = await resolveUserAndId(params);
    if ("error" in resolved) return resolved.error;
    const { user, id } = resolved;

    const existing = await prisma.exercisePlan.findFirst({
      where: { id, userId: user.id },
      include: { items: { orderBy: ITEMS_ORDER_BY } },
    });
    if (!existing) return jsonError("Exercise plan not found", 404);

    const body: unknown = await request.json().catch(() => {
      throw new ValidationError("Invalid JSON body");
    });
    const patch = parseExercisePlanPatch(body);

    if (patch.isActive === true) {
      await prisma.exercisePlan.updateMany({
        where: {
          userId: user.id,
          isActive: true,
          id: { not: existing.id },
        },
        data: { isActive: false },
      });
    }

    const data: Prisma.ExercisePlanUpdateInput = {};
    if (patch.name !== undefined) data.name = patch.name;
    if (patch.focus !== undefined) data.focus = patch.focus;
    if (patch.difficulty !== undefined) data.difficulty = patch.difficulty;
    if (patch.durationMinutes !== undefined) {
      data.durationMinutes = patch.durationMinutes;
    }
    if (patch.frequencyPerWeek !== undefined) {
      data.frequencyPerWeek = patch.frequencyPerWeek;
    }
    if (patch.description !== undefined) data.description = patch.description;
    if (patch.isActive !== undefined) data.isActive = patch.isActive;

    let completionTimestamp: Date | null | undefined;
    if (patch.completed !== undefined) {
      completionTimestamp = patch.completed ? new Date() : null;
      data.completed = patch.completed;
      data.completedAt = completionTimestamp;
    }

    if (patch.items !== undefined) {
      const incomingItems = mapDraftItems(patch.items);
      // Metadata-only edits from the form resend the same items without
      // `completed`; keep existing item rows and completion progress in that case.
      if (!itemsMatch(existing.items, incomingItems)) {
        data.items = {
          deleteMany: {},
          create: mapDraftItems(patch.items, completionTimestamp),
        };
        if (patch.completed === undefined) {
          data.completed = false;
          data.completedAt = null;
        }
      }
    } else if (completionTimestamp !== undefined) {
      // Keep item completion in sync with a plan-level Mark Complete / Reopen.
      await prisma.exercisePlanItem.updateMany({
        where: { planId: existing.id },
        data: { completed: patch.completed, completedAt: completionTimestamp },
      });
    }

    const updated = await prisma.exercisePlan.update({
      where: { id: existing.id },
      data,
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
    logger.error("api/exercise-plans/[id]", "PATCH failed", error);
    return jsonError("Failed to update exercise plan", 500);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const resolved = await resolveUserAndId(params);
    if ("error" in resolved) return resolved.error;
    const { user, id } = resolved;

    const existing = await prisma.exercisePlan.findFirst({
      where: { id, userId: user.id },
    });
    if (!existing) return jsonError("Exercise plan not found", 404);

    await prisma.exercisePlan.deleteMany({
      where: { id, userId: user.id },
    });

    if (existing.isActive) {
      const next = await prisma.exercisePlan.findFirst({
        where: { userId: user.id },
        orderBy: { createdAt: "asc" },
      });
      if (next) {
        await prisma.exercisePlan.update({
          where: { id: next.id },
          data: { isActive: true },
        });
      }
    }

    await invalidateUserCache(user.id);
    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error("api/exercise-plans/[id]", "DELETE failed", error);
    return jsonError("Failed to delete exercise plan", 500);
  }
}
