import { NextRequest, NextResponse } from "next/server";

import { logAppEvent } from "@/lib/appLogs";
import {
  EXERCISE_ID_PATTERN,
  getExerciseById,
} from "@/lib/exerciseCatalog";
import { EXERCISE_MEDIA_ATTRIBUTION } from "@/lib/exerciseTypes";

export const dynamic = "force-dynamic";

function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    if (!id || !EXERCISE_ID_PATTERN.test(id)) {
      return jsonError("Exercise id must be 4 digits", 400);
    }
    const exercise = getExerciseById(id);
    if (!exercise) return jsonError("Exercise not found", 404);
    return NextResponse.json(
      { exercise, attribution: EXERCISE_MEDIA_ATTRIBUTION },
      { headers: { "Cache-Control": "public, max-age=3600" } },
    );
  } catch (error) {
    logAppEvent({
      level: "error",
      event: "exercise.load_failed",
      scope: "api/exercises/[id]",
      message: "GET failed",
      error,
      route: "/api/exercises/[id]",
      method: "GET",
      statusCode: 500,
    });
    return jsonError("Failed to load exercise", 500);
  }
}
