// Client-side user API helpers for Thrive (Clerk user sync + cached profile lookup).
import { logger } from "./logger";

export interface UserData {
  clerkId: string;
  email: string;
  name?: string | null;
  age?: number | null;
  weight?: number | null;
  goals?: string | null;
  activityLevel?: string | null;
  height?: number | null;
  diet_preference?: string | null;
  targetCalories?: number | null;
  targetProtein?: number | null;
  targetCarbs?: number | null;
  targetFat?: number | null;
}

export async function createOrUpdateUser(userData: UserData) {
  try {
    const response = await fetch("/api/users", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      throw new Error("Failed to save user data");
    }

    const saved = await response.json();
    userDataCache.delete(userData.clerkId);
    return saved;
  } catch (error) {
    logger.warn("api", "Failed to save user data", error);
    throw error;
  }
}

// Request deduplication + short-lived response cache for user profile checks
// (UserCheck and DashboardHeader both read the same user during dashboard mount).
const userRequestCache = new Map<string, Promise<UserData | null>>();
const userDataCache = new Map<string, { ts: number; data: UserData }>();
const USER_DATA_CACHE_TTL_MS = 30_000;

export function invalidateUserDataCache(clerkId?: string): void {
  if (clerkId) {
    userDataCache.delete(clerkId);
  } else {
    userDataCache.clear();
  }
}

export async function getUserByClerkId(
  clerkId: string,
): Promise<UserData | null> {
  const cached = userDataCache.get(clerkId);
  if (cached && Date.now() - cached.ts < USER_DATA_CACHE_TTL_MS) {
    return cached.data;
  }

  if (userRequestCache.has(clerkId)) {
    return userRequestCache.get(clerkId)!;
  }

  const requestPromise = getUserByClerkIdInternal(clerkId);
  userRequestCache.set(clerkId, requestPromise);

  try {
    const result = await requestPromise;
    userRequestCache.delete(clerkId);
    if (result) {
      userDataCache.set(clerkId, { ts: Date.now(), data: result });
    }
    return result;
  } catch (error) {
    userRequestCache.delete(clerkId);
    throw error;
  }
}

async function getUserByClerkIdInternal(
  clerkId: string,
  retries = 3,
): Promise<UserData | null> {
  try {
    if (typeof window === "undefined") {
      logger.warn("api", "getUserByClerkId called on server side");
      return null;
    }

    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000);

        const response = await fetch(`/api/users?clerkId=${clerkId}`, {
          signal: controller.signal,
          headers: {
            "Cache-Control": "no-cache",
          },
        });

        clearTimeout(timeoutId);

        if (response.status === 404) {
          return null;
        }

        if (!response.ok) {
          const errorText = await response.text();

          if (
            response.status >= 400 &&
            response.status < 500 &&
            response.status !== 404
          ) {
            throw new Error(
              `Client error: ${response.status} ${response.statusText} - ${errorText}`,
            );
          }

          if (attempt === retries) {
            throw new Error(
              `Failed to fetch user after ${retries} attempts: ${response.status} ${response.statusText} - ${errorText}`,
            );
          }

          await new Promise((resolve) =>
            setTimeout(resolve, Math.pow(2, attempt) * 1000),
          );
          continue;
        }

        const data = await response.json();
        return data.exists ? data.user : null;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          if (attempt === retries) {
            throw new Error("Request timed out after multiple attempts");
          }
          continue;
        }

        if (attempt === retries) {
          throw error;
        }

        await new Promise((resolve) =>
          setTimeout(resolve, Math.pow(2, attempt) * 1000),
        );
      }
    }

    throw new Error("All retry attempts failed");
  } catch (error) {
    if (error instanceof TypeError && error.message.includes("fetch")) {
      throw new Error(
        "Network error: Unable to connect to the API. Please check your internet connection.",
      );
    }
    throw error;
  }
}
