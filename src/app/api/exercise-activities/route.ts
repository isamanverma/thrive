import { logAppEvent } from "@/lib/appLogs";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@clerk/nextjs/server";
import {
  ActivityValidationError,
  parseExerciseActivityInput,
  toExerciseActivityView,
} from "@/lib/exerciseActivities";
import { isDateKey, parseDateKey } from "@/lib/mealDate";
import { prisma } from "@/lib/prisma";
import { invalidateUserCache } from "@/lib/redis";
import { getLocalDateKey, normalizeTimeZone } from "@/lib/userTimeZone";

export const dynamic = "force-dynamic";

const MAX_RANGE_DAYS = 370;

function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return jsonError("Unauthorized", 401);

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
      include: { preferences: true },
    });
    if (!user) return jsonError("User not found", 404);

    const url = new URL(request.url);
    const dateParam = url.searchParams.get("date");
    const fromParam = url.searchParams.get("from");
    const toParam = url.searchParams.get("to");

    let where:
      | { userId: string; date: string }
      | { userId: string; date: { gte: string; lte: string } };
    if (dateParam !== null) {
      if (!isDateKey(dateParam)) {
        return jsonError("date must be YYYY-MM-DD", 400);
      }
      where = { userId: user.id, date: dateParam };
    } else if (fromParam !== null || toParam !== null) {
      if (!fromParam || !toParam) {
        return jsonError("Both from and to are required", 400);
      }
      if (!isDateKey(fromParam) || !isDateKey(toParam)) {
        return jsonError("from and to must be YYYY-MM-DD", 400);
      }
      if (fromParam > toParam) {
        return jsonError("from must be before or equal to to", 400);
      }
      const span =
        (parseDateKey(toParam).getTime() -
          parseDateKey(fromParam).getTime()) /
        86_400_000;
      if (span > MAX_RANGE_DAYS) {
        return jsonError(
          `date range must be ${MAX_RANGE_DAYS} days or fewer`,
          400,
        );
      }
      where = { userId: user.id, date: { gte: fromParam, lte: toParam } };
    } else {
      const todayKey = getLocalDateKey(
        new Date(),
        normalizeTimeZone(user.preferences?.timezone),
      );
      where = { userId: user.id, date: todayKey };
    }

    const rows = await prisma.exerciseActivity.findMany({
      where,
      orderBy: [{ date: "asc" }, { createdAt: "asc" }],
    });
    return NextResponse.json({
      activities: rows.map(toExerciseActivityView),
    });
  } catch (error) {
    logAppEvent({
      level: "error",
      event: "activity.list_failed",
      scope: "api/exercise-activities",
      message: "GET failed",
      error,
      route: "/api/exercise-activities",
      method: "GET",
      statusCode: 500,
    });
    return jsonError("Failed to load activities", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return jsonError("Unauthorized", 401);

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
      include: { preferences: true },
    });
    if (!user) return jsonError("User not found", 404);

    const body: unknown = await request.json().catch(() => {
      throw new ActivityValidationError("Invalid JSON body");
    });
    const input = parseExerciseActivityInput(body);
    const timeZone = normalizeTimeZone(user.preferences?.timezone);
    const todayKey = getLocalDateKey(new Date(), timeZone);
    const dateKey = input.date ?? todayKey;
    if (dateKey > todayKey) {
      return jsonError("Activities can only be logged for today or past dates", 400);
    }

    const created = await prisma.exerciseActivity.create({
      data: {
        userId: user.id,
        date: dateKey,
        title: input.title,
        durationMinutes: input.durationMinutes,
        intensity: input.intensity,
        replacesPlan: input.replacesPlan,
      },
    });
    await invalidateUserCache(user.id);
    logAppEvent({
      level: "info",
      event: "activity.created",
      scope: "api/exercise-activities",
      message: "Activity logged",
      userId: user.id,
      route: "/api/exercise-activities",
      method: "POST",
      statusCode: 201,
      context: {
        activityId: created.id,
        date: created.date,
        replacesPlan: created.replacesPlan,
      },
    });

    return NextResponse.json(
      { activity: toExerciseActivityView(created) },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof ActivityValidationError) {
      return jsonError(error.message, 400);
    }
    if (error instanceof SyntaxError) {
      return jsonError("Invalid JSON body", 400);
    }
    logAppEvent({
      level: "error",
      event: "activity.create_failed",
      scope: "api/exercise-activities",
      message: "POST failed",
      error,
      route: "/api/exercise-activities",
      method: "POST",
      statusCode: 500,
    });
    return jsonError("Failed to log activity", 500);
  }
}
