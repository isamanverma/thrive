import { logAppEvent } from "@/lib/appLogs";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@clerk/nextjs/server";
import { Prisma } from "@/generated/prisma";
import {
  exerciseWeekKeys,
  toExercisePlanView,
} from "@/lib/exercisePlans";
import { STARTER_PLAN_TEMPLATES } from "@/lib/exercisePlanTemplates";
import { enrichExercisePlanView } from "@/lib/exercisePlanCatalog";
import { todayDateKey } from "@/lib/mealDate";
import { prisma } from "@/lib/prisma";
import { invalidateUserCache } from "@/lib/redis";

export const dynamic = "force-dynamic";

const ITEMS_ORDER_BY: Prisma.ExercisePlanItemOrderByWithRelationInput[] = [
  { dayOfWeek: "asc" },
  { order: "asc" },
];

const PLANS_ORDER_BY: Prisma.ExercisePlanOrderByWithRelationInput[] = [
  { isActive: "desc" },
  { createdAt: "asc" },
];

function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(_request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return jsonError("Unauthorized", 401);

    const user = await prisma.user.findUnique({ where: { clerkId: userId } });
    if (!user) return jsonError("User not found", 404);

    const dateKey = todayDateKey();
    const week = exerciseWeekKeys(dateKey);
    const itemsInclude = {
      orderBy: ITEMS_ORDER_BY,
      include: {
        completions: {
          where: { date: { gte: week.weekStartKey, lte: week.weekEndKey } },
          select: { date: true, completedAt: true },
        },
      },
    } as const;

    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.exercisePlan.findMany({
        where: { userId: user.id },
        include: { items: itemsInclude },
        orderBy: PLANS_ORDER_BY,
      });

      const existingNames = new Set(existing.map((plan) => plan.name));
      const missing = STARTER_PLAN_TEMPLATES.filter(
        (template) => !existingNames.has(template.name),
      );

      if (missing.length === 0) {
        return { plans: existing, created: 0 };
      }

      const hasActive = existing.some((plan) => plan.isActive);

      for (let i = 0; i < missing.length; i += 1) {
        const template = missing[i];
        await tx.exercisePlan.create({
          data: {
            userId: user.id,
            name: template.name,
            focus: template.focus,
            difficulty: template.difficulty,
            durationMinutes: template.durationMinutes,
            frequencyPerWeek: template.frequencyPerWeek,
            description: template.description ?? null,
            isActive: !hasActive && i === 0,
            items: {
              create: template.items.map((item, index) => ({
                dayOfWeek: item.dayOfWeek,
                order: item.order ?? index,
                name: item.name,
                exerciseId: item.exerciseId ?? null,
                category: item.category ?? "strength",
                muscleGroup: item.muscleGroup ?? null,
                sets: item.sets ?? null,
                reps: item.reps ?? null,
                durationMinutes: item.durationMinutes ?? null,
                calories: item.calories ?? null,
                notes: item.notes ?? null,
              })),
            },
          },
        });
      }

      const plans = await tx.exercisePlan.findMany({
        where: { userId: user.id },
        include: { items: itemsInclude },
        orderBy: PLANS_ORDER_BY,
      });

      return { plans, created: missing.length };
    });

    if (result.created > 0) {
      await invalidateUserCache(user.id);
      logAppEvent({
        level: "info",
        event: "exercise_plan.seeded",
        scope: "api/exercise-plans/seed",
        message: "Starter exercise plans seeded",
        userId: user.id,
        route: "/api/exercise-plans/seed",
        method: "POST",
        statusCode: 200,
        context: { created: result.created },
      });
    }

    return NextResponse.json({
      plans: result.plans.map((plan) =>
        enrichExercisePlanView(toExercisePlanView(plan, { dateKey })),
      ),
      created: result.created,
    });
  } catch (error) {
    logAppEvent({
      level: "error",
      event: "exercise_plans.seed_failed",
      scope: "api/exercise-plans/seed",
      message: "POST failed",
      error,
      route: "/api/exercise-plans/seed",
      method: "POST",
      statusCode: 500,
    });
    return jsonError("Failed to seed exercise plans", 500);
  }
}
