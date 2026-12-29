import { logAppEvent } from "@/lib/appLogs";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@clerk/nextjs/server";
import { Prisma } from "@/generated/prisma";
import {
  exerciseWeekKeys,
  parseExercisePlanPatch,
  toExercisePlanView,
  ValidationError,
  type ExercisePlanItemDraft,
} from "@/lib/exercisePlans";
import { enrichExercisePlanView, validateExerciseLinks } from "@/lib/exercisePlanCatalog";
import { isDateKey, todayDateKey } from "@/lib/mealDate";
import { notifyPlanCompleted } from "@/lib/notificationTriggers";
import { prisma } from "@/lib/prisma";
import { invalidateUserCache } from "@/lib/redis";

export const dynamic = "force-dynamic";

const ITEMS_ORDER_BY: Prisma.ExercisePlanItemOrderByWithRelationInput[] = [
  { dayOfWeek: "asc" },
  { order: "asc" },
];

function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

function isRecordNotFound(error: unknown): boolean {
  return (error as { code?: string })?.code === "P2025";
}

interface ComparablePlanItem {
  dayOfWeek: number;
  order: number;
  name: string;
  exerciseId: string | null;
  category: string;
  muscleGroup: string | null;
  sets: number | null;
  reps: number | null;
  durationMinutes: number | null;
  calories: number | null;
  notes: string | null;
}

function sortComparable(items: ComparablePlanItem[]): ComparablePlanItem[] {
  return [...items].sort(
    (a, b) =>
      a.dayOfWeek - b.dayOfWeek ||
      a.order - b.order ||
      a.name.localeCompare(b.name),
  );
}

function itemsMatch(
  existing: ComparablePlanItem[],
  incoming: ComparablePlanItem[],
): boolean {
  if (existing.length !== incoming.length) return false;
  const left = sortComparable(existing);
  const right = sortComparable(incoming);
  return left.every((item, index) => {
    const next = right[index];
    return (
      item.dayOfWeek === next.dayOfWeek &&
      item.name === next.name &&
      (item.exerciseId ?? null) === (next.exerciseId ?? null) &&
      item.category === next.category &&
      (item.muscleGroup ?? null) === (next.muscleGroup ?? null) &&
      (item.sets ?? null) === (next.sets ?? null) &&
      (item.reps ?? null) === (next.reps ?? null) &&
      (item.durationMinutes ?? null) === (next.durationMinutes ?? null) &&
      (item.calories ?? null) === (next.calories ?? null) &&
      (item.notes ?? null) === (next.notes ?? null)
    );
  });
}

function mapDraftItems(items: ExercisePlanItemDraft[]) {
  return items.map((item, index) => ({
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
  }));
}

function parseDateQuery(request: NextRequest): { dateKey: string } | NextResponse {
  const url = new URL(request.url);
  const dateParam = url.searchParams.get("date");
  if (dateParam !== null && !isDateKey(dateParam)) {
    return jsonError("date must be YYYY-MM-DD", 400);
  }
  return { dateKey: dateParam ?? todayDateKey() };
}

async function resolveUserAndId(params: Promise<{ id: string }>) {
  const { userId } = await auth();
  if (!userId) return { error: jsonError("Unauthorized", 401) } as const;

  const user = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (!user) return { error: jsonError("User not found", 404) } as const;

  const { id } = await params;
  if (!id || typeof id !== "string") {
    return { error: jsonError("Exercise plan id is required", 400) } as const;
  }

  return { user, id } as const;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const resolved = await resolveUserAndId(params);
    if ("error" in resolved) return resolved.error;
    const { user, id } = resolved;

    const parsedDate = parseDateQuery(request);
    if (parsedDate instanceof NextResponse) return parsedDate;
    const { dateKey } = parsedDate;
    const week = exerciseWeekKeys(dateKey);

    const plan = await prisma.exercisePlan.findFirst({
      where: { id, userId: user.id },
      include: {
        items: {
          orderBy: ITEMS_ORDER_BY,
          include: {
            completions: {
              where: {
                date: { gte: week.weekStartKey, lte: week.weekEndKey },
              },
              select: { date: true, completedAt: true },
            },
          },
        },
      },
    });
    if (!plan) return jsonError("Exercise plan not found", 404);

    return NextResponse.json(
      enrichExercisePlanView(toExercisePlanView(plan, { dateKey })),
    );
  } catch (error) {
    logAppEvent({
      level: "error",
      event: "exercise_plan.load_failed",
      scope: "api/exercise-plans/[id]",
      message: "GET failed",
      error,
      route: "/api/exercise-plans/[id]",
      method: "GET",
      statusCode: 500,
    });
    return jsonError("Failed to load exercise plan", 500);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const resolved = await resolveUserAndId(params);
    if ("error" in resolved) return resolved.error;
    const { user, id } = resolved;

    const parsedDate = parseDateQuery(request);
    if (parsedDate instanceof NextResponse) return parsedDate;
    const { dateKey } = parsedDate;
    const week = exerciseWeekKeys(dateKey);

    const body: unknown = await request.json().catch(() => {
      throw new ValidationError("Invalid JSON body");
    });
    const patch = parseExercisePlanPatch(body);
    if (patch.items) validateExerciseLinks(patch.items);

    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.exercisePlan.findFirst({
        where: { id, userId: user.id },
        include: { items: { orderBy: ITEMS_ORDER_BY } },
      });
      if (!existing) return null;

      if (patch.isActive === true) {
        await tx.exercisePlan.updateMany({
          where: {
            userId: user.id,
            isActive: true,
            id: { not: existing.id },
          },
          data: { isActive: false },
        });
      }

      const data: Prisma.ExercisePlanUpdateInput = {};
      if (patch.name !== undefined) data.name = patch.name;
      if (patch.focus !== undefined) data.focus = patch.focus;
      if (patch.difficulty !== undefined) data.difficulty = patch.difficulty;
      if (patch.durationMinutes !== undefined) {
        data.durationMinutes = patch.durationMinutes;
      }
      if (patch.frequencyPerWeek !== undefined) {
        data.frequencyPerWeek = patch.frequencyPerWeek;
      }
      if (patch.description !== undefined) data.description = patch.description;
      if (patch.isActive !== undefined) data.isActive = patch.isActive;

      if (patch.completed !== undefined) {
        data.completed = patch.completed;
        data.completedAt = patch.completed ? new Date() : null;
      }

      if (patch.items !== undefined) {
        const incomingItems = mapDraftItems(patch.items);
        // Metadata-only edits from the form resend the same items; keep the
        // existing rows so per-date completion history survives.
        if (!itemsMatch(existing.items, incomingItems)) {
          data.items = {
            deleteMany: {},
            create: mapDraftItems(patch.items),
          };
          if (patch.completed === undefined) {
            data.completed = false;
            data.completedAt = null;
          }
        }
      }

      return tx.exercisePlan.update({
        where: { id: existing.id, userId: user.id },
        data,
        include: {
          items: {
            orderBy: ITEMS_ORDER_BY,
            include: {
              completions: {
                where: {
                  date: { gte: week.weekStartKey, lte: week.weekEndKey },
                },
                select: { date: true, completedAt: true },
              },
            },
          },
        },
      });
    });

    if (!updated) return jsonError("Exercise plan not found", 404);

    await invalidateUserCache(user.id);
    if (patch.completed === true) {
      await notifyPlanCompleted(user.id, updated.id, updated.name);
    }
    // Routine active/completed toggles are not logged; only plan content edits.
    const editedFields = [
      "name",
      "focus",
      "difficulty",
      "durationMinutes",
      "frequencyPerWeek",
      "description",
      "items",
    ].filter((field) => field in patch);
    if (editedFields.length > 0) {
      logAppEvent({
        level: "info",
        event: "exercise_plan.updated",
        scope: "api/exercise-plans/[id]",
        message: "Exercise plan updated",
        userId: user.id,
        route: "/api/exercise-plans/[id]",
        method: "PATCH",
        statusCode: 200,
        context: {
          planId: updated.id,
          fields: editedFields.join(","),
          isActive: updated.isActive,
        },
      });
    }
    return NextResponse.json(
      enrichExercisePlanView(toExercisePlanView(updated, { dateKey })),
    );
  } catch (error) {
    if (error instanceof ValidationError) {
      return jsonError(error.message, 400);
    }
    if (error instanceof SyntaxError) {
      return jsonError("Invalid JSON body", 400);
    }
    if (isRecordNotFound(error)) {
      return jsonError("Exercise plan not found", 404);
    }
    logAppEvent({
      level: "error",
      event: "exercise_plan.update_failed",
      scope: "api/exercise-plans/[id]",
      message: "PATCH failed",
      error,
      route: "/api/exercise-plans/[id]",
      method: "PATCH",
      statusCode: 500,
    });
    return jsonError("Failed to update exercise plan", 500);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const resolved = await resolveUserAndId(params);
    if ("error" in resolved) return resolved.error;
    const { user, id } = resolved;

    const deleted = await prisma.$transaction(async (tx) => {
      const existing = await tx.exercisePlan.findFirst({
        where: { id, userId: user.id },
      });
      if (!existing) return false;

      const result = await tx.exercisePlan.deleteMany({
        where: { id, userId: user.id },
      });
      if (result.count === 0) return false;

      if (existing.isActive) {
        const next = await tx.exercisePlan.findFirst({
          where: { userId: user.id },
          orderBy: { createdAt: "asc" },
        });
        if (next) {
          await tx.exercisePlan.update({
            where: { id: next.id, userId: user.id },
            data: { isActive: true },
          });
        }
      }

      return true;
    });

    if (!deleted) return jsonError("Exercise plan not found", 404);

    await invalidateUserCache(user.id);
    logAppEvent({
      level: "info",
      event: "exercise_plan.deleted",
      scope: "api/exercise-plans/[id]",
      message: "Exercise plan deleted",
      userId: user.id,
      route: "/api/exercise-plans/[id]",
      method: "DELETE",
      statusCode: 200,
      context: { planId: id },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (isRecordNotFound(error)) {
      return jsonError("Exercise plan not found", 404);
    }
    logAppEvent({
      level: "error",
      event: "exercise_plan.delete_failed",
      scope: "api/exercise-plans/[id]",
      message: "DELETE failed",
      error,
      route: "/api/exercise-plans/[id]",
      method: "DELETE",
      statusCode: 500,
    });
    return jsonError("Failed to delete exercise plan", 500);
  }
}
