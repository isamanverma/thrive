import { logAppEvent } from "@/lib/appLogs";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@clerk/nextjs/server";
import { Prisma } from "@/generated/prisma";
import { slotAnchorTimestampUtc } from "@/lib/mealDate";
import { toMealEntryView } from "@/lib/mealEntry";
import { prisma } from "@/lib/prisma";
import { invalidateUserCache } from "@/lib/redis";

export const dynamic = "force-dynamic";

function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function parseAsPlanned(request: NextRequest): Promise<boolean | NextResponse> {
  const raw = await request.text().catch(() => "");
  if (!raw.trim()) return false;
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return jsonError("Invalid JSON body", 400);
  }
  if (!isRecord(body)) return jsonError("Request body must be an object", 400);
  if (body.asPlanned === undefined) return false;
  if (typeof body.asPlanned !== "boolean") {
    return jsonError("asPlanned must be a boolean", 400);
  }
  return body.asPlanned;
}

/**
 * Create a full copy of a meal entry in the same day/slot.
 * - Default: append copy after the latest entry, preserving `completed`.
 * - `{ asPlanned: true }`: copy as a planned (incomplete) entry anchored to the
 *   slot time on the same date.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { userId } = await auth();
    if (!userId) return jsonError("Unauthorized", 401);

    const asPlanned = await parseAsPlanned(request);
    if (asPlanned instanceof NextResponse) return asPlanned;

    const user = await prisma.user.findUnique({ where: { clerkId: userId } });
    if (!user) return jsonError("User not found", 404);

    const { id } = await params;
    if (!id) return jsonError("Meal id is required", 400);

    const existing = await prisma.mealEntry.findFirst({
      where: { id, userId: user.id },
    });
    if (!existing) return jsonError("Meal not found", 404);

    const now = new Date();
    const completed = asPlanned ? false : existing.completed;
    let timestamp: Date;
    if (asPlanned) {
      timestamp = slotAnchorTimestampUtc(existing.date, existing.slot);
    } else if (existing.completed) {
      timestamp =
        existing.timestamp.getTime() >= now.getTime()
          ? new Date(existing.timestamp.getTime() + 1)
          : now;
    } else {
      timestamp = existing.timestamp;
    }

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
      completed,
      sourceEntryId: existing.id,
      reviewedAt: asPlanned ? null : existing.reviewedAt,
    };

    if (existing.assumptions !== null) {
      data.assumptions = existing.assumptions as Prisma.InputJsonValue;
    }
    if (existing.transcript !== null) {
      data.transcript = existing.transcript as Prisma.InputJsonValue;
    }

    const created = await prisma.mealEntry.create({ data });
    await invalidateUserCache(user.id);
    logAppEvent({
      level: "info",
      event: "meal.duplicated",
      scope: "api/meals/[id]/duplicate",
      message: "Meal duplicated",
      userId: user.id,
      route: "/api/meals/[id]/duplicate",
      method: "POST",
      statusCode: 201,
      context: {
        sourceId: existing.id,
        newId: created.id,
        asPlanned,
      },
    });

    return NextResponse.json(toMealEntryView(created), { status: 201 });
  } catch (error) {
    logAppEvent({
      level: "error",
      event: "meal.duplicate_failed",
      scope: "api/meals/[id]/duplicate",
      message: "Duplicate failed",
      error,
      route: "/api/meals/[id]/duplicate",
      method: "POST",
      statusCode: 500,
    });
    return jsonError("Failed to duplicate meal", 500);
  }
}
