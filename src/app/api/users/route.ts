import { NextRequest, NextResponse, after } from "next/server";
import { auth } from "@clerk/nextjs/server";
import {
  checkDatabaseConnection,
  createOrUpdateUserServer,
  getUserByClerkIdServer,
} from "@/lib/prisma";
import { UserData } from "@/lib/api";
import { logger } from "@/lib/logger";
import { sendWelcomeEmail } from "@/lib/email";
import { parseProfileUpdate } from "@/lib/profileValidation";
import { notifyWelcome } from "@/lib/notificationTriggers";
import { invalidateUserCache } from "@/lib/redis";
import { resolveClerkPrimaryEmail } from "@/lib/userAccount";

interface StoredUser {
  clerkId: string;
  email: string;
  name: string | null;
  age: number | null;
  weight: number | null;
  height: number | null;
  sex: string | null;
  activityLevel: string | null;
  goals: string | null;
  diet_preference: string | null;
}

function serializeUser(user: StoredUser) {
  return {
    clerkId: user.clerkId,
    email: user.email,
    name: user.name,
    age: user.age,
    weight: user.weight,
    height: user.height,
    sex: user.sex,
    activityLevel: user.activityLevel,
    goals: user.goals,
    diet_preference: user.diet_preference,
  };
}

function isDatabaseUnavailable(error: unknown): boolean {
  const e = error as { code?: string; message?: string };
  return (
    e?.code === "P1001" ||
    e?.code === "P1017" ||
    Boolean(e?.message?.includes("connection")) ||
    Boolean(e?.message?.includes("timeout")) ||
    Boolean(e?.message?.includes("ECONNREFUSED")) ||
    Boolean(e?.message?.includes("ETIMEDOUT"))
  );
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const raw: unknown = await request.json().catch(() => null);
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }
    const body = raw as Record<string, unknown>;
    if (
      body.clerkId !== undefined &&
      body.clerkId !== null &&
      body.clerkId !== userId
    ) {
      return NextResponse.json(
        { error: "Cannot modify another user" },
        { status: 403 },
      );
    }

    const { data, errors } = parseProfileUpdate(body);
    if (errors.length > 0) {
      return NextResponse.json(
        { error: errors[0], errors },
        { status: 400 },
      );
    }

    const bodyEmail =
      typeof body.email === "string" ? body.email.trim() : "";
    const canonicalEmail =
      (await resolveClerkPrimaryEmail(userId)) || bodyEmail;
    if (!canonicalEmail || !isValidEmail(canonicalEmail)) {
      return NextResponse.json({ error: "email is required" }, { status: 400 });
    }

    const userData: UserData = {
      ...data,
      clerkId: userId,
      email: canonicalEmail,
    };

    const isDbConnected = await checkDatabaseConnection();
    if (!isDbConnected) {
      logger.warn("api/users", "Database unavailable; returning fallback user");
      return NextResponse.json(
        { fallback: true, user: userData },
        { status: 200 },
      );
    }

    try {
      const savedUser = await createOrUpdateUserServer(userData);
      await invalidateUserCache(savedUser.id);
      await notifyWelcome(savedUser.id);
      const dispatchWelcomeEmail = async (): Promise<void> => {
        await sendWelcomeEmail({
          userId: savedUser.id,
          to: savedUser.email,
          name: savedUser.name,
        }).catch((error) => {
          logger.warn("api/users", "Welcome email dispatch failed", error);
        });
      };
      try {
        after(dispatchWelcomeEmail);
      } catch {
        void dispatchWelcomeEmail();
      }
      return NextResponse.json(serializeUser(savedUser), { status: 200 });
    } catch (dbError) {
      if (isDatabaseUnavailable(dbError)) {
        logger.warn("api/users", "Save failed; returning fallback user", dbError);
        return NextResponse.json(
          { fallback: true, user: userData },
          { status: 200 },
        );
      }
      throw dbError;
    }
  } catch (error) {
    if (isDatabaseUnavailable(error)) {
      logger.warn("api/users", "Database unavailable during save", error);
      return NextResponse.json(
        { error: "Database temporarily unavailable" },
        { status: 503 },
      );
    }
    logger.error("api/users", "Failed to save user", error);
    return NextResponse.json(
      {
        error: "Failed to save user data",
        details:
          process.env.NODE_ENV === "development"
            ? error instanceof Error
              ? error.message
              : "Unknown error"
            : undefined,
      },
      { status: 500 },
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { searchParams } = new URL(request.url);
    const requestedClerkId = searchParams.get("clerkId");
    if (requestedClerkId && requestedClerkId !== userId) {
      return NextResponse.json(
        { error: "Cannot read another user" },
        { status: 403 },
      );
    }
    const clerkId = userId;

    const isDbConnected = await checkDatabaseConnection();
    if (!isDbConnected) {
      logger.warn("api/users", "Database unavailable; returning fallback user");
      return NextResponse.json(
        {
          exists: true,
          fallback: true,
          user: { clerkId, email: "", name: "" },
        },
        { status: 200 },
      );
    }

    const user = await getUserByClerkIdServer(clerkId);
    if (!user) {
      return NextResponse.json({ exists: false }, { status: 404 });
    }

    return NextResponse.json(
      { exists: true, user: serializeUser(user) },
      { status: 200 },
    );
  } catch (error) {
    if (isDatabaseUnavailable(error)) {
      logger.warn("api/users", "Database unavailable during lookup", error);
      return NextResponse.json(
        { error: "Database temporarily unavailable" },
        { status: 503 },
      );
    }
    logger.error("api/users", "Failed to fetch user", error);
    return NextResponse.json(
      {
        error: "Failed to fetch user data",
        details:
          process.env.NODE_ENV === "development"
            ? error instanceof Error
              ? error.message
              : "Unknown error"
            : undefined,
      },
      { status: 500 },
    );
  }
}
