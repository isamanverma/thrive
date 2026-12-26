// This file contains only server-side functions that use Prisma directly
// Import this only in API routes, never in client-side components

import {
  DatabaseCircuitBreaker,
  isDatabaseConfigured,
  updateDatabaseStatus,
} from "./database-status";

import { PrismaClient } from "../generated/prisma";
import { UserData } from "./api";
import { logger } from "./logger";

// Create a global instance to avoid multiple connections in development
declare global {
  var prisma: PrismaClient | undefined;
}

export const prisma =
  globalThis.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error"] : [],
    datasources: {
      db: {
        url: process.env.DATABASE_URL,
      },
    },
  });

if (process.env.NODE_ENV !== "production") {
  globalThis.prisma = prisma;
}

const circuitBreaker = DatabaseCircuitBreaker.getInstance();

// Database connection health check with retry logic
export async function checkDatabaseConnection(
  retries = 2,
  timeoutMs = 5000,
): Promise<boolean> {
  // Check if database is configured
  if (!isDatabaseConfigured()) {
    logger.error("db", "DATABASE_URL is not configured");
    return false;
  }

  // Check circuit breaker state
  if (!circuitBreaker.canExecute()) {
    logger.warn("db", "Circuit breaker open; skipping connection check");
    return false;
  }

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      // Run health query with a short timeout so requests don't block for long when DB is unreachable.
      const queryPromise = prisma.$queryRaw`SELECT 1`;
      await Promise.race([
        queryPromise,
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error("DB check timed out")), timeoutMs),
        ),
      ]);

      circuitBreaker.onSuccess();
      updateDatabaseStatus(true);
      return true;
    } catch (error) {
      logger.warn("db", `Connection attempt ${attempt} failed`, error);

      if (attempt === retries) {
        circuitBreaker.onFailure();
        updateDatabaseStatus(false);
        return false;
      }

      // Short fixed wait before retrying
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
  return false;
}

// Helper function to handle database operations with retry logic
export async function withDatabaseRetry<T>(
  operation: () => Promise<T>,
  retries = 3,
): Promise<T> {
  // Check circuit breaker state
  if (!circuitBreaker.canExecute()) {
    throw new Error(
      "Database service is temporarily unavailable (circuit breaker open)",
    );
  }

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const result = await operation();
      circuitBreaker.onSuccess();
      updateDatabaseStatus(true);
      return result;
    } catch (error: unknown) {
      // Check if it's a connection error
      const isConnectionError =
        (error as { code?: string })?.code === "P1001" || // Can't reach database server
        (error as { code?: string })?.code === "P1017" || // Server has closed the connection
        (error as { message?: string })?.message?.includes("connection") ||
        (error as { message?: string })?.message?.includes("timeout") ||
        (error as { message?: string })?.message?.includes("ECONNREFUSED") ||
        (error as { message?: string })?.message?.includes("ETIMEDOUT");

      if (!isConnectionError || attempt === retries) {
        if (isConnectionError) {
          circuitBreaker.onFailure();
          updateDatabaseStatus(false);
        }
        throw error;
      }

      logger.warn("db", `Operation attempt ${attempt} failed; retrying`, error);

      // Wait before retrying (exponential backoff)
      await new Promise((resolve) =>
        setTimeout(resolve, Math.pow(2, attempt) * 1000),
      );
    }
  }
  throw new Error("All retry attempts failed");
}

// Function to create or update user (for server-side use only)
export async function createOrUpdateUserServer(userData: UserData) {
  const { clerkId, email, ...profile } = userData;
  return withDatabaseRetry(async () => {
    try {
      // Atomic upsert avoids find-then-create races on first sync/onboarding.
      return await prisma.user.upsert({
        where: { clerkId },
        update: { email, ...profile, updatedAt: new Date() },
        create: { clerkId, email, ...profile },
      });
    } catch (error) {
      logger.error("db", "Failed to create or update user", error);
      throw error;
    }
  });
}

// Function to get user by Clerk ID (for server-side use only)
export async function getUserByClerkIdServer(clerkId: string) {
  return withDatabaseRetry(async () => {
    try {
      const user = await prisma.user.findUnique({
        where: { clerkId },
      });
      return user;
    } catch (error) {
      logger.error("db", "Failed to fetch user", error);
      throw error;
    }
  });
}
