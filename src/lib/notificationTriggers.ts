import { logAppEvent } from "./appLogs";
import { addDays, todayDateKey } from "./mealDate";
import { createNotification } from "./notifications";
import { prisma } from "./prisma";
import { computeMealStreak } from "./streak";

/**
 * Notification triggers are best-effort: a failure must never break the user's
 * mutation (logging a meal, saving a plan, weigh-in). All triggers catch + log.
 */

export async function notifyWelcome(userId: string): Promise<void> {
  try {
    await createNotification({
      userId,
      type: "welcome",
      title: "Welcome to Thrive",
      body: "Log a meal in one sentence, or plan ahead on the week board.",
      href: "/dashboard",
      dedupeKey: "welcome",
    });
  } catch (error) {
    logAppEvent({
      level: "warn",
      event: "notification.trigger_failed",
      scope: "notifications",
      message: "Welcome notification failed",
      error,
      userId,
      context: { trigger: "welcome" },
    });
  }
}

export async function notifyStreakMilestone(userId: string): Promise<void> {
  try {
    const todayKey = todayDateKey();
    const rows = await prisma.mealEntry.findMany({
      where: {
        userId,
        completed: true,
        date: { gte: addDays(todayKey, -60), lte: todayKey },
      },
      select: { date: true },
    });
    const streak = computeMealStreak(
      new Set(rows.map((row) => row.date)),
      todayKey,
    );
    if (streak < 7) return;
    await createNotification({
      userId,
      type: "streak",
      title: "7-day streak",
      body: `You've logged meals ${streak} days in a row. Keep it going.`,
      href: "/dashboard/progress-tracker",
      dedupeKey: "streak:7",
    });
  } catch (error) {
    logAppEvent({
      level: "warn",
      event: "notification.trigger_failed",
      scope: "notifications",
      message: "Streak trigger failed",
      error,
      userId,
      context: { trigger: "streak" },
    });
  }
}

export async function notifyWeighInMilestones(userId: string): Promise<void> {
  try {
    const rows = await prisma.progress.findMany({
      where: { userId, weight: { not: null } },
      orderBy: { date: "asc" },
      select: { weight: true },
    });
    const weights = rows
      .map((row) => row.weight)
      .filter((weight): weight is number => typeof weight === "number");

    if (weights.length >= 5) {
      await createNotification({
        userId,
        type: "milestone",
        title: "5 weigh-ins logged",
        body: "Your weight trend is getting clearer with every check-in.",
        href: "/dashboard/progress-tracker",
        dedupeKey: "weigh-ins:5",
      });
    }

    if (weights.length >= 2) {
      const change = Math.abs(weights[weights.length - 1] - weights[0]);
      if (change >= 2) {
        await createNotification({
          userId,
          type: "milestone",
          title: "2 kg milestone",
          body: `Your weight has moved ${change.toFixed(1)} kg since your first weigh-in.`,
          href: "/dashboard/progress-tracker",
          dedupeKey: "weight-change:2",
        });
      }
    }
  } catch (error) {
    logAppEvent({
      level: "warn",
      event: "notification.trigger_failed",
      scope: "notifications",
      message: "Weigh-in trigger failed",
      error,
      userId,
      context: { trigger: "weigh_in" },
    });
  }
}

export async function notifyWeeklyRecapReady(
  userId: string,
  periodKey: string,
  summary?: string,
): Promise<void> {
  try {
    await createNotification({
      userId,
      type: "recap",
      title: "Weekly recap ready",
      body:
        summary ??
        "Your week in meals, workouts and weigh-ins is ready to review.",
      href: "/dashboard/progress-tracker",
      dedupeKey: `recap:${periodKey}`,
    });
  } catch (error) {
    logAppEvent({
      level: "warn",
      event: "notification.trigger_failed",
      scope: "notifications",
      message: "Weekly recap trigger failed",
      error,
      userId,
      context: { trigger: "weekly_recap" },
    });
  }
}

export async function notifyPlanCompleted(
  userId: string,
  planId: string,
  planName: string,
): Promise<void> {
  try {
    await createNotification({
      userId,
      type: "plan",
      title: "Plan completed",
      body: `You completed “${planName}”. Nice work.`,
      href: "/dashboard/exercise-plans",
      dedupeKey: `plan-completed:${planId}`,
    });
  } catch (error) {
    logAppEvent({
      level: "warn",
      event: "notification.trigger_failed",
      scope: "notifications",
      message: "Plan completed trigger failed",
      error,
      userId,
      context: { trigger: "plan_completed" },
    });
  }
}
