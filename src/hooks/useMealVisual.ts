"use client";

import { useEffect, useState } from "react";

const VISUAL_TTL_MS = 30 * 60 * 1000;

const visualCache = new Map<string, { ts: number; url: string | null }>();
const visualInFlight = new Map<string, Promise<string | null>>();

function getCachedVisual(entryId: string): string | null | undefined {
  const cached = visualCache.get(entryId);
  if (!cached) return undefined;
  if (Date.now() - cached.ts >= VISUAL_TTL_MS) {
    visualCache.delete(entryId);
    return undefined;
  }
  return cached.url;
}

async function requestMealVisual(entryId: string): Promise<string | null> {
  const cached = getCachedVisual(entryId);
  if (cached !== undefined) return cached;

  const existing = visualInFlight.get(entryId);
  if (existing) return existing;

  const request = (async () => {
    try {
      const response = await fetch(
        `/api/meals/${encodeURIComponent(entryId)}/visual`,
        { method: "POST" },
      );
      if (!response.ok) return null;
      const payload = (await response.json()) as { visualUrl?: unknown };
      const url =
        typeof payload.visualUrl === "string" && payload.visualUrl
          ? payload.visualUrl
          : null;
      visualCache.set(entryId, { ts: Date.now(), url });
      return url;
    } catch {
      return null;
    } finally {
      visualInFlight.delete(entryId);
    }
  })();

  visualInFlight.set(entryId, request);
  return request;
}

/**
 * Lazily resolves a missing meal photo via POST /api/meals/[id]/visual.
 * Shared by dashboard cards, meal-plan card art, and composer preview.
 */
export function useMealVisual(input: {
  entryId?: string | null;
  visualUrl?: string | null;
}): string | null {
  const entryId = input.entryId ?? null;
  const knownUrl = input.visualUrl ?? null;
  const [fetched, setFetched] = useState<{
    entryId: string;
    url: string | null;
  } | null>(null);

  useEffect(() => {
    if (knownUrl || !entryId) return;
    if (getCachedVisual(entryId) !== undefined) return;
    let cancelled = false;
    void requestMealVisual(entryId).then((url) => {
      if (!cancelled) setFetched({ entryId, url });
    });
    return () => {
      cancelled = true;
    };
  }, [entryId, knownUrl]);

  if (knownUrl) return knownUrl;
  if (!entryId) return null;
  const cached = getCachedVisual(entryId);
  if (cached !== undefined) return cached;
  return fetched?.entryId === entryId ? fetched.url : null;
}
