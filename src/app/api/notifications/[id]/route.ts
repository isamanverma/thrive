import { logAppEvent } from "@/lib/appLogs";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@clerk/nextjs/server";
import { markNotificationRead } from "@/lib/notifications";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

export async function PATCH(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { userId } = await auth();
    if (!userId) return jsonError("Unauthorized", 401);

    const user = await prisma.user.findUnique({ where: { clerkId: userId } });
    if (!user) return jsonError("User not found", 404);

    const { id } = await params;
    if (!id || typeof id !== "string" || !id.trim()) {
      return jsonError("Notification id is required", 400);
    }

    const notification = await markNotificationRead(user.id, id);
    if (!notification) return jsonError("Notification not found", 404);

    return NextResponse.json({ notification });
  } catch (error) {
    logAppEvent({
      level: "error",
      event: "notifications.update_failed",
      scope: "api/notifications/[id]",
      message: "PATCH failed",
      error,
      route: "/api/notifications/[id]",
      method: "PATCH",
      statusCode: 500,
    });
    return jsonError("Failed to update notification", 500);
  }
}
