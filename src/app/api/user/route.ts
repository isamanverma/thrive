import { logger } from "@/lib/logger";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { computeTargets } from "@/lib/nutritionTargets";
import { parseProfileUpdate } from "@/lib/profileValidation";
import { invalidateUserCache } from "@/lib/redis";
import { ensureUserForClerk } from "@/lib/userAccount";

interface UserRecord {
  id: string;
  clerkId: string;
  email: string;
  name: string | null;
  age: number | null;
  weight: number | null;
  goals: string | null;
  sex: string | null;
  createdAt: Date;
  updatedAt: Date;
  activityLevel: string | null;
  height: number | null;
  diet_preference: string | null;
}

function serializeUser(user: UserRecord) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    age: user.age,
    weight: user.weight,
    height: user.height,
    sex: user.sex,
    activityLevel: user.activityLevel,
    goals: user.goals,
    diet_preference: user.diet_preference,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function GET() {
  const { userId: clerkId } = await auth();
  if (!clerkId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const user = await ensureUserForClerk(clerkId);
    return NextResponse.json({
      user: serializeUser(user),
      targets: computeTargets(user),
    });
  } catch (error) {
    logger.error("api/user", "GET failed", error);
    return NextResponse.json(
      { error: "Failed to load profile" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  const { userId: clerkId } = await auth();
  if (!clerkId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
  if (!isRecord(body)) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  try {
    const user = await ensureUserForClerk(clerkId);
    const { data, errors } = parseProfileUpdate(body, {
      currentEmail: user.email,
    });

    if (errors.length > 0) {
      return NextResponse.json(
        { error: errors[0], errors },
        { status: 400 },
      );
    }

    const updated =
      Object.keys(data).length > 0
        ? await prisma.user.update({ where: { id: user.id }, data })
        : user;
    if (Object.keys(data).length > 0) {
      await invalidateUserCache(user.id);
    }

    return NextResponse.json({
      user: serializeUser(updated),
      targets: computeTargets(updated),
    });
  } catch (error) {
    logger.error("api/user", "PATCH failed", error);
    return NextResponse.json(
      { error: "Failed to save profile" },
      { status: 500 },
    );
  }
}
