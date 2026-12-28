import { logAppEvent } from "@/lib/appLogs";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { computeTargets, resolveEffectiveWeight } from "@/lib/nutritionTargets";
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
  targetCalories: number | null;
  targetProtein: number | null;
  targetCarbs: number | null;
  targetFat: number | null;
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
    targetCalories: user.targetCalories ?? null,
    targetProtein: user.targetProtein ?? null,
    targetCarbs: user.targetCarbs ?? null,
    targetFat: user.targetFat ?? null,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function getLatestWeight(userId: string): Promise<number | null> {
  const latest = await prisma.progress.findFirst({
    where: { userId, weight: { not: null } },
    orderBy: [{ date: "desc" }, { id: "desc" }],
    select: { weight: true },
  });
  return typeof latest?.weight === "number" && Number.isFinite(latest.weight)
    ? latest.weight
    : null;
}

function buildTargetsResponse(user: UserRecord, latestWeight: number | null) {
  const effectiveWeight = resolveEffectiveWeight(user.weight, latestWeight);
  return {
    targets: computeTargets({
      ...user,
      weight: effectiveWeight ?? user.weight,
    }),
    latestWeight,
    effectiveWeight,
  };
}

export async function GET() {
  const { userId: clerkId } = await auth();
  if (!clerkId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const user = await ensureUserForClerk(clerkId);
    const latestWeight = await getLatestWeight(user.id);
    return NextResponse.json({
      user: serializeUser(user),
      ...buildTargetsResponse(user, latestWeight),
    });
  } catch (error) {
    logAppEvent({
      level: "error",
      event: "user.load_failed",
      scope: "api/user",
      message: "GET failed",
      error,
      route: "/api/user",
      method: "GET",
      statusCode: 500,
    });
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

    const changedFields = Object.keys(data);
    const updated =
      changedFields.length > 0
        ? await prisma.user.update({ where: { id: user.id }, data })
        : user;
    if (changedFields.length > 0) {
      await invalidateUserCache(user.id);
      logAppEvent({
        level: "info",
        event: "profile.updated",
        scope: "api/user",
        message: "Profile updated",
        userId: user.id,
        route: "/api/user",
        method: "PATCH",
        statusCode: 200,
        context: {
          fields: changedFields.join(","),
          fieldCount: changedFields.length,
        },
      });
    }

    const latestWeight = await getLatestWeight(updated.id);
    return NextResponse.json({
      user: serializeUser(updated),
      ...buildTargetsResponse(updated, latestWeight),
    });
  } catch (error) {
    logAppEvent({
      level: "error",
      event: "user.update_failed",
      scope: "api/user",
      message: "PATCH failed",
      error,
      route: "/api/user",
      method: "PATCH",
      statusCode: 500,
    });
    return NextResponse.json(
      { error: "Failed to save profile" },
      { status: 500 },
    );
  }
}
