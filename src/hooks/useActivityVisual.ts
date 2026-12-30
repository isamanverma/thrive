"use client";

import { useEffect, useState } from "react";

import { resolveExerciseActivityVisual } from "@/lib/exerciseActivitiesClient";

const visualCache = new Map<string, string | null>();
const inFlight = new Map<string, Promise<string | null>>();

function loadActivityVisual(
  activityId: string,
  cacheKey: string,
): Promise<string | null> {
  const cached = visualCache.get(cacheKey);
  if (cached !== undefined) return Promise.resolve(cached);
  const existing = inFlight.get(cacheKey);
  if (existing) return existing;
  const request = resolveExerciseActivityVisual(activityId)
    .then((dataUrl) => {
      if (dataUrl !== null) visualCache.set(cacheKey, dataUrl);
      return dataUrl;
    })
    .finally(() => {
      inFlight.delete(cacheKey);
    });
  inFlight.set(cacheKey, request);
  return request;
}

/** Lazily resolves a missing activity image (base64 data URL) once per log/title. */
export function useActivityVisual(input: {
  activityId: string;
  title?: string;
  visualDataUrl?: string | null;
}): string | null {
  const { activityId, title = "", visualDataUrl } = input;
  const cacheKey = `${activityId}:${title}`;
  const known = visualDataUrl ?? null;
  const [resolved, setResolved] = useState<{
    key: string;
    dataUrl: string | null;
  } | null>(null);

  useEffect(() => {
    if (known) {
      visualCache.set(cacheKey, known);
      return;
    }
    if (visualCache.get(cacheKey) !== undefined) return;
    let cancelled = false;
    void loadActivityVisual(activityId, cacheKey).then((dataUrl) => {
      if (cancelled) return;
      setResolved({ key: cacheKey, dataUrl });
    });
    return () => {
      cancelled = true;
    };
  }, [activityId, cacheKey, known]);

  if (known) return known;
  const cached = visualCache.get(cacheKey);
  if (cached !== undefined) return cached;
  return resolved?.key === cacheKey ? resolved.dataUrl : null;
}
