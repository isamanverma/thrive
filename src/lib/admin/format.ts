export const ADMIN_DEFAULT_PAGE_SIZE = 20;
export const ADMIN_LOGS_PAGE_SIZE = 50;
export const ADMIN_EMAILS_PAGE_SIZE = 25;
export const ADMIN_MAX_PAGE = 50_000;

export type SearchParamsRecord = Record<string, string | string[] | undefined>;

export function firstParam(
  value: string | string[] | undefined,
): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

/** Trimmed, length-bounded single string from search params. */
export function readStringParam(
  value: string | string[] | undefined,
  maxLength = 120,
): string {
  const raw = firstParam(value);
  if (typeof raw !== "string") return "";
  return raw.trim().slice(0, maxLength);
}

export function readEnumParam<T extends string>(
  value: string | string[] | undefined,
  allowed: readonly T[],
  fallback: T,
): T {
  const raw = readStringParam(value, 40);
  return (allowed as readonly string[]).includes(raw) ? (raw as T) : fallback;
}

export function parsePageParam(value: string | string[] | undefined): number {
  const raw = readStringParam(value, 12);
  if (!/^\d+$/.test(raw)) return 1;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed < 1) return 1;
  return Math.min(parsed, ADMIN_MAX_PAGE);
}

export function clampPage(
  page: number,
  total: number,
  pageSize: number,
): number {
  if (total <= 0 || pageSize <= 0) return 1;
  const lastPage = Math.max(1, Math.ceil(total / pageSize));
  return Math.min(Math.max(1, page), lastPage);
}

/** Escape LIKE wildcards so a search for "%" or "_" is literal. */
export function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, "\\$&");
}

const fullUtcFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const compactUtcFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const dateUtcFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  month: "short",
  day: "numeric",
  year: "numeric",
});

const timeUtcFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

function toValidDate(value: Date | string | null | undefined): Date | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** e.g. "Dec 28, 2026, 15:14 UTC" */
export function formatUtcDateTime(
  value: Date | string | null | undefined,
): string {
  const date = toValidDate(value);
  if (!date) return "—";
  return `${fullUtcFormatter.format(date)} UTC`;
}

/** Compact table timestamp: "Dec 28, 15:14 UTC". */
export function formatUtcCompact(
  value: Date | string | null | undefined,
): string {
  const date = toValidDate(value);
  if (!date) return "—";
  return `${compactUtcFormatter.format(date)} UTC`;
}

export function formatUtcDate(
  value: Date | string | null | undefined,
): string {
  const date = toValidDate(value);
  if (!date) return "—";
  return `${dateUtcFormatter.format(date)} UTC`;
}

export function formatUtcClock(
  value: Date | string | null | undefined,
): string {
  const date = toValidDate(value);
  if (!date) return "—";
  return `${timeUtcFormatter.format(date)} UTC`;
}

export function initialsFor(
  name: string | null | undefined,
  email: string,
): string {
  const parts = (name ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length > 0) {
    return (parts[0][0] + (parts[1]?.[0] ?? "")).toUpperCase();
  }
  return email.trim().slice(0, 2).toUpperCase() || "?";
}

export function average(
  total: number,
  divisor: number,
  digits = 1,
): string {
  if (!Number.isFinite(total) || !Number.isFinite(divisor) || divisor <= 0) {
    return "—";
  }
  return (total / divisor).toFixed(digits);
}

export function formatPercent(numerator: number, denominator: number): string {
  if (
    !Number.isFinite(numerator) ||
    !Number.isFinite(denominator) ||
    denominator <= 0
  ) {
    return "—";
  }
  return `${Math.round((numerator / denominator) * 100)}%`;
}
