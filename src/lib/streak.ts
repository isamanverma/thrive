import { addDays } from "./mealDate";

/**
 * Count consecutive days with at least one completed meal ending today or
 * yesterday (today does not break an active streak before the day is logged).
 */
export function computeMealStreak(
  completedDates: ReadonlySet<string>,
  endKey: string,
): number {
  let cursor = endKey;
  if (!completedDates.has(cursor)) {
    cursor = addDays(cursor, -1);
  }
  let streak = 0;
  while (completedDates.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}
