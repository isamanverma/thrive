import { NextRequest, NextResponse } from "next/server";

import {
  DEFAULT_EXERCISE_PAGE_SIZE,
  MAX_EXERCISE_PAGE_SIZE,
  searchExerciseLibrary,
} from "@/lib/exerciseCatalog";
import { logAppEvent } from "@/lib/appLogs";

export const dynamic = "force-dynamic";

function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

function parseNonNegativeInt(
  value: string | null,
  fallback: number,
): number | null {
  if (value === null || value === "") return fallback;
  if (!/^\d+$/.test(value)) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const q = url.searchParams.get("q") ?? undefined;
    const bodyPart = url.searchParams.get("bodyPart") ?? undefined;
    const equipment = url.searchParams.get("equipment") ?? undefined;
    const target = url.searchParams.get("target") ?? undefined;
    if ((q?.length ?? 0) > 100) {
      return jsonError("q must be 100 characters or fewer", 400);
    }
    for (const [name, value] of [
      ["bodyPart", bodyPart],
      ["equipment", equipment],
      ["target", target],
    ] as const) {
      if ((value?.length ?? 0) > 80) {
        return jsonError(`${name} must be 80 characters or fewer`, 400);
      }
    }

    const limit = parseNonNegativeInt(
      url.searchParams.get("limit"),
      DEFAULT_EXERCISE_PAGE_SIZE,
    );
    if (limit === null || limit < 1 || limit > MAX_EXERCISE_PAGE_SIZE) {
      return jsonError(
        `limit must be an integer between 1 and ${MAX_EXERCISE_PAGE_SIZE}`,
        400,
      );
    }
    const offset = parseNonNegativeInt(url.searchParams.get("offset"), 0);
    if (offset === null) {
      return jsonError("offset must be a non-negative integer", 400);
    }

    const data = searchExerciseLibrary({
      q,
      bodyPart,
      equipment,
      target,
      limit,
      offset,
    });
    return NextResponse.json(data, {
      headers: { "Cache-Control": "public, max-age=300" },
    });
  } catch (error) {
    logAppEvent({
      level: "error",
      event: "exercises.load_failed",
      scope: "api/exercises",
      message: "GET failed",
      error,
      route: "/api/exercises",
      method: "GET",
      statusCode: 500,
    });
    return jsonError("Failed to load exercise library", 500);
  }
}
