import { logAppEvent } from "@/lib/appLogs";
import { NextResponse } from "next/server";

import { auth } from "@clerk/nextjs/server";
import { listNotifications } from "@/lib/notifications";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({ where: { clerkId: userId } });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const data = await listNotifications(user.id);
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    logAppEvent({
      level: "error",
      event: "notifications.load_failed",
      scope: "api/notifications",
      message: "GET failed",
      error,
      route: "/api/notifications",
      method: "GET",
      statusCode: 500,
    });
    return NextResponse.json(
      { error: "Failed to load notifications" },
      { status: 500 },
    );
  }
}
