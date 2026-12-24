import { Redis } from "@upstash/redis";

const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

export const redis =
  redisUrl && redisToken
    ? new Redis({
        url: redisUrl,
        token: redisToken,
      })
    : null;

/**
 * Helper to invalidate user-specific caches.
 * Since Upstash does not support wildcards in DEL, we can store a "cache version" for each user
 * and append it to their cache keys, or use a set of keys.
 * A simpler approach is to bump a version integer in Redis for the user.
 */
export async function getUserCacheVersion(userId: string): Promise<number> {
  if (!redis) return 0;
  try {
    const version = await redis.get<number>(`cache_version:${userId}`);
    return version || 0;
  } catch (error) {
    console.error("Redis getUserCacheVersion error:", error);
    return 0;
  }
}

export async function invalidateUserCache(userId: string): Promise<void> {
  if (!redis) return;
  try {
    await redis.incr(`cache_version:${userId}`);
  } catch (error) {
    console.error("Redis invalidateUserCache error:", error);
  }
}
