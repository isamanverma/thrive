import { logger } from "@/lib/logger";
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
    logger.error("api/notifications/read-all", "POST failed", error);
    return NextResponse.json(
      { error: "Failed to mark notifications as read" },
      { status: 500 },
    );
  }
}
