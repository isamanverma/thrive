import { logAppEvent } from "@/lib/appLogs";
import { NextResponse } from "next/server";

import { auth } from "@clerk/nextjs/server";
import { markAllNotificationsRead } from "@/lib/notifications";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({ where: { clerkId: userId } });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const updated = await markAllNotificationsRead(user.id);
    return NextResponse.json({ updated, unreadCount: 0 });
  } catch (error) {
    logAppEvent({
      level: "error",
      event: "notifications.read_all_failed",
      scope: "api/notifications/read-all",
      message: "POST failed",
      error,
      route: "/api/notifications/read-all",
      method: "POST",
      statusCode: 500,
    });
    return NextResponse.json(
      { error: "Failed to mark notifications as read" },
      { status: 500 },
    );
  }
}
