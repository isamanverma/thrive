import { invalidateExercisePlansClientCache } from "./exercisePlansClient";
import { invalidateProgressCache } from "./progressClient";
import type {
  ActivityIntensity,
  ExerciseActivityPatch,
  ExerciseActivityView,
} from "./exerciseActivities";

export interface CreateExerciseActivityInput {
  date: string;
  title: string;
  durationMinutes: number;
  intensity?: ActivityIntensity | null;
  replacesPlan: boolean;
}

async function safeJson(res: Response): Promise<unknown> {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function extractError(payload: unknown, fallback: string): string {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "error" in payload &&
    typeof (payload as { error?: unknown }).error === "string"
  ) {
    return (payload as { error: string }).error;
  }
  return fallback;
}

function invalidateRelatedCaches(): void {
  invalidateExercisePlansClientCache();
  invalidateProgressCache();
}

export async function fetchExerciseActivities(options: {
  date?: string;
  from?: string;
  to?: string;
}): Promise<ExerciseActivityView[]> {
  const params = new URLSearchParams();
  if (options.date) params.set("date", options.date);
  if (options.from) params.set("from", options.from);
  if (options.to) params.set("to", options.to);
  const query = params.toString();
  const res = await fetch(
    `/api/exercise-activities${query ? `?${query}` : ""}`,
  );
  const payload = await safeJson(res);
  if (!res.ok) {
    throw new Error(extractError(payload, "Failed to load activities"));
  }
  if (
    typeof payload === "object" &&
    payload !== null &&
    "activities" in payload &&
    Array.isArray((payload as { activities?: unknown }).activities)
  ) {
    return (payload as { activities: ExerciseActivityView[] }).activities;
  }
  return [];
}

export async function createExerciseActivity(
  input: CreateExerciseActivityInput,
): Promise<ExerciseActivityView> {
  const res = await fetch("/api/exercise-activities", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const payload = await safeJson(res);
  if (!res.ok) {
    throw new Error(extractError(payload, "Failed to log activity"));
  }
  invalidateRelatedCaches();
  if (
    typeof payload === "object" &&
    payload !== null &&
    "activity" in payload
  ) {
    return (payload as { activity: ExerciseActivityView }).activity;
  }
  throw new Error("Unexpected response while logging activity");
}

export async function updateExerciseActivity(
  id: string,
  patch: ExerciseActivityPatch,
): Promise<ExerciseActivityView> {
  const res = await fetch(`/api/exercise-activities/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });
  const payload = await safeJson(res);
  if (!res.ok) {
    throw new Error(extractError(payload, "Failed to update activity"));
  }
  invalidateRelatedCaches();
  if (
    typeof payload === "object" &&
    payload !== null &&
    "activity" in payload
  ) {
    return (payload as { activity: ExerciseActivityView }).activity;
  }
  throw new Error("Unexpected response while updating activity");
}

export async function deleteExerciseActivity(id: string): Promise<void> {
  const res = await fetch(`/api/exercise-activities/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    const payload = await safeJson(res);
    throw new Error(extractError(payload, "Failed to delete activity"));
  }
  invalidateRelatedCaches();
}

export async function resolveExerciseActivityVisual(
  id: string,
): Promise<string | null> {
  try {
    const res = await fetch(
      `/api/exercise-activities/${encodeURIComponent(id)}/visual`,
      { method: "POST" },
    );
    if (!res.ok) return null;
    const payload = (await res.json()) as { visualDataUrl?: unknown };
    return typeof payload.visualDataUrl === "string" &&
      payload.visualDataUrl
      ? payload.visualDataUrl
      : null;
  } catch {
    return null;
  }
}
