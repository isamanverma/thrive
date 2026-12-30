import { logAppEvent } from "@/lib/appLogs";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@clerk/nextjs/server";
import {
  ActivityValidationError,
  parseExerciseActivityPatch,
  toExerciseActivityView,
} from "@/lib/exerciseActivities";
import { prisma } from "@/lib/prisma";
import { invalidateUserCache } from "@/lib/redis";

export const dynamic = "force-dynamic";

function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

async function resolveOwnedActivity(
  userId: string,
  params: Promise<{ id: string }>,
) {
  const { id } = await params;
  if (!id || typeof id !== "string") {
    return { error: jsonError("Activity id is required", 400) } as const;
  }
  const existing = await prisma.exerciseActivity.findFirst({
    where: { id, userId },
  });
  if (!existing) {
    return { error: jsonError("Activity not found", 404) } as const;
  }
  return { id, existing } as const;
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { userId } = await auth();
    if (!userId) return jsonError("Unauthorized", 401);
    const user = await prisma.user.findUnique({ where: { clerkId: userId } });
    if (!user) return jsonError("User not found", 404);

    const owned = await resolveOwnedActivity(user.id, params);
    if ("error" in owned) return owned.error;

    const body: unknown = await request.json().catch(() => {
      throw new ActivityValidationError("Invalid JSON body");
    });
    const patch = parseExerciseActivityPatch(body);
    const titleChanged =
      patch.title !== undefined && patch.title !== owned.existing.title;

    const updated = await prisma.exerciseActivity.update({
      where: { id: owned.id, userId: user.id },
      data: {
        ...(patch.title !== undefined ? { title: patch.title } : {}),
        ...(patch.durationMinutes !== undefined
          ? { durationMinutes: patch.durationMinutes }
          : {}),
        ...(patch.intensity !== undefined
          ? { intensity: patch.intensity }
          : {}),
        ...(patch.replacesPlan !== undefined
          ? { replacesPlan: patch.replacesPlan }
          : {}),
        ...(titleChanged ? { visualDataUrl: null } : {}),
      },
    });
    await invalidateUserCache(user.id);
    return NextResponse.json({ activity: toExerciseActivityView(updated) });
  } catch (error) {
    if (error instanceof ActivityValidationError) {
      return jsonError(error.message, 400);
    }
    if (error instanceof SyntaxError) {
      return jsonError("Invalid JSON body", 400);
    }
    logAppEvent({
      level: "error",
      event: "activity.update_failed",
      scope: "api/exercise-activities/[id]",
      message: "PATCH failed",
      error,
      route: "/api/exercise-activities/[id]",
      method: "PATCH",
      statusCode: 500,
    });
    return jsonError("Failed to update activity", 500);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { userId } = await auth();
    if (!userId) return jsonError("Unauthorized", 401);
    const user = await prisma.user.findUnique({ where: { clerkId: userId } });
    if (!user) return jsonError("User not found", 404);

    const owned = await resolveOwnedActivity(user.id, params);
    if ("error" in owned) return owned.error;

    await prisma.exerciseActivity.deleteMany({
      where: { id: owned.id, userId: user.id },
    });
    await invalidateUserCache(user.id);
    return NextResponse.json({ success: true });
  } catch (error) {
    logAppEvent({
      level: "error",
      event: "activity.delete_failed",
      scope: "api/exercise-activities/[id]",
      message: "DELETE failed",
      error,
      route: "/api/exercise-activities/[id]",
      method: "DELETE",
      statusCode: 500,
    });
    return jsonError("Failed to delete activity", 500);
  }
}
