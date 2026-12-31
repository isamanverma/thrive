const RATE_LIMIT_MAX = 20;
const RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000;
const MAX_USERS = 10_000;

const requestsByUser = new Map<string, number[]>();

export interface MiuRateLimitResult {
  ok: boolean;
  retryAfter?: number;
}

/** Simple in-memory sliding-window limiter for miu Q&A (per instance). */
export function checkMiuAskRateLimit(userId: string): MiuRateLimitResult {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const timestamps = (requestsByUser.get(userId) ?? []).filter(
    (ts) => ts > windowStart,
  );
  if (timestamps.length >= RATE_LIMIT_MAX) {
    requestsByUser.delete(userId);
    requestsByUser.set(userId, timestamps);
    const oldest = timestamps[0] ?? now;
    return {
      ok: false,
      retryAfter: Math.max(
        1,
        Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000),
      ),
    };
  }
  timestamps.push(now);
  requestsByUser.delete(userId);
  requestsByUser.set(userId, timestamps);
  while (requestsByUser.size > MAX_USERS) {
    const oldestKey = requestsByUser.keys().next().value;
    if (oldestKey === undefined) break;
    requestsByUser.delete(oldestKey);
  }
  return { ok: true };
}

export function resetMiuAskRateLimit(): void {
  requestsByUser.clear();
}
