import { logger } from "@/lib/logger";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@clerk/nextjs/server";
import { Prisma } from "@/generated/prisma";
import { toMealEntryView } from "@/lib/mealEntry";
import { prisma } from "@/lib/prisma";
import { invalidateUserCache } from "@/lib/redis";

export const dynamic = "force-dynamic";

function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

/**
 * Create a full copy of a meal entry in the same day/slot.
 * The copy is appended to the slot via a fresh timestamp and counts toward
 * calories/macros exactly like any other entry.
 */
export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { userId } = await auth();
    if (!userId) return jsonError("Unauthorized", 401);

    const user = await prisma.user.findUnique({ where: { clerkId: userId } });
    if (!user) return jsonError("User not found", 404);

    const { id } = await params;
    if (!id) return jsonError("Meal id is required", 400);

    const existing = await prisma.mealEntry.findFirst({
      where: { id, userId: user.id },
    });
    if (!existing) return jsonError("Meal not found", 404);

    const now = new Date();
    const timestamp =
      existing.timestamp.getTime() >= now.getTime()
        ? new Date(existing.timestamp.getTime() + 1)
        : now;

    const data: Prisma.MealEntryUncheckedCreateInput = {
      userId: user.id,
      date: existing.date,
      timestamp,
      slot: existing.slot,
      title: existing.title,
      ingredients: existing.ingredients as Prisma.InputJsonValue,
      macros: existing.macros as Prisma.InputJsonValue,
      visualUrl: existing.visualUrl,
      visualMode: existing.visualMode,
      chatNote: existing.chatNote,
      completed: existing.completed,
      sourceEntryId: existing.id,
    };

    if (existing.assumptions !== null) {
      data.assumptions = existing.assumptions as Prisma.InputJsonValue;
    }
    if (existing.transcript !== null) {
      data.transcript = existing.transcript as Prisma.InputJsonValue;
    }

    const created = await prisma.mealEntry.create({ data });
    await invalidateUserCache(user.id);

    return NextResponse.json(toMealEntryView(created), { status: 201 });
  } catch (error) {
    logger.error("api/meals", "Duplicate failed", error);
    return jsonError("Failed to duplicate meal", 500);
  }
}
