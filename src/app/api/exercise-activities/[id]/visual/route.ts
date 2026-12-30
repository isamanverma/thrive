import { logAppEvent } from "@/lib/appLogs";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@clerk/nextjs/server";
import { resolveActivityVisualDataUrl } from "@/lib/activityVisual";
import { prisma } from "@/lib/prisma";
import { invalidateUserCache } from "@/lib/redis";

export const dynamic = "force-dynamic";

function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

/**
 * Lazily resolve and persist a base64 activity image when the log does not
 * have one yet. Safe to retry; cached titles skip the network pipeline.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { userId } = await auth();
    if (!userId) return jsonError("Unauthorized", 401);
    const user = await prisma.user.findUnique({ where: { clerkId: userId } });
    if (!user) return jsonError("User not found", 404);

    const { id } = await params;
    if (!id || typeof id !== "string") {
      return jsonError("Activity id is required", 400);
    }
    const existing = await prisma.exerciseActivity.findFirst({
      where: { id, userId: user.id },
    });
    if (!existing) return jsonError("Activity not found", 404);
    if (existing.visualDataUrl) {
      return NextResponse.json({ visualDataUrl: existing.visualDataUrl });
    }

    const visualDataUrl = await resolveActivityVisualDataUrl(existing.title);
    if (!visualDataUrl) {
      return NextResponse.json({ visualDataUrl: null });
    }

    await prisma.exerciseActivity.updateMany({
      where: { id: existing.id, userId: user.id },
      data: { visualDataUrl },
    });
    await invalidateUserCache(user.id);
    return NextResponse.json({ visualDataUrl });
  } catch (error) {
    logAppEvent({
      level: "error",
      event: "activity.visual_failed",
      scope: "api/exercise-activities/[id]/visual",
      message: "Activity visual lookup failed",
      error,
      route: "/api/exercise-activities/[id]/visual",
      method: "POST",
      statusCode: 500,
    });
    return jsonError("Failed to resolve activity visual", 500);
  }
}
