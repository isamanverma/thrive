export const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function startOfUtcDay(date: Date): Date {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
}

export function addUtcDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * MS_PER_DAY);
}

export function toUtcDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Ascending YYYY-MM-DD keys ending with today's UTC date. */
export function buildUtcDayKeys(days: number, now: Date = new Date()): string[] {
  const count = Math.max(1, Math.floor(Number.isFinite(days) ? days : 1));
  const end = startOfUtcDay(now);
  return Array.from({ length: count }, (_, index) =>
    toUtcDateKey(addUtcDays(end, index - (count - 1))),
  );
}

export type DayCountRow = { day: string; count: number };

export function fillDaySeries(
  keys: string[],
  rows: Array<{ day: string; count: number | bigint }>,
): DayCountRow[] {
  const byDay = new Map<string, number>();
  for (const row of rows) {
    if (!row || typeof row.day !== "string") continue;
    const value = Number(row.count);
    if (Number.isFinite(value)) byDay.set(row.day, value);
  }
  return keys.map((day) => ({ day, count: byDay.get(day) ?? 0 }));
}

export type DayMealRow = { day: string; eaten: number; planned: number };

export function fillMealSeries(
  keys: string[],
  rows: Array<{
    day: string;
    eaten: number | bigint;
    planned: number | bigint;
  }>,
): DayMealRow[] {
  const byDay = new Map<string, { eaten: number; planned: number }>();
  for (const row of rows) {
    if (!row || typeof row.day !== "string") continue;
    const eaten = Number(row.eaten);
    const planned = Number(row.planned);
    byDay.set(row.day, {
      eaten: Number.isFinite(eaten) ? eaten : 0,
      planned: Number.isFinite(planned) ? planned : 0,
    });
  }
  return keys.map((day) => ({
    day,
    eaten: byDay.get(day)?.eaten ?? 0,
    planned: byDay.get(day)?.planned ?? 0,
  }));
}

export function sumBy<T>(rows: T[], pick: (row: T) => number): number {
  return rows.reduce((total, row) => total + (pick(row) || 0), 0);
}

export function peakBy<T>(rows: T[], pick: (row: T) => number): number {
  return rows.reduce((peak, row) => Math.max(peak, pick(row) || 0), 0);
}
