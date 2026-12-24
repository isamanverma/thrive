const RATE_LIMIT_MAX = 10;
const RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000;

const requestsByUser = new Map<string, number[]>();

export interface RateLimitResult {
  ok: boolean;
  retryAfter?: number;
}

/**
 * Simple in-memory sliding-window limiter (per server instance).
 * Approximate on serverless; swap for Upstash if strict limits are needed.
 */
export function checkParseRateLimit(userId: string): RateLimitResult {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const timestamps = (requestsByUser.get(userId) ?? []).filter(
    (ts) => ts > windowStart,
  );

  if (timestamps.length >= RATE_LIMIT_MAX) {
    requestsByUser.set(userId, timestamps);
    const oldest = timestamps[0] ?? now;
    return {
      ok: false,
      retryAfter: Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000)),
    };
  }

  timestamps.push(now);
  requestsByUser.set(userId, timestamps);
  return { ok: true };
}

export function resetParseRateLimit(): void {
  requestsByUser.clear();
}
