import { NextRequest, NextResponse } from "next/server";
import {
  checkDatabaseConnection,
  createOrUpdateUserServer,
  getUserByClerkIdServer,
} from "@/lib/prisma";
import { UserData } from "@/lib/api";
import { logger } from "@/lib/logger";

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

export async function POST(request: NextRequest) {
  try {
    const userData: UserData = await request.json();

    if (!userData.clerkId || !userData.email) {
      return NextResponse.json(
        { error: "Missing required fields: clerkId and email" },
        { status: 400 },
      );
    }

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
      return NextResponse.json(savedUser, { status: 200 });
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
    const { searchParams } = new URL(request.url);
    const clerkId = searchParams.get("clerkId");

    if (!clerkId) {
      return NextResponse.json(
        { error: "Missing clerkId parameter" },
        { status: 400 },
      );
    }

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

    return NextResponse.json({ exists: true, user }, { status: 200 });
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
