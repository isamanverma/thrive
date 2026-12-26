import type {
  MealEntryView,
  MealType,
  WeeklyMeals,
} from "./types";

const MEAL_TYPES: MealType[] = ["breakfast", "lunch", "snack", "dinner"];

export interface LocatedMealEntry {
  entry: MealEntryView;
  dayIndex: number;
  slot: MealType;
  index: number;
}

export interface SlotMoveUpdate {
  id: string;
  timestamp: string;
}

export interface SlotMovePlan {
  weeklyMeals: WeeklyMeals;
  updates: SlotMoveUpdate[];
}

/** Find an entry and its day/slot location inside the grouped weekly meals. */
export function locateEntry(
  weeklyMeals: WeeklyMeals,
  entryId: string,
): LocatedMealEntry | null {
  for (const key of Object.keys(weeklyMeals)) {
    const dayIndex = Number(key);
    if (!Number.isInteger(dayIndex)) continue;
    const day = weeklyMeals[dayIndex];
    if (!day) continue;

    for (const slot of MEAL_TYPES) {
      const entries = day[slot];
      if (!entries) continue;
      const index = entries.findIndex((entry) => entry.id === entryId);
      if (index >= 0) {
        return { entry: entries[index], dayIndex, slot, index };
      }
    }
  }
  return null;
}

/**
 * Append an entry and keep the slot ordered by timestamp. The id tie-breaker
 * keeps ordering deterministic when two entries are created in the same tick.
 */
export function insertEntrySorted(
  entries: MealEntryView[],
  entry: MealEntryView,
): MealEntryView[] {
  return [...entries, entry].sort((a, b) => {
    const byTimestamp = a.timestamp.localeCompare(b.timestamp);
    return byTimestamp !== 0 ? byTimestamp : a.id.localeCompare(b.id);
  });
}

/**
 * Timestamp that places an entry after everything already in the target slot,
 * even if the target contains future-dated timestamps.
 */
export function nextEntryTimestamp(
  targetEntries: MealEntryView[],
  now = Date.now(),
): string {
  let latest = 0;
  for (const entry of targetEntries) {
    const parsed = Date.parse(entry.timestamp);
    if (Number.isFinite(parsed) && parsed > latest) latest = parsed;
  }
  return new Date(Math.max(now, latest + 1)).toISOString();
}

/**
 * Duplicate a whole day/slot card. Every entry in the slot gets a copy appended
 * to the same slot, so the card stays one unit while its totals double.
 */
export function planSlotDuplicate(
  weeklyMeals: WeeklyMeals,
  dayIndex: number,
  slot: MealType,
  now = Date.now(),
  tempIdPrefix = `temp-duplicate-${dayIndex}-${slot}-${now}`,
): WeeklyMeals {
  const day = weeklyMeals[dayIndex];
  const sourceEntries = day?.[slot] ?? [];
  if (sourceEntries.length === 0) return weeklyMeals;

  const next: WeeklyMeals = { ...weeklyMeals };
  const nextDay = { ...(day ?? {}) };
  let workingEntries = [...sourceEntries];

  sourceEntries.forEach((source, index) => {
    const timestamp = nextEntryTimestamp(workingEntries, now);
    const copy: MealEntryView = {
      ...source,
      id: `${tempIdPrefix}-${index}`,
      timestamp,
      sourceEntryId: source.id,
    };
    workingEntries = insertEntrySorted(workingEntries, copy);
  });

  nextDay[slot] = workingEntries;
  next[dayIndex] = nextDay;
  return next;
}

/**
 * Move a whole day/slot card to another day/slot. The source card becomes
 * empty and all of its entries are appended to the target card.
 */
export function planSlotMove(
  weeklyMeals: WeeklyMeals,
  sourceDayIndex: number,
  sourceSlot: MealType,
  targetDayIndex: number,
  targetSlot: MealType,
  targetDateKey: string,
  now = Date.now(),
): SlotMovePlan | null {
  const sourceEntries =
    weeklyMeals[sourceDayIndex]?.[sourceSlot] ?? [];
  if (sourceEntries.length === 0) return null;
  if (sourceDayIndex === targetDayIndex && sourceSlot === targetSlot) {
    return null;
  }

  const next: WeeklyMeals = { ...weeklyMeals };

  const sourceDay = { ...(next[sourceDayIndex] ?? {}) };
  sourceDay[sourceSlot] = [];
  next[sourceDayIndex] = sourceDay;

  const targetDay = { ...(next[targetDayIndex] ?? {}) };
  let targetEntries = [...(targetDay[targetSlot] ?? [])];
  const updates: SlotMoveUpdate[] = [];

  for (const source of sourceEntries) {
    const timestamp = nextEntryTimestamp(targetEntries, now);
    const moved: MealEntryView = {
      ...source,
      date: targetDateKey,
      slot: targetSlot,
      timestamp,
    };
    updates.push({ id: source.id, timestamp });
    targetEntries = insertEntrySorted(targetEntries, moved);
  }

  targetDay[targetSlot] = targetEntries;
  next[targetDayIndex] = targetDay;

  return { weeklyMeals: next, updates };
}
