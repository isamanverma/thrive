const RATE_LIMIT_MAX = 10;
const RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000;
const SWEEP_INTERVAL_MS = 60 * 1000;
export const PARSE_RATE_LIMIT_MAX_USERS = 10_000;

const requestsByUser = new Map<string, number[]>();
let lastSweepAt = 0;

function storeTimestamps(userId: string, timestamps: number[]): void {
  // Re-insert so the most recently active user moves to the end (LRU order).
  requestsByUser.delete(userId);
  requestsByUser.set(userId, timestamps);
}

function sweepExpired(now: number): void {
  if (now - lastSweepAt < SWEEP_INTERVAL_MS) return;
  lastSweepAt = now;
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  for (const [key, timestamps] of requestsByUser) {
    if (!timestamps.some((ts) => ts > windowStart)) {
      requestsByUser.delete(key);
    }
  }
}

function evictOverflow(): void {
  while (requestsByUser.size > PARSE_RATE_LIMIT_MAX_USERS) {
    const oldestKey = requestsByUser.keys().next().value;
    if (oldestKey === undefined) break;
    requestsByUser.delete(oldestKey);
  }
}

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
    storeTimestamps(userId, timestamps);
    sweepExpired(now);
    evictOverflow();
    const oldest = timestamps[0] ?? now;
    return {
      ok: false,
      retryAfter: Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000)),
    };
  }

  timestamps.push(now);
  storeTimestamps(userId, timestamps);
  sweepExpired(now);
  evictOverflow();
  return { ok: true };
}

export function resetParseRateLimit(): void {
  requestsByUser.clear();
  lastSweepAt = 0;
}

/** Exposed for tests/monitoring to verify idle keys are evicted. */
export function getTrackedParseRateLimitUsers(): number {
  return requestsByUser.size;
}
