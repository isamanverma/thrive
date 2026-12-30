import { cleanupAppLogs, logAppEvent } from "./appLogs";
import { logger } from "./logger";
import { addDays, formatDateKey, parseDateKey } from "./mealDate";
import {
  createNotification,
  notificationExists,
} from "./notifications";
import { notifyWeeklyRecapReady } from "./notificationTriggers";
import { computeTargets, resolveEffectiveWeight } from "./nutritionTargets";
import { prisma } from "./prisma";
import { computeMealStreak } from "./streak";
import {
  getIsoWeekKey,
  getZonedDateParts,
  normalizeTimeZone,
} from "./userTimeZone";
import {
  sendMealReminderEmail,
  sendWeeklyRecapEmail,
  sendWeighInNudgeEmail,
} from "./email";

export const CRON_USER_BATCH_LIMIT = 200;

const SLOT_LABELS: Record<string, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  snack: "Snack",
  dinner: "Dinner",
};

export interface HourlyJobSummary {
  usersScanned: number;
  notificationsCreated: number;
  emailsSent: number;
  errors: number;
}

interface CronUser {
  id: string;
  email: string;
  name: string | null;
  age: number | null;
  weight: number | null;
  height: number | null;
  sex: string | null;
  activityLevel: string | null;
  goals: string | null;
  targetCalories: number | null;
  targetProtein: number | null;
  targetCarbs: number | null;
  targetFat: number | null;
  preferences: {
    timezone: string;
    emailRecap: boolean;
    emailReminders: boolean;
  } | null;
}

function isDeliverableEmail(email: string | null | undefined): email is string {
  if (typeof email !== "string") return false;
  const trimmed = email.trim();
  return (
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) &&
    !trimmed.toLowerCase().endsWith("@placeholder.local")
  );
}

function macroCalories(macros: unknown): number {
  if (typeof macros !== "object" || macros === null) return 0;
  const calories = (macros as { calories?: unknown }).calories;
  return typeof calories === "number" && Number.isFinite(calories)
    ? Math.max(0, calories)
    : 0;
}

async function runWeeklyRecap(
  user: CronUser,
  localDateKey: string,
  hasEmail: boolean,
): Promise<{ notification: boolean; emailSent: boolean }> {
  const weekEnd = addDays(localDateKey, -1);
  const weekStart = addDays(localDateKey, -7);
  const isoWeek = getIsoWeekKey(localDateKey);
  const dedupeKey = `recap:${isoWeek}`;

  const [mealRows, workoutCount, activityCount, weightRows] = await Promise.all([
    prisma.mealEntry.findMany({
      where: {
        userId: user.id,
        completed: true,
        date: { gte: addDays(localDateKey, -60), lte: localDateKey },
      },
      select: { date: true, macros: true },
      orderBy: { date: "asc" },
    }),
    prisma.exerciseCompletion.count({
      where: {
        userId: user.id,
        date: { gte: weekStart, lte: weekEnd },
      },
    }),
    prisma.exerciseActivity.count({
      where: {
        userId: user.id,
        date: { gte: weekStart, lte: weekEnd },
      },
    }),
    prisma.progress.findMany({
      where: {
        userId: user.id,
        weight: { not: null },
        date: {
          gte: parseDateKey(weekStart),
          lt: parseDateKey(addDays(weekEnd, 1)),
        },
      },
      orderBy: { date: "asc" },
      select: { weight: true, date: true },
    }),
  ]);

  const rangeMeals = mealRows.filter(
    (row) => row.date >= weekStart && row.date <= weekEnd,
  );
  const daysLogged = new Set(rangeMeals.map((row) => row.date)).size;
  const mealsCompleted = rangeMeals.length;
  const totalCalories = rangeMeals.reduce(
    (sum, row) => sum + macroCalories(row.macros),
    0,
  );
  const avgCalories =
    daysLogged > 0 ? Math.round(totalCalories / daysLogged) : 0;

  const weights = weightRows
    .map((row) => row.weight)
    .filter((weight): weight is number => typeof weight === "number");
  const latestWeight = weights.length > 0 ? weights[weights.length - 1] : null;
  const targets = computeTargets({
    age: user.age,
    weight: resolveEffectiveWeight(user.weight, latestWeight),
    height: user.height,
    sex: user.sex,
    activityLevel: user.activityLevel,
    goals: user.goals,
    targetCalories: user.targetCalories,
    targetProtein: user.targetProtein,
    targetCarbs: user.targetCarbs,
    targetFat: user.targetFat,
  });
  const weightChange =
    weights.length >= 2
      ? Math.round((weights[weights.length - 1] - weights[0]) * 100) / 100
      : null;
  const streakDays = computeMealStreak(
    new Set(mealRows.map((row) => row.date)),
    localDateKey,
  );

  const recap = {
    name: user.name,
    weekStart,
    weekEnd,
    mealsCompleted,
    daysLogged,
    avgCalories,
    calorieTarget: targets.calories,
    workoutsCompleted: workoutCount + activityCount,
    weightChange,
    streakDays,
  } as const;

  await notifyWeeklyRecapReady(
    user.id,
    isoWeek,
    `You logged ${mealsCompleted} ${
      mealsCompleted === 1 ? "meal" : "meals"
    } across ${daysLogged} ${daysLogged === 1 ? "day" : "days"}${
      weightChange !== null
        ? ` and your weight moved ${weightChange > 0 ? "+" : ""}${weightChange.toFixed(1)} kg`
        : ""
    }.`,
  );

  let emailSent = false;
  const preferences = user.preferences;
  if ((preferences?.emailRecap ?? true) && hasEmail) {
    const result = await sendWeeklyRecapEmail({
      userId: user.id,
      to: user.email,
      name: user.name,
      recap,
      dedupeKey,
    });
    emailSent = result.sent;
  }

  return { notification: true, emailSent };
}

async function runMealReminder(
  user: CronUser,
  localDateKey: string,
  hasEmail: boolean,
): Promise<{ notification: boolean; emailSent: boolean }> {
  const dedupeKey = `meal-reminder:${localDateKey}`;
  const completedCount = await prisma.mealEntry.count({
    where: { userId: user.id, date: localDateKey, completed: true },
  });
  if (completedCount > 0) {
    return { notification: false, emailSent: false };
  }

  const plannedRows = await prisma.mealEntry.findMany({
    where: { userId: user.id, date: localDateKey, completed: false },
    orderBy: { timestamp: "asc" },
    take: 1,
    select: { title: true, slot: true, macros: true },
  });
  const planned = plannedRows[0];
  const plannedMeal = planned
    ? {
        title: planned.title,
        calories: macroCalories(planned.macros),
        slotLabel: SLOT_LABELS[planned.slot] ?? "Meal",
      }
    : null;

  const title = plannedMeal
    ? `${plannedMeal.slotLabel} planned: ${plannedMeal.calories} kcal`
    : "Did you log today's meals?";
  const body = plannedMeal
    ? `${plannedMeal.title} — ate it? Open the board to mark it eaten or add what you had.`
    : "No meals logged today yet. One sentence is enough to log dinner.";

  await createNotification({
    userId: user.id,
    type: "reminder",
    title,
    body,
    href: plannedMeal ? "/dashboard/meal-plans" : "/dashboard",
    dedupeKey,
  });

  let emailSent = false;
  const preferences = user.preferences;
  if ((preferences?.emailReminders ?? true) && hasEmail) {
    const result = await sendMealReminderEmail({
      userId: user.id,
      to: user.email,
      name: user.name,
      dateKey: localDateKey,
      plannedMeal,
    });
    emailSent = result.sent;
  }

  return { notification: true, emailSent };
}

async function runWeighInNudge(
  user: CronUser,
  localDateKey: string,
  hasEmail: boolean,
): Promise<{ notification: boolean; emailSent: boolean }> {
  const isoWeek = getIsoWeekKey(localDateKey);
  const dedupeKey = `weigh-in:${isoWeek}`;
  const windowStart = parseDateKey(addDays(localDateKey, -6));

  const recentWeighIn = await prisma.progress.findFirst({
    where: {
      userId: user.id,
      weight: { not: null },
      date: { gte: windowStart },
    },
    orderBy: { date: "desc" },
    select: { date: true },
  });
  if (recentWeighIn) {
    return { notification: false, emailSent: false };
  }

  const latestWeighIn = await prisma.progress.findFirst({
    where: { userId: user.id, weight: { not: null } },
    orderBy: { date: "desc" },
    select: { date: true },
  });
  const lastWeighInDate = latestWeighIn
    ? formatDateKey(latestWeighIn.date)
    : null;

  await createNotification({
    userId: user.id,
    type: "reminder",
    title: "Weekly weigh-in check",
    body: "No weigh-in in the last 7 days. Log one to keep your weight trend and targets accurate.",
    href: "/dashboard/progress-tracker",
    dedupeKey,
  });

  let emailSent = false;
  const preferences = user.preferences;
  if ((preferences?.emailReminders ?? true) && hasEmail) {
    const result = await sendWeighInNudgeEmail({
      userId: user.id,
      to: user.email,
      name: user.name,
      lastWeighInDate,
      dedupeKey,
    });
    emailSent = result.sent;
  }

  return { notification: true, emailSent };
}

/**
 * Hourly cron pass over a bounded user batch. Each job only runs at the
 * user's local hour/day; dedupe keys make repeated runs idempotent.
 */
export async function runHourlyJobs(
  now: Date = new Date(),
): Promise<HourlyJobSummary> {
  const startedAt = Date.now();
  const summary: HourlyJobSummary = {
    usersScanned: 0,
    notificationsCreated: 0,
    emailsSent: 0,
    errors: 0,
  };

  const fetchedUsers = (await prisma.user.findMany({
    take: CRON_USER_BATCH_LIMIT + 1,
    orderBy: { createdAt: "asc" },
    include: { preferences: true },
  })) as unknown as CronUser[];
  const hasMoreUsers = fetchedUsers.length > CRON_USER_BATCH_LIMIT;
  const users = fetchedUsers.slice(0, CRON_USER_BATCH_LIMIT);

  for (const user of users) {
    summary.usersScanned += 1;
    try {
      const timezone = normalizeTimeZone(user.preferences?.timezone);
      const local = getZonedDateParts(now, timezone);
      const hasEmail = isDeliverableEmail(user.email);

      // Time windows are broader than the exact target hour so a delayed
      // external scheduler still catches the job; dedupe keys guarantee each
      // job sends at most once per period.
      if (local.weekday === 1 && local.hour >= 8 && local.hour < 12) {
        const recapKey = `recap:${getIsoWeekKey(local.dateKey)}`;
        if (!(await notificationExists(user.id, recapKey))) {
          const result = await runWeeklyRecap(user, local.dateKey, hasEmail);
          if (result.notification) summary.notificationsCreated += 1;
          if (result.emailSent) summary.emailsSent += 1;
        }
      }

      if (local.hour >= 19 && local.hour <= 23) {
        const reminderKey = `meal-reminder:${local.dateKey}`;
        if (!(await notificationExists(user.id, reminderKey))) {
          const result = await runMealReminder(user, local.dateKey, hasEmail);
          if (result.notification) summary.notificationsCreated += 1;
          if (result.emailSent) summary.emailsSent += 1;
        }
      }

      if (local.weekday === 0 && local.hour >= 9 && local.hour < 14) {
        const weighInKey = `weigh-in:${getIsoWeekKey(local.dateKey)}`;
        if (!(await notificationExists(user.id, weighInKey))) {
          const result = await runWeighInNudge(user, local.dateKey, hasEmail);
          if (result.notification) summary.notificationsCreated += 1;
          if (result.emailSent) summary.emailsSent += 1;
        }
      }
    } catch (error) {
      summary.errors += 1;
      logger.warn("cron/hourly", "Hourly job failed for a user", error);
    }
  }

  if (hasMoreUsers) {
    logAppEvent({
      level: "warn",
      event: "cron.batch_truncated",
      scope: "cron/hourly",
      message: "Hourly cron reached the per-run user batch limit",
      context: { limit: CRON_USER_BATCH_LIMIT, scanned: summary.usersScanned },
    });
  }

  logAppEvent({
    level: summary.errors > 0 ? "warn" : "info",
    event: "cron.run_completed",
    scope: "cron/hourly",
    message: `scanned=${summary.usersScanned} notifications=${summary.notificationsCreated} emails=${summary.emailsSent} errors=${summary.errors}`,
    durationMs: Date.now() - startedAt,
    context: {
      usersScanned: summary.usersScanned,
      notificationsCreated: summary.notificationsCreated,
      emailsSent: summary.emailsSent,
      errors: summary.errors,
    },
  });

  let cleanupTimer: ReturnType<typeof setTimeout> | undefined;
  try {
    const cleaned = await Promise.race([
      cleanupAppLogs(now),
      new Promise<never>((_, reject) => {
        cleanupTimer = setTimeout(
          () => reject(new Error("App log cleanup timed out")),
          5000,
        );
      }),
    ]);
    if (cleaned.expiredDeleted > 0 || cleaned.overflowDeleted > 0) {
      logger.debug(
        "app-logs",
        `cleanup deleted expired=${cleaned.expiredDeleted} overflow=${cleaned.overflowDeleted}`,
      );
    }
  } catch (error) {
    logger.warn("app-logs", "App log cleanup failed", error);
  } finally {
    if (cleanupTimer) clearTimeout(cleanupTimer);
  }

  return summary;
}
