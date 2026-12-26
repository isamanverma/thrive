/* eslint-disable no-console */

type LogLevel = "silent" | "error" | "warn" | "info" | "debug";

const LEVEL_WEIGHT: Record<LogLevel, number> = {
  silent: 0,
  error: 1,
  warn: 2,
  info: 3,
  debug: 4,
};

function resolveLogLevel(): LogLevel {
  const raw = (
    process.env.NEXT_PUBLIC_LOG_LEVEL ||
    process.env.LOG_LEVEL ||
    ""
  )
    .trim()
    .toLowerCase();

  if (raw in LEVEL_WEIGHT) return raw as LogLevel;
  if (process.env.NODE_ENV === "test") return "silent";
  if (process.env.NODE_ENV === "production") return "error";
  return "warn";
}

function formatError(error: unknown): string {
  if (error === undefined || error === null || error === "") return "";
  if (typeof error === "string") return error;
  if (error instanceof Error) {
    const code = (error as { code?: unknown }).code;
    return typeof code === "string" || typeof code === "number"
      ? `${error.message} (${String(code)})`
      : error.message;
  }
  if (typeof error === "object" && "message" in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string") return message;
  }
  return "Unknown error";
}

function emit(
  level: Exclude<LogLevel, "silent">,
  scope: string,
  message: string,
  error?: unknown,
): void {
  const threshold = LEVEL_WEIGHT[resolveLogLevel()];
  if (LEVEL_WEIGHT[level] > threshold) return;

  const line = `[${scope}] ${message}`;
  const errorText = formatError(error);
  const output = errorText ? `${line}: ${errorText}` : line;

  if (level === "error") console.error(output);
  else if (level === "warn") console.warn(output);
  else if (level === "info") console.info(output);
  else console.debug(output);
}

export const logger = {
  debug: (scope: string, message: string, error?: unknown) =>
    emit("debug", scope, message, error),
  info: (scope: string, message: string, error?: unknown) =>
    emit("info", scope, message, error),
  warn: (scope: string, message: string, error?: unknown) =>
    emit("warn", scope, message, error),
  error: (scope: string, message: string, error?: unknown) =>
    emit("error", scope, message, error),
};
