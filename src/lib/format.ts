import { parseDateKey, isDateKey } from "./mealDate";

const numberFormatter = new Intl.NumberFormat("en-US");

/** Format a number with locale grouping (e.g. 1,250). */
export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return "—";
  return numberFormatter.format(Math.round(value));
}

/** Format a calorie value with grouping and unit. */
export function formatKcal(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return "—";
  return `${formatNumber(value)} kcal`;
}

/** Format a weight value in kg (or an em dash when missing). */
export function formatWeightKg(
  value: number | null | undefined,
  digits = 1,
): string {
  if (value == null || !Number.isFinite(value)) return "—";
  return `${value.toFixed(digits)} kg`;
}

/** Format just the numeric weight value (no unit). */
export function formatWeightValue(
  value: number | null | undefined,
  digits = 1,
): string {
  if (value == null || !Number.isFinite(value)) return "—";
  return value.toFixed(digits);
}

/** Format an ISO timestamp or Date as a local clock time (e.g. 8:30 AM). */
export function formatTime(value: string | Date | null | undefined): string {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return typeof value === "string" ? value : "";
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

/** Format a timestamp as a local HH:mm value for `<input type="time">`. */
export function formatTimeInput(value: string | Date | null | undefined): string {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

/** Format a local date key (YYYY-MM-DD) as a short date (e.g. Dec 27). */
export function formatShortDate(
  dateKey: string | null | undefined,
  locale = "en-US",
): string {
  if (!dateKey) return "—";
  if (!isDateKey(dateKey)) return dateKey;
  return parseDateKey(dateKey).toLocaleDateString(locale, {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

/** Format a local date key as a medium date with weekday (e.g. Sat, Dec 27). */
export function formatMediumDate(
  dateKey: string | null | undefined,
  locale = "en-US",
): string {
  if (!dateKey) return "—";
  if (!isDateKey(dateKey)) return dateKey;
  return parseDateKey(dateKey).toLocaleDateString(locale, {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
