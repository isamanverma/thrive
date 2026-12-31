import { logAppEvent } from "@/lib/appLogs";
import { normalizeAccessibilityPreferences } from "@/lib/accessibilityPreferences";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { computeTargets, resolveEffectiveWeight } from "@/lib/nutritionTargets";
import { toNotificationView } from "@/lib/notifications";
import { normalizeMealSlots } from "@/lib/profileOptions";

export async function GET() {
  const { userId: clerkId } = await auth();
  if (!clerkId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const user = await prisma.user.findUnique({ where: { clerkId } });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const [
      preferences,
      progress,
      mealEntries,
      exercisePlans,
      exerciseActivities,
      notifications,
      emailLogs,
    ] = await Promise.all([
      prisma.userPreference.findUnique({ where: { userId: user.id } }),
      prisma.progress.findMany({
        where: { userId: user.id },
        orderBy: { date: "desc" },
      }),
      prisma.mealEntry.findMany({
        where: { userId: user.id },
        orderBy: { timestamp: "desc" },
      }),
      prisma.exercisePlan.findMany({
        where: { userId: user.id },
        include: {
          items: {
            orderBy: [{ dayOfWeek: "asc" }, { order: "asc" }],
            include: {
              completions: { orderBy: { date: "asc" } },
            },
          },
        },
        orderBy: { createdAt: "asc" },
      }),
      prisma.exerciseActivity.findMany({
        where: { userId: user.id },
        orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      }),
      prisma.notification.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
      }),
      prisma.emailLog.findMany({
        where: { userId: user.id },
        orderBy: { sentAt: "desc" },
      }),
    ]);

    const latestWeightLog =
      progress.find(
        (row): row is typeof row & { weight: number } =>
          typeof row.weight === "number" && Number.isFinite(row.weight),
      )?.weight ?? null;
    const effectiveWeight = resolveEffectiveWeight(user.weight, latestWeightLog);
    const dateKey = new Date().toISOString().slice(0, 10);
    const payload = {
      exportedAt: new Date().toISOString(),
      profile: {
        email: user.email,
        name: user.name,
        age: user.age,
        weight: user.weight,
        height: user.height,
        sex: user.sex,
        activityLevel: user.activityLevel,
        goals: user.goals,
        diet_preference: user.diet_preference,
        targetCalories: user.targetCalories ?? null,
        targetProtein: user.targetProtein ?? null,
        targetCarbs: user.targetCarbs ?? null,
        targetFat: user.targetFat ?? null,
        createdAt: user.createdAt,
      },
      dailyTargets: computeTargets({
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
      }),
      preferences: preferences
        ? {
            weekStartDay: preferences.weekStartDay,
            dayCount: preferences.dayCount,
            theme: preferences.theme,
            timezone: preferences.timezone,
            emailRecap: preferences.emailRecap,
            emailReminders: preferences.emailReminders,
            mealSlots: normalizeMealSlots(preferences.mealSlots),
            ...normalizeAccessibilityPreferences(preferences),
          }
        : null,
      progress: progress.map((row) => ({
        date: row.date,
        weight: row.weight,
        caloriesConsumed: row.caloriesConsumed,
        notes: row.notes,
      })),
      exercisePlans: exercisePlans.map((plan) => ({
        name: plan.name,
        focus: plan.focus,
        difficulty: plan.difficulty,
        durationMinutes: plan.durationMinutes,
        frequencyPerWeek: plan.frequencyPerWeek,
        description: plan.description,
        isActive: plan.isActive,
        completed: plan.completed,
        completedAt: plan.completedAt,
        items: plan.items.map((item) => ({
          dayOfWeek: item.dayOfWeek,
          order: item.order,
          name: item.name,
          category: item.category,
          muscleGroup: item.muscleGroup,
          sets: item.sets,
          reps: item.reps,
          durationMinutes: item.durationMinutes,
          calories: item.calories,
          notes: item.notes,
          completions: (item.completions ?? []).map((completion) => ({
            date: completion.date,
            completedAt: completion.completedAt,
          })),
        })),
      })),
      exerciseActivities: exerciseActivities.map((activity) => ({
        date: activity.date,
        title: activity.title,
        durationMinutes: activity.durationMinutes,
        intensity: activity.intensity,
        replacesPlan: activity.replacesPlan,
        visualDataUrl: activity.visualDataUrl,
        createdAt: activity.createdAt,
        updatedAt: activity.updatedAt,
      })),
      mealEntries: mealEntries.map((entry) => ({
        date: entry.date,
        timestamp: entry.timestamp,
        slot: entry.slot,
        title: entry.title,
        ingredients: entry.ingredients,
        macros: entry.macros,
        assumptions: entry.assumptions,
        visualUrl: entry.visualUrl,
        visualMode: entry.visualMode,
        chatNote: entry.chatNote,
        transcript: entry.transcript,
        completed: entry.completed,
        sourceEntryId: entry.sourceEntryId,
        reviewedAt: entry.reviewedAt,
      })),
      notifications: notifications.map(toNotificationView),
      emailLogs: emailLogs.map((log) => ({
        id: log.id,
        type: log.type,
        dedupeKey: log.dedupeKey,
        providerId: log.providerId,
        sentAt: log.sentAt,
      })),
    };

    logAppEvent({
      level: "info",
      event: "data.exported",
      scope: "api/user/export",
      message: "User data exported",
      userId: user.id,
      route: "/api/user/export",
      method: "GET",
      statusCode: 200,
      context: {
        meals: mealEntries.length,
        weights: progress.length,
        plans: exercisePlans.length,
        activities: exerciseActivities.length,
        notifications: notifications.length,
        emailLogs: emailLogs.length,
      },
    });

    return NextResponse.json(payload, {
      headers: {
        "Content-Disposition": `attachment; filename="thrive-data-${dateKey}.json"`,
      },
    });
  } catch (error) {
    logAppEvent({
      level: "error",
      event: "data.export_failed",
      scope: "api/user/export",
      message: "Export failed",
      error,
      route: "/api/user/export",
      method: "GET",
      statusCode: 500,
    });
    return NextResponse.json(
      { error: "Failed to export data" },
      { status: 500 },
    );
  }
}
