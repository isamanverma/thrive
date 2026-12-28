/* eslint-disable no-console */

export type LogLevel = "silent" | "error" | "warn" | "info" | "debug";

export type LogFields = Record<
  string,
  string | number | boolean | null | undefined
>;

const LEVEL_WEIGHT: Record<LogLevel, number> = {
  silent: 0,
  error: 1,
  warn: 2,
  info: 3,
  debug: 4,
};

const MAX_TEXT_LENGTH = 500;
const EMAIL_PATTERN = /[^\s@]+@[^\s@]+\.[^\s@]+/g;
const BEARER_PATTERN = /Bearer\s+[A-Za-z0-9._~+/=-]+/gi;
const TOKEN_PATTERN = /\b(?:(?:re|pk|rk|whsec)_[A-Za-z0-9_-]{6,}|sk[-_][A-Za-z0-9_-]{6,})\b/g;
const JWT_PATTERN = /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{5,}\b/g;
const QUERY_SECRET_PATTERN =
  /([?&](?:token|key|secret|apikey|api_key|password)=)[^&\s]+/gi;

function isLogLevel(value: string): value is LogLevel {
  return Object.prototype.hasOwnProperty.call(LEVEL_WEIGHT, value);
}

function resolveLogLevel(): LogLevel {
  const serverRaw = (process.env.LOG_LEVEL || "").trim().toLowerCase();
  const publicRaw = (process.env.NEXT_PUBLIC_LOG_LEVEL || "").trim().toLowerCase();
  if (isLogLevel(serverRaw)) return serverRaw;
  if (isLogLevel(publicRaw)) return publicRaw;
  if (process.env.NODE_ENV === "test") return "silent";
  if (typeof window !== "undefined") {
    return process.env.NODE_ENV === "production" ? "error" : "warn";
  }
  return "info";
}

/**
 * Scrub emails, bearer tokens, API-key-shaped strings and query secrets from
 * any message before it reaches stdout or the persisted app log table.
 */
export function sanitizeLogText(value: string, maxLength = MAX_TEXT_LENGTH): string {
  const scrubbed = String(value)
    .replace(EMAIL_PATTERN, "[email]")
    .replace(BEARER_PATTERN, "Bearer [redacted]")
    .replace(TOKEN_PATTERN, "[redacted]")
    .replace(JWT_PATTERN, "[redacted]")
    .replace(QUERY_SECRET_PATTERN, "$1[redacted]")
    .replace(/\s+/g, " ")
    .trim();
  if (scrubbed.length <= maxLength) return scrubbed;
  return `${scrubbed.slice(0, Math.max(0, maxLength - 1))}…`;
}

const PRISMA_VALIDATION_HEADER =
  /^(Invalid `prisma\.[A-Za-z0-9_.]+\(\)` invocation)/;

/**
 * Prisma validation errors dump their invocation arguments (which can contain
 * meal titles/content or profile fields). Keep only the invocation header.
 */
function sanitizePrismaValidationMessage(
  name: unknown,
  message: string,
): string | null {
  if (name === "PrismaClientValidationError" || PRISMA_VALIDATION_HEADER.test(message)) {
    const header = message.match(PRISMA_VALIDATION_HEADER);
    return header ? `${header[1]}: validation failed` : "Prisma validation error";
  }
  return null;
}

/** Extract a short, sanitized error string (no raw stack or object dumps). */
export function formatLogError(error: unknown): string {
  if (error === undefined || error === null || error === "") return "";
  let text: string;
  if (typeof error === "string") {
    text = error;
  } else if (error instanceof Error) {
    const prismaValidation = sanitizePrismaValidationMessage(
      error.name,
      error.message,
    );
    if (prismaValidation) {
      return sanitizeLogText(prismaValidation, MAX_TEXT_LENGTH);
    }
    const code = (error as { code?: unknown }).code;
    const name = error.name && error.name !== "Error" ? `${error.name}: ` : "";
    text =
      typeof code === "string" || typeof code === "number"
        ? `${name}${error.message} (${String(code)})`
        : `${name}${error.message}`;
  } else if (typeof error === "object" && "message" in error) {
    const record = error as { message?: unknown; code?: unknown; name?: unknown };
    const message = record.message;
    const code = record.code;
    if (typeof message === "string") {
      const prismaValidation = sanitizePrismaValidationMessage(
        record.name,
        message,
      );
      if (prismaValidation) {
        return sanitizeLogText(prismaValidation, MAX_TEXT_LENGTH);
      }
      text =
        typeof code === "string" || typeof code === "number"
          ? `${message} (${String(code)})`
          : message;
    } else {
      text = "Unknown error";
    }
  } else {
    text = "Unknown error";
  }
  return sanitizeLogText(text, MAX_TEXT_LENGTH);
}

const RESERVED_FIELD_KEYS = new Set(["ts", "level", "scope", "msg", "error"]);

function sanitizeFields(fields?: LogFields): Record<string, string | number | boolean | null> {
  const clean: Record<string, string | number | boolean | null> = {};
  if (!fields) return clean;
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined || RESERVED_FIELD_KEYS.has(key)) continue;
    if (typeof value === "string") {
      clean[key] = sanitizeLogText(value, 300);
    } else if (
      typeof value === "number" ||
      typeof value === "boolean" ||
      value === null
    ) {
      clean[key] = value;
    }
  }
  return clean;
}

function emit(
  level: Exclude<LogLevel, "silent">,
  scope: string,
  message: string,
  error?: unknown,
  fields?: LogFields,
): void {
  try {
    const threshold = LEVEL_WEIGHT[resolveLogLevel()];
    if (LEVEL_WEIGHT[level] > threshold) return;

    const timestamp = new Date().toISOString();
    const cleanScope = sanitizeLogText(scope, 80);
    const cleanMessage = sanitizeLogText(message);
    const errorText = formatLogError(error);
    const cleanFields = sanitizeFields(fields);
    const useJson =
      process.env.NODE_ENV === "production" ||
      process.env.LOG_FORMAT === "json";

    let output: string;
    if (useJson) {
      output = JSON.stringify({
        ...cleanFields,
        ts: timestamp,
        level,
        scope: cleanScope,
        msg: cleanMessage,
        ...(errorText ? { error: errorText } : {}),
      });
    } else {
      const extras = Object.entries(cleanFields)
        .map(([key, value]) => `${key}=${String(value)}`)
        .join(" ");
      output = `[${timestamp}] [${level}] [${cleanScope}] ${cleanMessage}${
        errorText ? `: ${errorText}` : ""
      }${extras ? ` ${extras}` : ""}`;
    }

    if (level === "error") console.error(output);
    else if (level === "warn") console.warn(output);
    else if (level === "info") console.info(output);
    else console.debug(output);
  } catch {
    // Logging must never throw into application code.
  }
}

export const logger = {
  debug: (scope: string, message: string, error?: unknown, fields?: LogFields) =>
    emit("debug", scope, message, error, fields),
  info: (scope: string, message: string, error?: unknown, fields?: LogFields) =>
    emit("info", scope, message, error, fields),
  warn: (scope: string, message: string, error?: unknown, fields?: LogFields) =>
    emit("warn", scope, message, error, fields),
  error: (scope: string, message: string, error?: unknown, fields?: LogFields) =>
    emit("error", scope, message, error, fields),
};
