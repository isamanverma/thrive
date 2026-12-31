import type { MealEntryView } from "../mealEntry";
import { normalizeText } from "./fuzzy";

/** Filter past meals by title tokens, newest first, limited to `limit`. */
export function filterPastMeals(
  entries: MealEntryView[],
  query: string,
  limit = 8,
): MealEntryView[] {
  const sorted = [...entries].sort(
    (a, b) =>
      b.date.localeCompare(a.date) || b.timestamp.localeCompare(a.timestamp),
  );
  const tokens = normalizeText(query).split(" ").filter(Boolean);
  if (tokens.length === 0) return sorted.slice(0, limit);
  return sorted
    .filter((entry) => {
      const haystack = normalizeText(entry.title);
      return tokens.every((token) => haystack.includes(token));
    })
    .slice(0, limit);
}
