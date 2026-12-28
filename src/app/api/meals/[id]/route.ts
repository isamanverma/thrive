import { logAppEvent } from "@/lib/appLogs";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@clerk/nextjs/server";
import { Prisma } from "@/generated/prisma";
import { todayDateKey } from "@/lib/mealDate";
import { notifyStreakMilestone } from "@/lib/notificationTriggers";
import {
  parseMealPatch,
  toMealEntryView,
  ValidationError,
} from "@/lib/mealEntry";
import { prisma } from "@/lib/prisma";
import { invalidateUserCache } from "@/lib/redis";

export const dynamic = "force-dynamic";

function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

async function resolveUserAndId(params: Promise<{ id: string }>) {
  const { userId } = await auth();
  if (!userId) return { error: jsonError("Unauthorized", 401) } as const;

  const user = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (!user) return { error: jsonError("User not found", 404) } as const;

  const { id } = await params;
  if (!id || typeof id !== "string") {
    return { error: jsonError("Meal id is required", 400) } as const;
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

    const entry = await prisma.mealEntry.findFirst({
      where: { id, userId: user.id },
    });
    if (!entry) return jsonError("Meal not found", 404);

    return NextResponse.json(toMealEntryView(entry));
  } catch (error) {
    logAppEvent({
      level: "error",
      event: "meal.load_failed",
      scope: "api/meals/[id]",
      message: "GET entry failed",
      error,
      route: "/api/meals/[id]",
      method: "GET",
      statusCode: 500,
    });
    return jsonError("Failed to load meal", 500);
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

    const existing = await prisma.mealEntry.findFirst({
      where: { id, userId: user.id },
    });
    if (!existing) return jsonError("Meal not found", 404);

    const body: unknown = await request.json().catch(() => {
      throw new ValidationError("Invalid JSON body");
    });
    const patch = parseMealPatch(body);

    if (patch.sourceEntryId && patch.sourceEntryId !== existing.sourceEntryId) {
      if (patch.sourceEntryId === existing.id) {
        throw new ValidationError("sourceEntryId cannot reference the same meal");
      }
      const source = await prisma.mealEntry.findFirst({
        where: { id: patch.sourceEntryId, userId: user.id },
        select: { id: true },
      });
      if (!source) {
        throw new ValidationError(
          "sourceEntryId must reference one of your meals",
        );
      }
    }

    const data: Prisma.MealEntryUpdateInput = {};
    if (patch.date !== undefined) data.date = patch.date;
    if (patch.timestamp !== undefined) data.timestamp = patch.timestamp;
    if (patch.slot !== undefined) data.slot = patch.slot;
    if (patch.title !== undefined) data.title = patch.title;
    if (patch.ingredients !== undefined) {
      data.ingredients = patch.ingredients as unknown as Prisma.InputJsonValue;
    }
    if (patch.macros !== undefined) {
      data.macros = patch.macros as unknown as Prisma.InputJsonValue;
    }
    if (patch.assumptions !== undefined) {
      data.assumptions =
        patch.assumptions === null
          ? Prisma.DbNull
          : (patch.assumptions as unknown as Prisma.InputJsonValue);
    }
    if (patch.visualUrl !== undefined) data.visualUrl = patch.visualUrl;
    if (patch.visualMode !== undefined) data.visualMode = patch.visualMode;
    if (patch.chatNote !== undefined) data.chatNote = patch.chatNote;
    if (patch.transcript !== undefined) {
      data.transcript =
        patch.transcript === null
          ? Prisma.DbNull
          : (patch.transcript as unknown as Prisma.InputJsonValue);
    }
    if (patch.completed !== undefined) {
      data.completed = patch.completed;
      // Completing a planned meal "now": today gets the current time; past and
      // future dates keep their planned slot anchor timestamp.
      if (
        patch.completed &&
        !existing.completed &&
        patch.timestamp === undefined &&
        (patch.date ?? existing.date) === todayDateKey()
      ) {
        data.timestamp = new Date();
      }
    }
    if (patch.sourceEntryId !== undefined) {
      data.sourceEntryId = patch.sourceEntryId;
    }
    if (patch.reviewedAt !== undefined) {
      data.reviewedAt = patch.reviewedAt;
    }

    const updated = await prisma.mealEntry.update({
      where: { id: existing.id, userId: user.id },
      data,
    });
    await invalidateUserCache(user.id);
    if (patch.completed === true && !existing.completed) {
      await notifyStreakMilestone(user.id);
    }
    // Only content edits are logged; slot/date moves and eaten/planned toggles
    // are normal board interactions and intentionally excluded.
    const editedFields = [
      "title",
      "ingredients",
      "macros",
      "assumptions",
    ].filter((field) => field in patch);
    if (editedFields.length > 0) {
      logAppEvent({
        level: "info",
        event: "meal.updated",
        scope: "api/meals/[id]",
        message: "Meal updated",
        userId: user.id,
        route: "/api/meals/[id]",
        method: "PATCH",
        statusCode: 200,
        context: {
          mealId: existing.id,
          fields: editedFields.join(","),
        },
      });
    }

    return NextResponse.json(toMealEntryView(updated));
  } catch (error) {
    if (error instanceof ValidationError) {
      return jsonError(error.message, 400);
    }
    if (error instanceof SyntaxError) {
      return jsonError("Invalid JSON body", 400);
    }
    logAppEvent({
      level: "error",
      event: "meal.update_failed",
      scope: "api/meals/[id]",
      message: "PATCH failed",
      error,
      route: "/api/meals/[id]",
      method: "PATCH",
      statusCode: 500,
    });
    return jsonError("Failed to update meal", 500);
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

    const result = await prisma.mealEntry.deleteMany({
      where: { id, userId: user.id },
    });
    if (result.count === 0) return jsonError("Meal not found", 404);

    await invalidateUserCache(user.id);
    logAppEvent({
      level: "info",
      event: "meal.deleted",
      scope: "api/meals/[id]",
      message: "Meal deleted",
      userId: user.id,
      route: "/api/meals/[id]",
      method: "DELETE",
      statusCode: 200,
      context: { mealId: id },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    logAppEvent({
      level: "error",
      event: "meal.delete_failed",
      scope: "api/meals/[id]",
      message: "DELETE failed",
      error,
      route: "/api/meals/[id]",
      method: "DELETE",
      statusCode: 500,
    });
    return jsonError("Failed to delete meal", 500);
  }
}
