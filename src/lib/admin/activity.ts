import { prisma } from "@/lib/prisma";

interface CountRow {
  count: number | bigint;
}

/** Distinct users with a meal, weigh-in or workout completion since `since`. */
export async function countActiveUsersSince(since: Date): Promise<number> {
  const rows = await prisma.$queryRaw<CountRow[]>`
    SELECT COUNT(*)::int AS count
    FROM (
      SELECT "userId" FROM "MealEntry" WHERE "createdAt" >= ${since}
      UNION
      SELECT "userId" FROM "Progress" WHERE "createdAt" >= ${since}
      UNION
      SELECT "userId" FROM "exercise_completions" WHERE "completedAt" >= ${since}
    ) AS active_users
  `;
  const count = Array.isArray(rows) ? Number(rows[0]?.count ?? 0) : 0;
  return Number.isFinite(count) ? count : 0;
}
