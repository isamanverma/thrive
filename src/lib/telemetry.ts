import { logger } from "./logger";

/**
 * Lightweight telemetry shim used across server and client code for
 * instrumentation of key events (search failures, cache hits/misses, rate limits).
 * Events are emitted at debug level so the default terminal output stays clean.
 * Enable with LOG_LEVEL=debug or NEXT_PUBLIC_LOG_LEVEL=debug.
 */
export function logTelemetry(event: string, payload?: Record<string, unknown>) {
  const keys =
    payload && typeof payload === "object"
      ? Object.keys(payload).join(",")
      : "";
  logger.debug("telemetry", keys ? `${event} (${keys})` : event);
}
