const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export interface DateRange {
  from: string;
  to: string;
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/** Parse a validated YYYY-MM-DD key into a UTC-midnight Date. */
export function parseDateKey(dateKey: string): Date {
  if (!DATE_KEY_PATTERN.test(dateKey)) {
    throw new Error(`Invalid date key: ${dateKey}`);
  }
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

/** Format a Date as a YYYY-MM-DD key using UTC components. */
export function formatDateKey(date: Date): string {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

/** True for a real calendar date in YYYY-MM-DD form (UTC-safe). */
export function isDateKey(value: unknown): value is string {
  if (typeof value !== "string" || !DATE_KEY_PATTERN.test(value)) return false;
  const parsed = parseDateKey(value);
  return formatDateKey(parsed) === value;
}

/** Add (or subtract) days to a YYYY-MM-DD key using UTC arithmetic. */
export function addDays(dateKey: string, days: number): string {
  const date = parseDateKey(dateKey);
  date.setUTCDate(date.getUTCDate() + days);
  return formatDateKey(date);
}

/** Day of week for a date key: 0 = Sunday ... 6 = Saturday. */
export function dayOfWeek(dateKey: string): number {
  return parseDateKey(dateKey).getUTCDay();
}

/** UTC fallback "today" key; clients should send their local date key explicitly. */
export function todayDateKey(): string {
  return formatDateKey(new Date());
}

/** Local calendar date key for browser usage. */
export function toLocalDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function lastNDaysRange(endDateKey: string, days = 7): DateRange {
  const count = Math.max(1, Math.floor(Number(days) || 1));
  return { from: addDays(endDateKey, -(count - 1)), to: endDateKey };
}

const SLOT_ANCHOR_TIMES: Record<string, { hours: number; minutes: number }> = {
  breakfast: { hours: 8, minutes: 0 },
  lunch: { hours: 12, minutes: 30 },
  snack: { hours: 16, minutes: 0 },
  dinner: { hours: 19, minutes: 30 },
};

export function slotAnchorTime(slot: string): { hours: number; minutes: number } {
  return SLOT_ANCHOR_TIMES[slot] ?? SLOT_ANCHOR_TIMES.snack;
}

/**
 * Deterministic UTC anchor for planned entries when the client did not send a
 * local timestamp (server fallback / tests). Clients should prefer
 * toLocalSlotTimestamp so the anchor matches the user's timezone.
 */
export function slotAnchorTimestampUtc(
  dateKey: string,
  slot: string,
): Date {
  const { hours, minutes } = slotAnchorTime(slot);
  return new Date(
    `${dateKey}T${pad(hours)}:${pad(minutes)}:00.000Z`,
  );
}

/** Local-timezone ISO timestamp anchored to the slot on the target date. */
export function toLocalSlotTimestamp(dateKey: string, slot: string): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  const { hours, minutes } = slotAnchorTime(slot);
  return new Date(year, month - 1, day, hours, minutes).toISOString();
}

/**
 * Inclusive week range containing dateKey.
 * weekStartDay: 0 = Sunday ... 6 = Saturday (default 1 = Monday).
 */
export function weekRange(
  dateKey: string,
  weekStartDay = 1,
  dayCount = 7,
): DateRange {
  const start = ((Math.floor(Number(weekStartDay) || 0) % 7) + 7) % 7;
  const offset = (dayOfWeek(dateKey) - start + 7) % 7;
  const from = addDays(dateKey, -offset);
  const count = Math.max(1, Math.floor(Number(dayCount) || 7));
  return { from, to: addDays(from, count - 1) };
}
