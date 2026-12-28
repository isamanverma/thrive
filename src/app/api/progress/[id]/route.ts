import { logAppEvent } from "@/lib/appLogs";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@clerk/nextjs/server";
import { Prisma } from "@/generated/prisma";
import { parseDateKey } from "@/lib/mealDate";
import { notifyWeighInMilestones } from "@/lib/notificationTriggers";
import {
  parseWeightPatchInput,
  ProgressValidationError,
  toProgressEntryView,
} from "@/lib/progress";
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
    return { error: jsonError("Progress id is required", 400) } as const;
  }
  return { user, id } as const;
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const resolved = await resolveUserAndId(params);
    if ("error" in resolved) return resolved.error;
    const { user, id } = resolved;

    const existing = await prisma.progress.findFirst({
      where: { id, userId: user.id },
    });
    if (!existing) return jsonError("Weight entry not found", 404);

    const body: unknown = await request.json().catch(() => {
      throw new ProgressValidationError("Invalid JSON body");
    });
    const patch = parseWeightPatchInput(body);

    const data: Prisma.ProgressUpdateInput = {};
    if (patch.date !== undefined) data.date = parseDateKey(patch.date);
    if (patch.weight !== undefined) data.weight = patch.weight;
    if (patch.notes !== undefined) data.notes = patch.notes;

    const updated = await prisma.progress.update({
      where: { id: existing.id, userId: user.id },
      data,
    });
    await invalidateUserCache(user.id);
    if (patch.weight !== undefined) {
      await notifyWeighInMilestones(user.id);
    }
    logAppEvent({
      level: "info",
      event: "weight.updated",
      scope: "api/progress/[id]",
      message: "Weight entry updated",
      userId: user.id,
      route: "/api/progress/[id]",
      method: "PATCH",
      statusCode: 200,
      context: { fields: Object.keys(patch).join(",") },
    });

    return NextResponse.json({ entry: toProgressEntryView(updated) });
  } catch (error) {
    if (error instanceof ProgressValidationError) {
      return jsonError(error.message, 400);
    }
    if (error instanceof SyntaxError) {
      return jsonError("Invalid JSON body", 400);
    }
    if ((error as { code?: string })?.code === "P2025") {
      return jsonError("Weight entry not found", 404);
    }
    logAppEvent({
      level: "error",
      event: "weight.update_failed",
      scope: "api/progress/[id]",
      message: "PATCH failed",
      error,
      route: "/api/progress/[id]",
      method: "PATCH",
      statusCode: 500,
    });
    return jsonError("Failed to update weight entry", 500);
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

    const result = await prisma.progress.deleteMany({
      where: { id, userId: user.id },
    });
    if (result.count === 0) return jsonError("Weight entry not found", 404);

    await invalidateUserCache(user.id);
    logAppEvent({
      level: "info",
      event: "weight.deleted",
      scope: "api/progress/[id]",
      message: "Weight entry deleted",
      userId: user.id,
      route: "/api/progress/[id]",
      method: "DELETE",
      statusCode: 200,
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    logAppEvent({
      level: "error",
      event: "weight.delete_failed",
      scope: "api/progress/[id]",
      message: "DELETE failed",
      error,
      route: "/api/progress/[id]",
      method: "DELETE",
      statusCode: 500,
    });
    return jsonError("Failed to delete weight entry", 500);
  }
}
