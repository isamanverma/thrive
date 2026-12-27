import type { MealDropTarget, MealType } from "./types";

const MEAL_SLOT_KEYS: readonly MealType[] = [
  "breakfast",
  "lunch",
  "snack",
  "dinner",
];

function parseSlot(slot: unknown): MealType | null {
  return typeof slot === "string" &&
    (MEAL_SLOT_KEYS as readonly string[]).includes(slot)
    ? (slot as MealType)
    : null;
}

function parseDayIndex(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : null;
}

/**
 * Resolve a drag/drop target from hit-tested DOM datasets.
 * The "Ate it ✓" strip always wins over the card area behind it.
 */
export function resolveDropTargetFromPoint(input: {
  eatStripDayIndex?: string | number | null;
  eatStripSlot?: unknown;
  cardDayIndex?: string | number | null;
  cardSlot?: unknown;
}): MealDropTarget | null {
  const eatDay = parseDayIndex(input.eatStripDayIndex);
  const eatSlot = parseSlot(input.eatStripSlot);
  if (eatDay !== null && eatSlot) {
    return { dayIndex: eatDay, slot: eatSlot, action: "eat" };
  }

  const cardDay = parseDayIndex(input.cardDayIndex);
  const cardSlot = parseSlot(input.cardSlot);
  if (cardDay !== null && cardSlot) {
    return { dayIndex: cardDay, slot: cardSlot, action: "move" };
  }

  return null;
}
