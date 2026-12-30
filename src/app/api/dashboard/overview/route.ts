import { logAppEvent } from "@/lib/appLogs";
import { logger } from "@/lib/logger";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@clerk/nextjs/server";
import {
  addDays,
  dayOfWeek,
  isDateKey,
  parseDateKey,
  todayDateKey,
  weekRange,
} from "@/lib/mealDate";
import {
  computeExerciseWeekProgress,
  exerciseWeekKeys,
  isStandaloneExercisePlan,
  normalizeExerciseDay,
  toExercisePlanItemView,
} from "@/lib/exercisePlans";
import { enrichExercisePlanItem } from "@/lib/exercisePlanCatalog";
import { toExerciseActivityView } from "@/lib/exerciseActivities";
import {
  toMealEntryView,
  type MealEntryView,
} from "@/lib/mealEntry";
import {
  computeTargets,
  isProfileComplete,
  resolveEffectiveWeight,
} from "@/lib/nutritionTargets";
import { prisma } from "@/lib/prisma";
import { cacheGet, cacheSet, getUserCacheVersion } from "@/lib/redis";
import { computeMealStreak } from "@/lib/streak";

export const dynamic = "force-dynamic";

// Bump when the overview payload shape or exercise aggregation changes so
// existing Redis cache entries are bypassed immediately after deploy.
const OVERVIEW_CACHE_SCHEMA = 3;

const SLOT_LABELS: Record<string, "Breakfast" | "Lunch" | "Snack" | "Dinner"> =
  {
    breakfast: "Breakfast",
    lunch: "Lunch",
    dinner: "Dinner",
    snack: "Snack",
  };

type TodayMeal = MealEntryView & {
  name: string;
  type: "Breakfast" | "Lunch" | "Snack" | "Dinner";
  image: string;
  calories: number;
};

function slotType(slot: string): TodayMeal["type"] {
  return SLOT_LABELS[slot] ?? "Snack";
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
      include: { preferences: true },
    });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const version = await getUserCacheVersion(user.id);
    const cacheKey = `dashboard:overview:${user.id}:${targetDateKey}:v${version}:s${OVERVIEW_CACHE_SCHEMA}`;
    const cached = await cacheGet<Record<string, unknown>>(cacheKey);
    if (cached) return NextResponse.json(cached);

    const weekStartDay = user.preferences?.weekStartDay ?? 1;
    const { from: weekFrom, to: weekTo } = weekRange(targetDateKey, weekStartDay, 7);
    const todayKey = todayDateKey();

    const progressStart = parseDateKey(weekFrom);
    const progressEnd = new Date(
      parseDateKey(weekTo).getTime() + 24 * 60 * 60 * 1000 - 1,
    );
    const targetDayOfWeek = (dayOfWeek(targetDateKey) + 6) % 7;
    const exerciseWeek = exerciseWeekKeys(targetDateKey);
    const exerciseItemsOrderBy = [
      { dayOfWeek: "asc" as const },
      { order: "asc" as const },
    ];
    const exercisePlansOrderBy = [
      { isActive: "desc" as const },
      { createdAt: "asc" as const },
    ];

    const [
      rows,
      progressRows,
      completedRows,
      exercisePlans,
      activityRows,
      latestWeightLog,
    ] = await Promise.all([
      prisma.mealEntry.findMany({
        where: {
          userId: user.id,
          date: { gte: weekFrom, lte: weekTo },
        },
        orderBy: [{ date: "asc" }, { timestamp: "asc" }],
      }),
      prisma.progress
        .findMany({
          where: {
            userId: user.id,
            date: { gte: progressStart, lte: progressEnd },
          },
          orderBy: { date: "asc" },
        })
        .catch((progressError) => {
          logger.warn("api/dashboard", "Progress query failed", progressError);
          return [] as Array<{ date: Date; weight: number | null }>;
        }),
      prisma.mealEntry
        .findMany({
          where: {
            userId: user.id,
            date: { gte: addDays(todayKey, -60), lte: todayKey },
            completed: true,
          },
          select: { date: true },
        })
        .catch((streakError) => {
          logger.warn("api/dashboard", "Streak query failed", streakError);
          return [] as Array<{ date: string }>;
        }),
      prisma.exercisePlan.findMany({
        where: { userId: user.id },
        include: {
          items: {
            orderBy: exerciseItemsOrderBy,
            include: {
              completions: {
                where: {
                  date: {
                    gte: exerciseWeek.weekStartKey,
                    lte: exerciseWeek.weekEndKey,
                  },
                },
                select: { date: true, completedAt: true },
              },
            },
          },
        },
        orderBy: exercisePlansOrderBy,
      }),
      prisma.exerciseActivity.findMany({
        where: { userId: user.id, date: targetDateKey },
        orderBy: [{ createdAt: "asc" }],
      }),
      prisma.progress
        .findFirst({
          where: { userId: user.id, weight: { not: null } },
          orderBy: { date: "desc" },
          select: { weight: true },
        })
        .catch((weightError) => {
          logger.warn("api/dashboard", "Latest weight query failed", weightError);
          return null as { weight: number | null } | null;
        }),
    ]);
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
        const order = { Breakfast: 0, Lunch: 1, Snack: 2, Dinner: 3 };
        return order[a.type] - order[b.type];
      });

    const weightByDate = new Map<string, number>(
      progressRows
        .filter((row) => typeof row.weight === "number")
        .map((row) => [
          row.date.toISOString().slice(0, 10),
          row.weight as number,
        ]),
    );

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

    const effectiveWeight = resolveEffectiveWeight(
      user.weight,
      latestWeightLog?.weight ?? null,
    );

    const targets = computeTargets({
      age: user.age,
      weight: effectiveWeight,
      height: user.height,
      sex: user.sex,
      activityLevel: user.activityLevel,
      goals: user.goals,
      targetCalories: user.targetCalories,
      targetProtein: user.targetProtein,
      targetCarbs: user.targetCarbs,
      targetFat: user.targetFat,
    });

    const completedToday = todayEntries.filter((entry) => entry.completed);
    const caloriesConsumedToday = completedToday.reduce(
      (sum, entry) => sum + entry.macros.calories,
      0,
    );
    const plannedCaloriesToday = todayEntries
      .filter((entry) => !entry.completed)
      .reduce((sum, entry) => sum + entry.macros.calories, 0);
    const totalCaloriesToday = caloriesConsumedToday;
    const completedDates = new Set(completedRows.map((row) => row.date));

    const allExerciseItems = exercisePlans.flatMap((plan) => plan.items);
    const namedExercisePlans = exercisePlans.filter(
      (plan) => !isStandaloneExercisePlan(plan),
    );
    const primaryExercisePlan =
      namedExercisePlans.find((plan) => plan.isActive) ??
      namedExercisePlans[0] ??
      null;
    const dayExerciseItems = allExerciseItems
      .filter(
        (item) => normalizeExerciseDay(item.dayOfWeek) === targetDayOfWeek,
      )
      .map((item) =>
        enrichExercisePlanItem(
          toExercisePlanItemView(item, { dateKey: targetDateKey }),
        ),
      );

    const responseData = {
      user: {
        name: user.name,
        weight: user.weight,
        goals: user.goals,
        activityLevel: user.activityLevel,
        age: user.age,
        height: user.height,
        sex: user.sex,
        profileComplete: isProfileComplete({
          age: user.age,
          weight: user.weight,
          height: user.height,
          sex: user.sex,
        }),
      },
      todayMeals,
      exercise: {
        planId: primaryExercisePlan?.id ?? null,
        planName:
          namedExercisePlans.length > 1
            ? "All plans"
            : (primaryExercisePlan?.name ?? null),
        planProgress: computeExerciseWeekProgress(
          allExerciseItems,
          exerciseWeek.weekStartKey,
        ).progress,
        items: dayExerciseItems,
        activities: activityRows.map(toExerciseActivityView),
      },
      weeklyData,
      stats: {
        mealCompletionRate:
          todayEntries.length > 0
            ? Math.round((completedToday.length / todayEntries.length) * 100)
            : 0,
        totalCaloriesToday,
        caloriesConsumedToday,
        plannedCaloriesToday,
        caloriesRemaining: Math.max(
          0,
          targets.calories - caloriesConsumedToday,
        ),
        targets,
        streakDays: computeMealStreak(completedDates, todayKey),
      },
    };

    await cacheSet(cacheKey, responseData, { ex: 60 * 60 });

    return NextResponse.json(responseData);
  } catch (error) {
    logAppEvent({
      level: "error",
      event: "dashboard.load_failed",
      scope: "api/dashboard",
      message: "Overview request failed",
      error,
      route: "/api/dashboard/overview",
      method: "GET",
      statusCode: 500,
    });
    return NextResponse.json(
      { error: "Failed to load dashboard data" },
      { status: 500 },
    );
  }
}
