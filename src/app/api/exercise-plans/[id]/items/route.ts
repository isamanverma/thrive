import { logAppEvent } from "@/lib/appLogs";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@clerk/nextjs/server";
import {
  EXERCISE_PLANS_ORDER_BY,
  loadExercisePlanViews,
  runSerializableExerciseTransaction,
} from "@/lib/exercisePlanQueries";
import { validateExerciseLinks } from "@/lib/exercisePlanCatalog";
import {
  parseExercisePlanItemInsert,
  ValidationError,
} from "@/lib/exercisePlans";
import { isDateKey, todayDateKey } from "@/lib/mealDate";
import { prisma } from "@/lib/prisma";
import { invalidateUserCache } from "@/lib/redis";

export const dynamic = "force-dynamic";

const MAX_PLAN_ITEMS = 50;

function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

interface DayEntry {
  id: string;
  order: number;
  planIndex: number;
  itemIndex: number;
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { userId } = await auth();
    if (!userId) return jsonError("Unauthorized", 401);

    const user = await prisma.user.findUnique({ where: { clerkId: userId } });
    if (!user) return jsonError("User not found", 404);

    const { id } = await params;
    if (!id || typeof id !== "string") {
      return jsonError("Exercise plan id is required", 400);
    }

    const url = new URL(request.url);
    const dateParam = url.searchParams.get("date");
    if (dateParam !== null && !isDateKey(dateParam)) {
      return jsonError("date must be YYYY-MM-DD", 400);
    }
    const dateKey = dateParam ?? todayDateKey();

    const body: unknown = await request.json().catch(() => {
      throw new ValidationError("Invalid JSON body");
    });
    const { item, order } = parseExercisePlanItemInsert(body);
    validateExerciseLinks([{ exerciseId: item.exerciseId }]);

    const result = await runSerializableExerciseTransaction(async (tx) => {
      const plan = await tx.exercisePlan.findFirst({
        where: { id, userId: user.id },
        select: { id: true },
      });
      if (!plan) return { kind: "plan-missing" } as const;

      const itemCount = await tx.exercisePlanItem.count({
        where: { planId: plan.id },
      });
      if (itemCount >= MAX_PLAN_ITEMS) return { kind: "plan-full" } as const;

      const plans = await tx.exercisePlan.findMany({
        where: { userId: user.id },
        include: {
          items: {
            where: { dayOfWeek: item.dayOfWeek },
            orderBy: [{ order: "asc" }, { createdAt: "asc" }],
          },
        },
        orderBy: EXERCISE_PLANS_ORDER_BY,
      });
      const targetPlanIndex = plans.findIndex((entry) => entry.id === plan.id);
      const entries: DayEntry[] = [];
      plans.forEach((entry, planIndex) => {
        entry.items.forEach((dayItem, itemIndex) => {
          entries.push({
            id: dayItem.id,
            order: dayItem.order,
            planIndex,
            itemIndex,
          });
        });
      });
      entries.sort(
        (a, b) =>
          a.order - b.order ||
          a.planIndex - b.planIndex ||
          a.itemIndex - b.itemIndex,
      );

      const insertIndex =
        order === undefined
          ? entries.length
          : Math.max(0, Math.min(order, entries.length));

      const created = await tx.exercisePlanItem.create({
        data: {
          planId: plan.id,
          dayOfWeek: item.dayOfWeek,
          order: insertIndex,
          name: item.name,
          exerciseId: item.exerciseId ?? null,
          category: item.category ?? "strength",
          muscleGroup: item.muscleGroup ?? null,
          sets: item.sets ?? null,
          reps: item.reps ?? null,
          durationMinutes: item.durationMinutes ?? null,
          calories: item.calories ?? null,
          notes: item.notes ?? null,
        },
        select: { id: true },
      });

      entries.splice(insertIndex, 0, {
        id: created.id,
        order: insertIndex,
        planIndex: targetPlanIndex,
        itemIndex: -1,
      });

      for (let index = 0; index < entries.length; index += 1) {
        const entry = entries[index];
        if (entry.order === index) continue;
        await tx.exercisePlanItem.update({
          where: { id: entry.id },
          data: { order: index },
        });
      }

      return { kind: "ok", itemId: created.id } as const;
    });

    if (result.kind === "plan-missing") {
      return jsonError("Exercise plan not found", 404);
    }
    if (result.kind === "plan-full") {
      return jsonError("A plan can contain at most 50 exercises.", 400);
    }

    await invalidateUserCache(user.id);
    const plans = await loadExercisePlanViews(prisma, user.id, dateKey);
    logAppEvent({
      level: "info",
      event: "exercise_item.created",
      scope: "api/exercise-plans/[id]/items",
      message: "Exercise item created",
      userId: user.id,
      route: "/api/exercise-plans/[id]/items",
      method: "POST",
      statusCode: 201,
      context: { planId: id, itemId: result.itemId },
    });

    return NextResponse.json(
      { plans, itemId: result.itemId },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof ValidationError) {
      return jsonError(error.message, 400);
    }
    if (error instanceof SyntaxError) {
      return jsonError("Invalid JSON body", 400);
    }
    logAppEvent({
      level: "error",
      event: "exercise_item.create_failed",
      scope: "api/exercise-plans/[id]/items",
      message: "POST failed",
      error,
      route: "/api/exercise-plans/[id]/items",
      method: "POST",
      statusCode: 500,
    });
    return jsonError("Failed to add exercise item", 500);
  }
}
