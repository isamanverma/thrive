import { logger } from "@/lib/logger";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@clerk/nextjs/server";
import { Prisma } from "@/generated/prisma";
import { toExercisePlanView } from "@/lib/exercisePlans";
import { STARTER_PLAN_TEMPLATES } from "@/lib/exercisePlanTemplates";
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

    const existing = await prisma.exercisePlan.findMany({
      where: { userId: user.id },
      include: { items: { orderBy: ITEMS_ORDER_BY } },
      orderBy: PLANS_ORDER_BY,
    });

    const existingNames = new Set(existing.map((plan) => plan.name));
    const missing = STARTER_PLAN_TEMPLATES.filter(
      (template) => !existingNames.has(template.name),
    );

    if (missing.length === 0) {
      return NextResponse.json({
        plans: existing.map(toExercisePlanView),
        created: 0,
      });
    }

    const hasActive = existing.some((plan) => plan.isActive);

    for (let i = 0; i < missing.length; i += 1) {
      const template = missing[i];
      await prisma.exercisePlan.create({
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

    await invalidateUserCache(user.id);

    const plans = await prisma.exercisePlan.findMany({
      where: { userId: user.id },
      include: { items: { orderBy: ITEMS_ORDER_BY } },
      orderBy: PLANS_ORDER_BY,
    });

    return NextResponse.json({
      plans: plans.map(toExercisePlanView),
      created: missing.length,
    });
  } catch (error) {
    logger.error("api/exercise-plans/seed", "POST failed", error);
    return jsonError("Failed to seed exercise plans", 500);
  }
}
