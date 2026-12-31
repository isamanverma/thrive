import { formatDateKey, addDays, dayOfWeek, parseDateKey } from "../../mealDate";
import { toMealEntryView } from "../../mealEntry";
import { computeTargets, resolveEffectiveWeight } from "../../nutritionTargets";
import { prisma } from "../../prisma";
import { computeMealStreak } from "../../streak";
import { getZonedDateParts, normalizeTimeZone } from "../../userTimeZone";
import { MIU_CONTEXT_DAYS } from "../constants";
import type { MiuContext } from "./types";

export interface MiuContextUser {
  id: string;
  weight: number | null;
  height: number | null;
  age: number | null;
  sex: string | null;
  activityLevel: string | null;
  goals: string | null;
  diet_preference: string | null;
  targetCalories: number | null;
  targetProtein: number | null;
  targetCarbs: number | null;
  targetFat: number | null;
  preferences?: { timezone?: string | null } | null;
}

/** Load the 30-day user data snapshot used for miu Q&A and instant answers. */
export async function loadMiuContext(
  user: MiuContextUser,
  now = new Date(),
): Promise<MiuContext> {
  const timezone = normalizeTimeZone(user.preferences?.timezone);
  const parts = getZonedDateParts(now, timezone);
  const todayKey = parts.dateKey;
  const localTime = `${String(parts.hour).padStart(2, "0")}:${String(parts.minute).padStart(2, "0")}`;
  const windowFrom = addDays(todayKey, -(MIU_CONTEXT_DAYS - 1));
  const historyFrom = addDays(todayKey, -60);
  const futureTo = addDays(todayKey, 7);
  const todayIndex = (dayOfWeek(todayKey) + 6) % 7;

  const [
    mealRows,
    progressRows,
    latestWeightLog,
    activityRows,
    completionRows,
    exercisePlans,
  ] = await Promise.all([
    prisma.mealEntry.findMany({
      where: {
        userId: user.id,
        date: { gte: historyFrom, lte: futureTo },
      },
      orderBy: [{ date: "asc" }, { timestamp: "asc" }],
    }),
    prisma.progress.findMany({
      where: {
        userId: user.id,
        weight: { not: null },
        date: { gte: parseDateKey(windowFrom) },
      },
      orderBy: { date: "asc" },
      select: { date: true, weight: true },
    }),
    prisma.progress
      .findFirst({
        where: { userId: user.id, weight: { not: null } },
        orderBy: { date: "desc" },
        select: { weight: true },
      })
      .catch(() => null),
    prisma.exerciseActivity.findMany({
      where: {
        userId: user.id,
        date: { gte: windowFrom, lte: todayKey },
      },
      orderBy: [{ date: "asc" }, { createdAt: "asc" }],
    }),
    prisma.exerciseCompletion.findMany({
      where: {
        userId: user.id,
        date: { gte: windowFrom, lte: todayKey },
      },
      include: { planItem: { select: { name: true } } },
      orderBy: [{ date: "asc" }],
    }),
    prisma.exercisePlan.findMany({
      where: { userId: user.id },
      select: {
        name: true,
        items: {
          where: { dayOfWeek: todayIndex },
          orderBy: [{ order: "asc" }],
          select: {
            name: true,
            durationMinutes: true,
            completions: {
              where: { date: todayKey },
              select: { id: true },
            },
          },
        },
      },
    }),
  ]);

  const mealViews = mealRows.map(toMealEntryView);
  const meals = mealViews
    .filter((entry) => entry.date >= windowFrom && entry.date <= futureTo)
    .map((entry) => ({
      date: entry.date,
      slot: entry.slot,
      title: entry.title,
      calories: Math.round(entry.macros.calories),
      protein: Math.round(entry.macros.protein),
      carbs: Math.round(entry.macros.carbs),
      fat: Math.round(entry.macros.fat),
      completed: entry.completed,
    }));

  const completedDates = new Set(
    mealViews
      .filter((entry) => entry.completed && entry.date <= todayKey)
      .map((entry) => entry.date),
  );
  const streakDays = computeMealStreak(completedDates, todayKey);

  const weights = progressRows
    .filter(
      (row): row is { date: Date; weight: number } =>
        typeof row.weight === "number" && Number.isFinite(row.weight),
    )
    .map((row) => ({ date: formatDateKey(row.date), weight: row.weight }));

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

  const todayItems = exercisePlans.flatMap((plan) =>
    plan.items.map((item) => ({
      name: item.name,
      completed: (item.completions?.length ?? 0) > 0,
      durationMinutes: item.durationMinutes ?? null,
    })),
  );

  const activities = activityRows.map((row) => ({
    date: row.date,
    title: row.title,
    durationMinutes: row.durationMinutes,
    intensity: row.intensity ?? null,
  }));

  const completions = completionRows.map((row) => ({
    date: row.date,
    name: row.planItem?.name ?? "Exercise",
  }));

  return {
    todayKey,
    localTime,
    profile: {
      goals: user.goals,
      diet: user.diet_preference,
      activityLevel: user.activityLevel,
      effectiveWeight,
    },
    targets,
    meals,
    streakDays,
    weights,
    exercise: { todayItems, activities, completions },
  };
}
