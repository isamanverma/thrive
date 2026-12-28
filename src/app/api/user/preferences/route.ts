import { logAppEvent } from "@/lib/appLogs";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import {
  MEAL_SLOT_OPTIONS,
  isMealSlotOption,
  normalizeMealSlots,
  parseMealSlots,
  THEME_OPTIONS,
} from "@/lib/profileOptions";
import { invalidateUserCache } from "@/lib/redis";
import { ensureUserForClerk } from "@/lib/userAccount";
import { isValidTimeZone } from "@/lib/userTimeZone";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function withMealSlots<T extends { mealSlots?: unknown }>(preferences: T) {
  return {
    ...preferences,
    mealSlots: normalizeMealSlots(preferences.mealSlots),
  };
}

export async function GET() {
  const { userId: clerkId } = await auth();
  if (!clerkId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const user = await ensureUserForClerk(clerkId);
    const preferences = await prisma.userPreference.upsert({
      where: { userId: user.id },
      update: {},
      create: { userId: user.id },
    });

    return NextResponse.json(withMealSlots(preferences));
  } catch (error) {
    logAppEvent({
      level: "error",
      event: "preferences.load_failed",
      scope: "api/preferences",
      message: "GET failed",
      error,
      route: "/api/user/preferences",
      method: "GET",
      statusCode: 500,
    });
    return NextResponse.json(
      { error: "Failed to load preferences" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  const { userId: clerkId } = await auth();
  if (!clerkId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
  if (!isRecord(body)) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const {
    weekStartDay,
    dayCount,
    theme,
    timezone,
    emailRecap,
    emailReminders,
    mealSlots,
  } = body;
  const updates: {
    weekStartDay?: number;
    dayCount?: number;
    theme?: string;
    timezone?: string;
    emailRecap?: boolean;
    emailReminders?: boolean;
    mealSlots?: string;
  } = {};

  if (weekStartDay !== undefined) {
    if (
      typeof weekStartDay !== "number" ||
      !Number.isInteger(weekStartDay) ||
      weekStartDay < 0 ||
      weekStartDay > 6
    ) {
      return NextResponse.json(
        { error: "Week start day must be an integer from 0 (Sunday) to 6 (Saturday)." },
        { status: 400 },
      );
    }
    updates.weekStartDay = weekStartDay;
  }

  if (dayCount !== undefined) {
    if (
      typeof dayCount !== "number" ||
      !Number.isInteger(dayCount) ||
      dayCount < 1 ||
      dayCount > 7
    ) {
      return NextResponse.json(
        { error: "Planner length must be between 1 and 7 days." },
        { status: 400 },
      );
    }
    updates.dayCount = dayCount;
  }

  if (theme !== undefined) {
    if (
      typeof theme !== "string" ||
      !(THEME_OPTIONS as readonly string[]).includes(theme)
    ) {
      return NextResponse.json(
        { error: "Theme must be one of: light, dark, system." },
        { status: 400 },
      );
    }
    updates.theme = theme;
  }

  if (timezone !== undefined) {
    if (!isValidTimeZone(timezone)) {
      return NextResponse.json(
        { error: "Timezone must be a valid IANA timezone." },
        { status: 400 },
      );
    }
    updates.timezone = timezone.trim();
  }

  if (emailRecap !== undefined) {
    if (typeof emailRecap !== "boolean") {
      return NextResponse.json(
        { error: "emailRecap must be a boolean." },
        { status: 400 },
      );
    }
    updates.emailRecap = emailRecap;
  }

  if (emailReminders !== undefined) {
    if (typeof emailReminders !== "boolean") {
      return NextResponse.json(
        { error: "emailReminders must be a boolean." },
        { status: 400 },
      );
    }
    updates.emailReminders = emailReminders;
  }

  if (mealSlots !== undefined) {
    const validSlots =
      Array.isArray(mealSlots) &&
      mealSlots.length > 0 &&
      mealSlots.every(isMealSlotOption);
    if (!validSlots) {
      return NextResponse.json(
        {
          error:
            "mealSlots must include at least one of breakfast, lunch, snack, dinner.",
        },
        { status: 400 },
      );
    }
    updates.mealSlots = parseMealSlots(mealSlots).join(",");
  }

  try {
    const user = await ensureUserForClerk(clerkId);

    const preferences = await prisma.userPreference.upsert({
      where: { userId: user.id },
      update: updates,
      create: {
        userId: user.id,
        weekStartDay: updates.weekStartDay ?? 1,
        dayCount: updates.dayCount ?? 7,
        theme: updates.theme ?? "system",
        timezone: updates.timezone ?? "UTC",
        emailRecap: updates.emailRecap ?? true,
        emailReminders: updates.emailReminders ?? true,
        mealSlots: updates.mealSlots ?? MEAL_SLOT_OPTIONS.join(","),
      },
    });
    await invalidateUserCache(user.id);

    return NextResponse.json(withMealSlots(preferences));
  } catch (error) {
    logAppEvent({
      level: "error",
      event: "preferences.update_failed",
      scope: "api/preferences",
      message: "PATCH failed",
      error,
      route: "/api/user/preferences",
      method: "PATCH",
      statusCode: 500,
    });
    return NextResponse.json(
      { error: "Failed to save preferences" },
      { status: 500 },
    );
  }
}
