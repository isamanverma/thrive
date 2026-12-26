import type {
  ProgressEntryView,
  ProgressOverview,
} from "./progress";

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

export async function fetchProgressOverview(
  dateKey: string,
  days = 56,
): Promise<ProgressOverview> {
  const params = new URLSearchParams({
    date: dateKey,
    days: String(days),
  });
  const res = await fetch(`/api/progress?${params.toString()}`);
  const payload = await safeJson(res);
  if (!res.ok) {
    throw new Error(extractError(payload, "Failed to load progress"));
  }
  return payload as ProgressOverview;
}

export async function logWeightEntry(input: {
  date: string;
  weight: number;
  notes?: string | null;
}): Promise<ProgressEntryView> {
  const res = await fetch("/api/progress", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const payload = await safeJson(res);
  if (!res.ok) {
    throw new Error(extractError(payload, "Failed to save weight entry"));
  }
  if (
    typeof payload === "object" &&
    payload !== null &&
    "entry" in payload
  ) {
    return (payload as { entry: ProgressEntryView }).entry;
  }
  return payload as ProgressEntryView;
}

export async function updateWeightEntry(
  id: string,
  patch: { date?: string; weight?: number; notes?: string | null },
): Promise<ProgressEntryView> {
  const res = await fetch(`/api/progress/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });
  const payload = await safeJson(res);
  if (!res.ok) {
    throw new Error(extractError(payload, "Failed to update weight entry"));
  }
  if (
    typeof payload === "object" &&
    payload !== null &&
    "entry" in payload
  ) {
    return (payload as { entry: ProgressEntryView }).entry;
  }
  return payload as ProgressEntryView;
}

export async function deleteWeightEntry(id: string): Promise<void> {
  const res = await fetch(`/api/progress/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  const payload = await safeJson(res);
  if (!res.ok) {
    throw new Error(extractError(payload, "Failed to delete weight entry"));
  }
}
