import { Redis } from "@upstash/redis";

const OPERATION_TIMEOUT_MS = Math.max(
  100,
  Number(process.env.REDIS_TIMEOUT_MS) || 750,
);
const RETRY_COOLDOWN_MS = Math.max(
  1000,
  Number(process.env.REDIS_RETRY_COOLDOWN_MS) || 60_000,
);

function getConfiguredUrl(): string | null {
  if (process.env.REDIS_DISABLED === "true") return null;
  const raw = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!raw || !token) return null;

  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    return raw;
  } catch {
    return null;
  }
}

function createRedisClient(): Redis | null {
  const url = getConfiguredUrl();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;

  try {
    return new Redis({
      url,
      token,
      // Upstash defaults to 5 retries with backoff, which turns an unreachable
      // host into multi-second hangs. Fail fast and let the circuit breaker handle it.
      retry: false,
      signal: () =>
        typeof AbortSignal !== "undefined" && "timeout" in AbortSignal
          ? AbortSignal.timeout(OPERATION_TIMEOUT_MS)
          : new AbortController().signal,
    });
  } catch (error) {
    console.warn("Redis client init failed; caching disabled:", messageOf(error));
    return null;
  }
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export const redis = createRedisClient();

let circuitOpenUntil = 0;
let lastFailureLogAt = 0;

export function isRedisAvailable(): boolean {
  return Boolean(redis) && Date.now() >= circuitOpenUntil;
}

function recordFailure(error: unknown): void {
  circuitOpenUntil = Date.now() + RETRY_COOLDOWN_MS;
  const now = Date.now();
  if (now - lastFailureLogAt > 30_000) {
    lastFailureLogAt = now;
    console.warn(
      `Redis unavailable; bypassing cache for ${Math.round(RETRY_COOLDOWN_MS / 1000)}s:`,
      messageOf(error),
    );
  }
}

function recordSuccess(): void {
  circuitOpenUntil = 0;
}

async function withTimeout<T>(promise: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error("Redis operation timed out")),
          OPERATION_TIMEOUT_MS,
        );
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  if (!redis || !isRedisAvailable()) return null;
  try {
    const value = await withTimeout(redis.get<T>(key));
    recordSuccess();
    return value ?? null;
  } catch (error) {
    recordFailure(error);
    return null;
  }
}

export async function cacheSet(
  key: string,
  value: unknown,
  options?: { ex?: number },
): Promise<void> {
  if (!redis || !isRedisAvailable()) return;
  try {
    const setOptions: { ex: number } | undefined =
      typeof options?.ex === "number" ? { ex: options.ex } : undefined;
    await withTimeout(
      redis.set(key, value as Parameters<Redis["set"]>[1], setOptions),
    );
    recordSuccess();
  } catch (error) {
    recordFailure(error);
  }
}

export async function getUserCacheVersion(userId: string): Promise<number> {
  if (!redis || !isRedisAvailable()) return 0;
  try {
    const version = await withTimeout(
      redis.get<number>(`cache_version:${userId}`),
    );
    recordSuccess();
    return version || 0;
  } catch (error) {
    recordFailure(error);
    return 0;
  }
}

export async function invalidateUserCache(userId: string): Promise<void> {
  if (!redis || !isRedisAvailable()) return;
  try {
    await withTimeout(redis.incr(`cache_version:${userId}`));
    recordSuccess();
  } catch (error) {
    recordFailure(error);
  }
}
