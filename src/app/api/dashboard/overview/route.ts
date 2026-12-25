import { NextRequest, NextResponse } from "next/server";

import { auth } from "@clerk/nextjs/server";
import {
  addDays,
  isDateKey,
  parseDateKey,
  todayDateKey,
  weekRange,
} from "@/lib/mealDate";
import {
  toMealEntryView,
  type MealEntryView,
} from "@/lib/mealEntry";
import { computeTargets } from "@/lib/nutritionTargets";
import { prisma } from "@/lib/prisma";
import { getUserCacheVersion, redis } from "@/lib/redis";

export const dynamic = "force-dynamic";

const SLOT_LABELS: Record<string, "Breakfast" | "Lunch" | "Dinner" | "Snack"> =
  {
    breakfast: "Breakfast",
    lunch: "Lunch",
    dinner: "Dinner",
    snack: "Snack",
  };

type TodayMeal = MealEntryView & {
  name: string;
  type: "Breakfast" | "Lunch" | "Dinner" | "Snack";
  image: string;
  calories: number;
};

function slotType(slot: string): TodayMeal["type"] {
  return SLOT_LABELS[slot] ?? "Snack";
}

function computeStreak(completedDates: Set<string>, endKey: string): number {
  let cursor = endKey;
  if (!completedDates.has(cursor)) {
    cursor = addDays(cursor, -1);
  }
  let streak = 0;
  while (completedDates.has(cursor)) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(request.url);
    const dateParam = url.searchParams.get("date");
    if (dateParam !== null && !isDateKey(dateParam)) {
      return NextResponse.json(
        { error: "date must be YYYY-MM-DD" },
        { status: 400 },
      );
    }
    const targetDateKey = dateParam ?? todayDateKey();

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const version = await getUserCacheVersion(user.id);
    const cacheKey = `dashboard:overview:${user.id}:${targetDateKey}:v${version}`;
    if (redis) {
      try {
        const cached = await redis.get(cacheKey);
        if (cached) return NextResponse.json(cached);
      } catch (err) {
        console.error("Dashboard redis get error:", err);
      }
    }

    const { from: weekFrom, to: weekTo } = weekRange(targetDateKey, 1, 7);
    const todayKey = todayDateKey();
    const queryFrom =
      addDays(targetDateKey, -60) < addDays(todayKey, -60)
        ? addDays(targetDateKey, -60)
        : addDays(todayKey, -60);
    const queryTo = weekTo > todayKey ? weekTo : todayKey;

    const rows = await prisma.mealEntry.findMany({
      where: {
        userId: user.id,
        date: { gte: queryFrom, lte: queryTo },
      },
      orderBy: [{ date: "asc" }, { timestamp: "asc" }],
    });
    const entries = rows.map(toMealEntryView);

    const weekEntries = entries.filter(
      (entry) => entry.date >= weekFrom && entry.date <= weekTo,
    );
    const todayEntries = entries.filter(
      (entry) => entry.date === targetDateKey,
    );

    const todayMeals: TodayMeal[] = todayEntries
      .map((entry) => ({
        ...entry,
        name: entry.title,
        type: slotType(entry.slot),
        image: entry.visualUrl ?? "",
        calories: entry.macros.calories,
      }))
      .sort((a, b) => {
        const order = { Breakfast: 0, Lunch: 1, Dinner: 2, Snack: 3 };
        return order[a.type] - order[b.type];
      });

    let weightByDate = new Map<string, number>();
    try {
      const start = parseDateKey(weekFrom);
      const end = new Date(parseDateKey(weekTo).getTime() + 24 * 60 * 60 * 1000 - 1);
      const progressRows = await prisma.progress.findMany({
        where: {
          userId: user.id,
          date: { gte: start, lte: end },
        },
        orderBy: { date: "asc" },
      });
      weightByDate = new Map(
        progressRows
          .filter((row) => typeof row.weight === "number")
          .map((row) => [
            row.date.toISOString().slice(0, 10),
            row.weight as number,
          ]),
      );
    } catch (progressError) {
      console.error("Dashboard progress query error:", progressError);
    }

    const weeklyData = Array.from({ length: 7 }, (_, index) => {
      const dateKey = addDays(weekFrom, index);
      const dayEntries = weekEntries.filter(
        (entry) => entry.date === dateKey,
      );
      const caloriesConsumed = dayEntries
        .filter((entry) => entry.completed)
        .reduce((sum, entry) => sum + entry.macros.calories, 0);
      return {
        day: parseDateKey(dateKey).toLocaleDateString("en-US", {
          weekday: "short",
          timeZone: "UTC",
        }),
        date: dateKey,
        caloriesConsumed,
        weight: weightByDate.get(dateKey) ?? null,
      };
    });

    const targets = computeTargets({
      age: user.age,
      weight: user.weight,
      height: user.height,
      sex: user.sex,
      activityLevel: user.activityLevel,
      goals: user.goals,
    });

    const completedToday = todayEntries.filter((entry) => entry.completed);
    const totalCaloriesToday = todayEntries.reduce(
      (sum, entry) => sum + entry.macros.calories,
      0,
    );
    const caloriesConsumedToday = completedToday.reduce(
      (sum, entry) => sum + entry.macros.calories,
      0,
    );
    const completedDates = new Set(
      entries
        .filter((entry) => entry.completed)
        .map((entry) => entry.date),
    );

    const responseData = {
      user: {
        name: user.name,
        weight: user.weight,
        goals: user.goals,
        activityLevel: user.activityLevel,
      },
      todayMeals,
      weeklyData,
      stats: {
        mealCompletionRate:
          todayEntries.length > 0
            ? Math.round((completedToday.length / todayEntries.length) * 100)
            : 0,
        totalCaloriesToday,
        caloriesConsumedToday,
        caloriesRemaining: Math.max(
          0,
          targets.calories - caloriesConsumedToday,
        ),
        targets,
        streakDays: computeStreak(completedDates, todayKey),
      },
    };

    if (redis) {
      try {
        await redis.set(cacheKey, responseData, { ex: 30 * 24 * 60 * 60 });
      } catch (err) {
        console.error("Dashboard redis set error:", err);
      }
    }

    return NextResponse.json(responseData);
  } catch (error) {
    console.error("Error loading dashboard overview:", error);
    return NextResponse.json(
      { error: "Failed to load dashboard data" },
      { status: 500 },
    );
  }
}
