import { logger } from "@/lib/logger";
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
        createdAt: user.createdAt,
      },
      dailyTargets: computeTargets({
        age: user.age,
        weight: effectiveWeight,
        height: user.height,
        sex: user.sex,
        activityLevel: user.activityLevel,
        goals: user.goals,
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

    return NextResponse.json(payload, {
      headers: {
        "Content-Disposition": `attachment; filename="thrive-data-${dateKey}.json"`,
      },
    });
  } catch (error) {
    logger.error("api/user/export", "Export failed", error);
    return NextResponse.json(
      { error: "Failed to export data" },
      { status: 500 },
    );
  }
}
