import { logAppEvent } from "@/lib/appLogs";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@clerk/nextjs/server";
import { resolveMealVisualUrl } from "@/lib/mealVisual";
import { prisma } from "@/lib/prisma";
import { invalidateUserCache } from "@/lib/redis";

export const dynamic = "force-dynamic";

const MAX_EXCLUDE_URLS = 20;

function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

interface VisualRequestOptions {
  refresh: boolean;
  persist: boolean;
  excludeUrls: string[];
}

async function parseVisualRequest(
  request: NextRequest,
): Promise<VisualRequestOptions | NextResponse> {
  const raw = await request.text().catch(() => "");
  if (!raw.trim()) {
    return { refresh: false, persist: true, excludeUrls: [] };
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return jsonError("Invalid JSON body", 400);
  }
  if (!isRecord(body)) return jsonError("Request body must be an object", 400);

  if (body.refresh !== undefined && typeof body.refresh !== "boolean") {
    return jsonError("refresh must be a boolean", 400);
  }
  if (body.persist !== undefined && typeof body.persist !== "boolean") {
    return jsonError("persist must be a boolean", 400);
  }
  let excludeUrls: string[] = [];
  if (body.excludeUrls !== undefined) {
    if (
      !Array.isArray(body.excludeUrls) ||
      body.excludeUrls.length > MAX_EXCLUDE_URLS ||
      body.excludeUrls.some(
        (item) => typeof item !== "string" || item.length > 2048,
      )
    ) {
      return jsonError(
        `excludeUrls must be an array of up to ${MAX_EXCLUDE_URLS} strings`,
        400,
      );
    }
    excludeUrls = body.excludeUrls.filter((item) => item.trim().length > 0);
  }

  return {
    refresh: body.refresh === true,
    persist: body.persist !== false,
    excludeUrls,
  };
}

/**
 * Resolve and persist a food image for a meal entry when it does not already
 * have one. Called lazily by meal cards and safe to repeat. With
 * `{ refresh: true }` it looks up a different image, excluding the current
 * one (and any `excludeUrls` supplied by the client).
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { userId } = await auth();
    if (!userId) return jsonError("Unauthorized", 401);

    const options = await parseVisualRequest(request);
    if (options instanceof NextResponse) return options;

    const user = await prisma.user.findUnique({ where: { clerkId: userId } });
    if (!user) return jsonError("User not found", 404);

    const { id } = await params;
    if (!id) return jsonError("Meal id is required", 400);

    const existing = await prisma.mealEntry.findFirst({
      where: { id, userId: user.id },
    });
    if (!existing) return jsonError("Meal not found", 404);

    if (!options.refresh && existing.visualUrl) {
      return NextResponse.json({ visualUrl: existing.visualUrl });
    }

    if (options.refresh) {
      const excludeUrls = [
        ...new Set(
          [existing.visualUrl, ...options.excludeUrls].filter(
            (value): value is string =>
              typeof value === "string" && value.length > 0,
          ),
        ),
      ];
      const visualUrl = await resolveMealVisualUrl(
        existing.title,
        excludeUrls.length > 0 ? { excludeUrls } : undefined,
      );
      if (!visualUrl) {
        return NextResponse.json({
          visualUrl: existing.visualUrl ?? null,
          refreshed: false,
        });
      }

      if (options.persist) {
        await prisma.mealEntry.update({
          where: { id: existing.id, userId: user.id },
          data: { visualUrl },
        });
        await invalidateUserCache(user.id);
      }
      return NextResponse.json({ visualUrl, refreshed: true });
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
    logAppEvent({
      level: "error",
      event: "meal.visual_failed",
      scope: "api/meals/[id]/visual",
      message: "Visual lookup failed",
      error,
      route: "/api/meals/[id]/visual",
      method: "POST",
      statusCode: 500,
    });
    return jsonError("Failed to resolve meal visual", 500);
  }
}
