import {
  combineLocalDateTime,
  isLocalSlotAnchor,
  localTimeOf,
  toLocalSlotTimestamp,
} from "@/lib/mealDate";
import type {
  Assumption,
  Ingredient,
  MacroSnapshot,
} from "@/lib/mealEntry";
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

export interface SlotEatUpdate {
  id: string;
  date: string;
  slot: MealType;
  timestamp: string;
  completed: true;
}

export interface SlotEatPlan {
  weeklyMeals: WeeklyMeals;
  updates: SlotEatUpdate[];
}

export interface PlannedCopyDraft {
  date: string;
  timestamp: string;
  slot: MealType;
  title: string;
  ingredients: Ingredient[];
  macros: MacroSnapshot;
  assumptions: Assumption[];
  visualMode: "none";
  chatNote?: string;
  sourceEntryId: string;
  completed: false;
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

/** Return a copy of the board with the given entry ids removed everywhere. */
export function removeEntryIds(
  weeklyMeals: WeeklyMeals,
  ids: Iterable<string>,
): WeeklyMeals {
  const idSet = new Set(ids);
  if (idSet.size === 0) return weeklyMeals;

  let changed = false;
  const next: WeeklyMeals = {};
  for (const key of Object.keys(weeklyMeals)) {
    const dayIndex = Number(key);
    const day = weeklyMeals[dayIndex];
    if (!day) {
      next[dayIndex] = day;
      continue;
    }
    const nextDay: Partial<Record<MealType, MealEntryView[]>> = {};
    for (const slot of MEAL_TYPES) {
      const entries = day[slot];
      if (!entries) continue;
      if (entries.some((entry) => idSet.has(entry.id))) {
        changed = true;
        nextDay[slot] = entries.filter((entry) => !idSet.has(entry.id));
      } else {
        nextDay[slot] = entries;
      }
    }
    next[dayIndex] = nextDay;
  }
  return changed ? next : weeklyMeals;
}

/**
 * Reconcile server-returned entries into the grouped board: existing rows with
 * the same ids are replaced (and re-slotted if their date/slot changed), new
 * entries are inserted in timestamp order. Entries outside the visible day
 * range are removed from the board without being re-inserted.
 */
export function upsertEntries(
  weeklyMeals: WeeklyMeals,
  dayKeys: string[],
  entries: MealEntryView[],
): WeeklyMeals {
  if (entries.length === 0) return weeklyMeals;
  const next = removeEntryIds(
    weeklyMeals,
    entries.map((entry) => entry.id),
  );
  let result: WeeklyMeals | null = next === weeklyMeals ? null : next;

  for (const entry of entries) {
    const dayIndex = dayKeys.indexOf(entry.date);
    if (dayIndex < 0) continue;
    if (!result) {
      result = { ...weeklyMeals };
      for (const key of Object.keys(weeklyMeals)) {
        const index = Number(key);
        const day = weeklyMeals[index];
        result[index] = day ? { ...day } : day;
      }
    }
    const day = { ...(result[dayIndex] ?? {}) };
    day[entry.slot] = insertEntrySorted(day[entry.slot] ?? [], entry);
    result[dayIndex] = day;
  }
  return result ?? weeklyMeals;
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
 * With `asPlanned`, copies are reserved as planned (completed: false) with a
 * slot-anchor timestamp and no reviewed receipt.
 */
export function planSlotDuplicate(
  weeklyMeals: WeeklyMeals,
  dayIndex: number,
  slot: MealType,
  now = Date.now(),
  tempIdPrefix = `temp-duplicate-${dayIndex}-${slot}-${now}`,
  options?: { asPlanned?: boolean },
): WeeklyMeals {
  const day = weeklyMeals[dayIndex];
  const sourceEntries = day?.[slot] ?? [];
  if (sourceEntries.length === 0) return weeklyMeals;

  const asPlanned = options?.asPlanned === true;
  const next: WeeklyMeals = { ...weeklyMeals };
  const nextDay = { ...(day ?? {}) };
  let workingEntries = [...sourceEntries];

  sourceEntries.forEach((source, index) => {
    const timestamp = asPlanned
      ? toLocalSlotTimestamp(source.date, slot)
      : nextEntryTimestamp(workingEntries, now);
    const copy: MealEntryView = {
      ...source,
      id: `${tempIdPrefix}-${index}`,
      timestamp,
      completed: asPlanned ? false : source.completed,
      reviewedAt: asPlanned ? null : source.reviewedAt,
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
  options?: { entryIds?: string[] },
): SlotMovePlan | null {
  const allSourceEntries =
    weeklyMeals[sourceDayIndex]?.[sourceSlot] ?? [];
  const entryIdSet = options?.entryIds ? new Set(options.entryIds) : null;
  const sourceEntries = entryIdSet
    ? allSourceEntries.filter((entry) => entryIdSet.has(entry.id))
    : allSourceEntries;
  if (sourceEntries.length === 0) return null;
  if (sourceDayIndex === targetDayIndex && sourceSlot === targetSlot) {
    return null;
  }

  const next: WeeklyMeals = { ...weeklyMeals };

  const sourceDay = { ...(next[sourceDayIndex] ?? {}) };
  sourceDay[sourceSlot] = entryIdSet
    ? allSourceEntries.filter((entry) => !entryIdSet.has(entry.id))
    : [];
  next[sourceDayIndex] = sourceDay;

  const targetDay = { ...(next[targetDayIndex] ?? {}) };
  let targetEntries = [...(targetDay[targetSlot] ?? [])];
  const updates: SlotMoveUpdate[] = [];

  for (const source of sourceEntries) {
    const localTime = localTimeOf(source.timestamp);
    const keepTime =
      localTime !== null &&
      (source.completed || !isLocalSlotAnchor(source.timestamp, source.slot));
    const timestamp =
      keepTime && localTime
        ? combineLocalDateTime(targetDateKey, localTime)
        : toLocalSlotTimestamp(targetDateKey, targetSlot);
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

/**
 * Mark a card as eaten (drop on "Ate it ✓" strip or cell menu action).
 * Works for cross-cell drops (moves the card into the target day/slot) and
 * same-cell drops. Timestamp follows the planned → eaten rule: today gets the
 * drop time; other dates use the target slot anchor. If the card is dropped
 * onto its own cell, past/future entries keep their existing anchor.
 */
export function planSlotEat(
  weeklyMeals: WeeklyMeals,
  sourceDayIndex: number,
  sourceSlot: MealType,
  targetDayIndex: number,
  targetSlot: MealType,
  targetDateKey: string,
  todayKey: string,
  now: Date = new Date(),
): SlotEatPlan | null {
  const sourceEntries = weeklyMeals[sourceDayIndex]?.[sourceSlot] ?? [];
  if (sourceEntries.length === 0) return null;

  const isSameCell =
    sourceDayIndex === targetDayIndex && sourceSlot === targetSlot;
  const next: WeeklyMeals = { ...weeklyMeals };
  const nowIso = now.toISOString();

  const existingTarget = isSameCell
    ? []
    : [...(weeklyMeals[targetDayIndex]?.[targetSlot] ?? [])];
  let targetEntries = existingTarget;
  const updates: SlotEatUpdate[] = [];

  for (const source of sourceEntries) {
    const wasAlreadyEaten = source.completed === true;
    const localTime = localTimeOf(source.timestamp);
    const hasCustomTime =
      localTime !== null && !isLocalSlotAnchor(source.timestamp, source.slot);

    let timestamp: string;
    if (isSameCell) {
      if (wasAlreadyEaten) {
        timestamp = source.timestamp;
      } else if (hasCustomTime || targetDateKey !== todayKey) {
        timestamp = source.timestamp;
      } else {
        timestamp = nowIso;
      }
    } else if (hasCustomTime && localTime) {
      timestamp = combineLocalDateTime(targetDateKey, localTime);
    } else if (targetDateKey === todayKey) {
      timestamp = nowIso;
    } else {
      timestamp = toLocalSlotTimestamp(targetDateKey, targetSlot);
    }

    const eaten: MealEntryView = {
      ...source,
      date: targetDateKey,
      slot: targetSlot,
      timestamp,
      completed: true,
    };
    // Same-cell drops only need to persist entries that were planned.
    if (!isSameCell || !wasAlreadyEaten) {
      updates.push({
        id: source.id,
        date: targetDateKey,
        slot: targetSlot,
        timestamp,
        completed: true,
      });
    }
    targetEntries = insertEntrySorted(targetEntries, eaten);
  }

  if (!isSameCell) {
    const sourceDay = { ...(next[sourceDayIndex] ?? {}) };
    sourceDay[sourceSlot] = [];
    next[sourceDayIndex] = sourceDay;
  }

  const targetDay = { ...(next[targetDayIndex] ?? {}) };
  targetDay[targetSlot] = targetEntries;
  next[targetDayIndex] = targetDay;

  return { weeklyMeals: next, updates };
}

/** All planned entries currently visible on the board. */
export function collectPlannedEntries(weeklyMeals: WeeklyMeals): MealEntryView[] {
  const planned: MealEntryView[] = [];
  for (const key of Object.keys(weeklyMeals)) {
    const day = weeklyMeals[Number(key)];
    if (!day) continue;
    for (const slot of MEAL_TYPES) {
      for (const entry of day[slot] ?? []) {
        if (!entry.completed) planned.push(entry);
      }
    }
  }
  return planned;
}

/** All entries in the board (used for copy dedupe / existing checks). */
export function collectBoardEntries(weeklyMeals: WeeklyMeals): MealEntryView[] {
  const all: MealEntryView[] = [];
  for (const key of Object.keys(weeklyMeals)) {
    const day = weeklyMeals[Number(key)];
    if (!day) continue;
    for (const slot of MEAL_TYPES) {
      all.push(...(day[slot] ?? []));
    }
  }
  return all;
}

function copyDraftKey(
  dateKey: string,
  slot: MealType,
  title: string,
): string {
  return `${dateKey}|${slot}|${title.trim().toLowerCase()}`;
}

function buildPlannedDrafts(
  entries: MealEntryView[],
  resolveTargetDate: (entry: MealEntryView) => string | null,
  existing: MealEntryView[],
  options?: {
    slotTimestamp?: (dateKey: string, slot: MealType) => string;
  },
): PlannedCopyDraft[] {
  const slotTimestamp =
    options?.slotTimestamp ??
    ((dateKey: string, slot: MealType) =>
      toLocalSlotTimestamp(dateKey, slot));
  const seen = new Set(
    existing.map((entry) =>
      copyDraftKey(entry.date, entry.slot, entry.title),
    ),
  );
  const drafts: PlannedCopyDraft[] = [];

  for (const entry of entries) {
    const targetDate = resolveTargetDate(entry);
    if (!targetDate) continue;
    const title = entry.title.trim();
    if (!title) continue;
    const key = copyDraftKey(targetDate, entry.slot, title);
    if (seen.has(key)) continue;
    seen.add(key);
    const draft: PlannedCopyDraft = {
      date: targetDate,
      timestamp: slotTimestamp(targetDate, entry.slot),
      slot: entry.slot,
      title,
      ingredients: entry.ingredients,
      macros: entry.macros,
      assumptions: entry.assumptions ?? [],
      visualMode: "none",
      sourceEntryId: entry.id,
      completed: false,
    };
    if (entry.chatNote) draft.chatNote = entry.chatNote;
    drafts.push(draft);
  }

  return drafts;
}

/**
 * Copy a day's meals to a target date as planned. Existing entries on the
 * target date with the same slot + title are skipped so repeated copies are
 * idempotent.
 */
export function buildCopyDayDrafts(
  sourceEntries: MealEntryView[],
  targetDateKey: string,
  existingEntries: MealEntryView[],
  options?: {
    slotTimestamp?: (dateKey: string, slot: MealType) => string;
  },
): PlannedCopyDraft[] {
  return buildPlannedDrafts(
    [...sourceEntries].sort((a, b) =>
      a.timestamp.localeCompare(b.timestamp),
    ),
    () => targetDateKey,
    existingEntries,
    options,
  );
}

/**
 * Copy a day's meals to several target dates as planned. Each target date is
 * deduped independently against existing meals, so the same source meal can be
 * added to multiple days while repeated runs stay idempotent.
 */
export function buildCopyDayDraftsToDates(
  sourceEntries: MealEntryView[],
  targetDateKeys: string[],
  existingEntries: MealEntryView[],
  options?: {
    slotTimestamp?: (dateKey: string, slot: MealType) => string;
  },
): PlannedCopyDraft[] {
  const uniqueTargets = Array.from(new Set(targetDateKeys));
  return uniqueTargets.flatMap((targetDateKey) =>
    buildCopyDayDrafts(sourceEntries, targetDateKey, existingEntries, options),
  );
}

/**
 * Copy one card's meals into a target day/slot as planned. Existing meals in
 * the target card with the same slot + title are skipped (idempotent paste).
 */
export function buildCardPasteDrafts(
  sourceEntries: MealEntryView[],
  targetDateKey: string,
  targetSlot: MealType,
  existingEntries: MealEntryView[],
  options?: {
    slotTimestamp?: (dateKey: string, slot: MealType) => string;
  },
): PlannedCopyDraft[] {
  const slotTimestamp =
    options?.slotTimestamp ??
    ((dateKey: string, slot: MealType) =>
      toLocalSlotTimestamp(dateKey, slot));
  const seen = new Set(
    existingEntries.map((entry) =>
      copyDraftKey(entry.date, entry.slot, entry.title),
    ),
  );
  const drafts: PlannedCopyDraft[] = [];

  for (const source of [...sourceEntries].sort((a, b) =>
    a.timestamp.localeCompare(b.timestamp),
  )) {
    const title = source.title.trim();
    if (!title) continue;
    const key = copyDraftKey(targetDateKey, targetSlot, title);
    if (seen.has(key)) continue;
    seen.add(key);
    const draft: PlannedCopyDraft = {
      date: targetDateKey,
      timestamp: slotTimestamp(targetDateKey, targetSlot),
      slot: targetSlot,
      title,
      ingredients: source.ingredients,
      macros: source.macros,
      assumptions: source.assumptions ?? [],
      visualMode: "none",
      sourceEntryId: source.id,
      completed: false,
    };
    if (source.chatNote) draft.chatNote = source.chatNote;
    drafts.push(draft);
  }

  return drafts;
}
