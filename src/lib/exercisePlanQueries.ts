import { Prisma } from "../generated/prisma";
import { prisma } from "./prisma";
import { enrichExercisePlanView } from "./exercisePlanCatalog";
import {
  exerciseWeekKeys,
  toExercisePlanView,
  type ExercisePlanView,
} from "./exercisePlans";

export const EXERCISE_ITEMS_ORDER_BY: Prisma.ExercisePlanItemOrderByWithRelationInput[] =
  [{ dayOfWeek: "asc" }, { order: "asc" }];

export const EXERCISE_PLANS_ORDER_BY: Prisma.ExercisePlanOrderByWithRelationInput[] =
  [{ isActive: "desc" }, { createdAt: "asc" }];

type ExercisePlanReader = Pick<Prisma.TransactionClient, "exercisePlan">;

function weekCompletionsInclude(dateKey: string) {
  const week = exerciseWeekKeys(dateKey);
  return {
    where: {
      date: { gte: week.weekStartKey, lte: week.weekEndKey },
    },
    select: { date: true, completedAt: true },
  } as const;
}

/** Load all exercise plans for a user as enriched client views for one date's week. */
export async function loadExercisePlanViews(
  client: ExercisePlanReader,
  userId: string,
  dateKey: string,
): Promise<ExercisePlanView[]> {
  const plans = await client.exercisePlan.findMany({
    where: { userId },
    include: {
      items: {
        orderBy: EXERCISE_ITEMS_ORDER_BY,
        include: { completions: weekCompletionsInclude(dateKey) },
      },
    },
    orderBy: EXERCISE_PLANS_ORDER_BY,
  });
  return plans.map((plan) =>
    enrichExercisePlanView(toExercisePlanView(plan, { dateKey })),
  );
}

function isSerializationFailure(error: unknown): boolean {
  return (error as { code?: string })?.code === "P2034";
}

/** Retry serializable transactions that conflict with a concurrent schedule edit. */
export async function runSerializableExerciseTransaction<T>(
  fn: (tx: Prisma.TransactionClient) => Promise<T>,
): Promise<T> {
  let lastError: unknown;
  const maxAttempts = 4;
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    try {
      return await prisma.$transaction(fn, {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      });
    } catch (error) {
      if (!isSerializationFailure(error) || attempt === maxAttempts - 1) {
        throw error;
      }
      lastError = error;
      await new Promise((resolve) =>
        setTimeout(resolve, 25 * (attempt + 1) + Math.random() * 25),
      );
    }
  }
  throw lastError;
}
