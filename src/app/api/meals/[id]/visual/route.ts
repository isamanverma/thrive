import { logger } from "@/lib/logger";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@clerk/nextjs/server";
import { resolveMealVisualUrl } from "@/lib/mealVisual";
import { prisma } from "@/lib/prisma";
import { invalidateUserCache } from "@/lib/redis";

export const dynamic = "force-dynamic";

function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

/**
 * Resolve and persist a food image for a meal entry when it does not already
 * have one. Called lazily by meal cards and safe to repeat.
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

    if (existing.visualUrl) {
      return NextResponse.json({ visualUrl: existing.visualUrl });
    }

    const visualUrl = await resolveMealVisualUrl(existing.title);
    if (!visualUrl) {
      return NextResponse.json({ visualUrl: null });
    }

    await prisma.mealEntry.update({
      where: { id: existing.id, userId: user.id },
      data: { visualUrl },
    });
    await invalidateUserCache(user.id);

    return NextResponse.json({ visualUrl });
  } catch (error) {
    logger.error("api/meals", "Visual lookup failed", error);
    return jsonError("Failed to resolve meal visual", 500);
  }
}
