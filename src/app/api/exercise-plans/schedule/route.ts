import { logAppEvent } from "@/lib/appLogs";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@clerk/nextjs/server";
import {
  parseExerciseSchedulePatch,
  ValidationError,
} from "@/lib/exercisePlans";
import { prisma } from "@/lib/prisma";
import { invalidateUserCache } from "@/lib/redis";

export const dynamic = "force-dynamic";

function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

export async function PATCH(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return jsonError("Unauthorized", 401);

    const user = await prisma.user.findUnique({ where: { clerkId: userId } });
    if (!user) return jsonError("User not found", 404);

    const body: unknown = await request.json().catch(() => {
      throw new ValidationError("Invalid JSON body");
    });
    const updates = parseExerciseSchedulePatch(body);

    const planIds = Array.from(new Set(updates.map((update) => update.planId)));
    const itemIds = updates.map((update) => update.itemId);
    const ownedItems = await prisma.exercisePlanItem.findMany({
      where: {
        id: { in: itemIds },
        plan: { userId: user.id, id: { in: planIds } },
      },
      select: { id: true, planId: true },
    });
    const ownedById = new Map(ownedItems.map((item) => [item.id, item.planId]));
    if (
      updates.some((update) => ownedById.get(update.itemId) !== update.planId)
    ) {
      return jsonError("Exercise item not found", 404);
    }

    await prisma.$transaction(
      updates.map((update) =>
        prisma.exercisePlanItem.update({
          where: { id: update.itemId },
          data: { dayOfWeek: update.dayOfWeek, order: update.order },
        }),
      ),
    );
    await invalidateUserCache(user.id);

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof ValidationError) {
      return jsonError(error.message, 400);
    }
    if (error instanceof SyntaxError) {
      return jsonError("Invalid JSON body", 400);
    }
    logAppEvent({
      level: "error",
      event: "exercise_schedule.update_failed",
      scope: "api/exercise-plans/schedule",
      message: "PATCH failed",
      error,
      route: "/api/exercise-plans/schedule",
      method: "PATCH",
      statusCode: 500,
    });
    return jsonError("Failed to update exercise schedule", 500);
  }
}
