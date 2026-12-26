import { dayOfWeek, parseDateKey } from "./mealDate";

export const DEFAULT_TIMEZONE = "UTC";

const formatterCache = new Map<string, Intl.DateTimeFormat>();

export function getSupportedTimeZones(): string[] {
  try {
    const intl = Intl as unknown as {
      supportedValuesOf?: (key: string) => string[];
    };
    if (typeof intl.supportedValuesOf === "function") {
      return intl.supportedValuesOf("timeZone");
    }
  } catch {
    // Older runtimes: fall through to Intl constructor validation.
  }
  return [];
}

export function isValidTimeZone(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 80) return false;
  try {
    const resolved = new Intl.DateTimeFormat("en-US", {
      timeZone: trimmed,
    }).resolvedOptions().timeZone;
    const supported = getSupportedTimeZones();
    if (supported.length === 0) return true;
    return (
      trimmed === DEFAULT_TIMEZONE ||
      resolved === DEFAULT_TIMEZONE ||
      supported.includes(trimmed) ||
      supported.includes(resolved)
    );
  } catch {
    return false;
  }
}

export function normalizeTimeZone(value: unknown): string {
  return isValidTimeZone(value) ? value.trim() : DEFAULT_TIMEZONE;
}

function getFormatter(timeZone: string): Intl.DateTimeFormat {
  const tz = normalizeTimeZone(timeZone);
  const cached = formatterCache.get(tz);
  if (cached) return cached;
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  formatterCache.set(tz, formatter);
  return formatter;
}

export interface ZonedDateParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  /** Local calendar date key in YYYY-MM-DD. */
  dateKey: string;
  /** Local day of week: 0 = Sunday ... 6 = Saturday. */
  weekday: number;
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/** Break an instant into local calendar parts for a timezone. */
export function getZonedDateParts(
  date: Date,
  timeZone: string,
): ZonedDateParts {
  const values: Record<string, string> = {};
  for (const part of getFormatter(timeZone).formatToParts(date)) {
    if (part.type !== "literal") values[part.type] = part.value;
  }
  const year = Number(values.year);
  const month = Number(values.month);
  const day = Number(values.day);
  let hour = Number(values.hour);
  if (hour === 24) hour = 0;
  const minute = Number(values.minute);
  const dateKey = `${year}-${pad(month)}-${pad(day)}`;
  return {
    year,
    month,
    day,
    hour,
    minute,
    dateKey,
    weekday: dayOfWeek(dateKey),
  };
}

export function getLocalDateKey(date: Date, timeZone: string): string {
  return getZonedDateParts(date, timeZone).dateKey;
}

export function getLocalHour(date: Date, timeZone: string): number {
  return getZonedDateParts(date, timeZone).hour;
}

/** ISO-8601 week key (Monday-based), e.g. "2026-W53". */
export function getIsoWeekKey(dateKey: string): string {
  const date = parseDateKey(dateKey);
  const mondayIndex = (date.getUTCDay() + 6) % 7;
  const thursday = new Date(date.getTime());
  thursday.setUTCDate(date.getUTCDate() + (3 - mondayIndex));
  const isoYear = thursday.getUTCFullYear();
  const yearStart = new Date(Date.UTC(isoYear, 0, 1));
  const week = Math.ceil(
    ((thursday.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7,
  );
  return `${isoYear}-W${pad(week)}`;
}
