import type {
  ExerciseDetail,
  ExerciseLibraryResponse,
  ExerciseSearchParams,
} from "./exerciseTypes";

export type { ExerciseDetail, ExerciseLibraryResponse, ExerciseSearchParams };

const detailCache = new Map<string, ExerciseDetail>();

async function safeJson(res: Response): Promise<unknown> {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function errorMessage(payload: unknown, fallback: string): string {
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

export async function fetchExerciseLibrary(
  params: ExerciseSearchParams & { signal?: AbortSignal } = {},
): Promise<ExerciseLibraryResponse> {
  const search = new URLSearchParams();
  if (params.q?.trim()) search.set("q", params.q.trim());
  if (params.bodyPart) search.set("bodyPart", params.bodyPart);
  if (params.equipment) search.set("equipment", params.equipment);
  if (params.target) search.set("target", params.target);
  if (params.limit !== undefined) search.set("limit", String(params.limit));
  if (params.offset !== undefined) search.set("offset", String(params.offset));

  const query = search.toString();
  const res = await fetch(`/api/exercises${query ? `?${query}` : ""}`, {
    signal: params.signal,
  });
  const payload = await safeJson(res);
  if (!res.ok) {
    throw new Error(errorMessage(payload, "Failed to load exercise library"));
  }
  return payload as ExerciseLibraryResponse;
}

/** Synchronous detail lookup for instant sheet re-opens. */
export function peekExerciseDetail(id: string): ExerciseDetail | null {
  return detailCache.get(id) ?? null;
}

export async function fetchExerciseDetail(
  id: string,
  options?: { signal?: AbortSignal },
): Promise<ExerciseDetail> {
  const cached = detailCache.get(id);
  if (cached) return cached;
  const res = await fetch(`/api/exercises/${encodeURIComponent(id)}`, {
    signal: options?.signal,
  });
  const payload = await safeJson(res);
  if (!res.ok) {
    throw new Error(errorMessage(payload, "Failed to load exercise"));
  }
  const record = payload as { exercise?: ExerciseDetail };
  if (!record.exercise) {
    throw new Error("Invalid exercise response");
  }
  detailCache.set(id, record.exercise);
  return record.exercise;
}
