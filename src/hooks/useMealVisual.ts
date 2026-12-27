"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const VISUAL_TTL_MS = 30 * 60 * 1000;

const visualCache = new Map<string, { ts: number; url: string | null }>();

function getCachedVisual(entryId: string): string | null | undefined {
  const cached = visualCache.get(entryId);
  if (!cached) return undefined;
  if (Date.now() - cached.ts >= VISUAL_TTL_MS) {
    visualCache.delete(entryId);
    return undefined;
  }
  return cached.url;
}

async function resolveEntryVisual(entryId: string): Promise<string | null> {
  const cached = getCachedVisual(entryId);
  if (cached !== undefined) return cached;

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
  }
}

async function requestAlternativeVisual(
  entryId: string,
  excludeUrls: string[],
  persist: boolean,
): Promise<string | null> {
  try {
    const response = await fetch(
      `/api/meals/${encodeURIComponent(entryId)}/visual`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh: true, excludeUrls, persist }),
      },
    );
    if (!response.ok) return null;
    const payload = (await response.json()) as {
      visualUrl?: unknown;
      refreshed?: unknown;
    };
    if (payload.refreshed === false) return null;
    const url =
      typeof payload.visualUrl === "string" && payload.visualUrl
        ? payload.visualUrl
        : null;
    if (!url) return null;
    if (persist) visualCache.set(entryId, { ts: Date.now(), url });
    return url;
  } catch {
    return null;
  }
}

export interface MealVisualController {
  visualUrl: string | null;
  isRefreshing: boolean;
  /** Fetch a different image, excluding every image already seen for this entry. */
  refresh: (options?: { persist?: boolean }) => Promise<string | null>;
}

/**
 * Lazily resolves a missing meal photo via POST /api/meals/[id]/visual and
 * exposes a refresh action for swapping out an unappetizing result.
 */
export function useMealVisual(input: {
  entryId?: string | null;
  visualUrl?: string | null;
}): MealVisualController {
  const entryId = input.entryId ?? null;
  const knownUrl = input.visualUrl ?? null;
  const [fetched, setFetched] = useState<{
    entryId: string;
    url: string | null;
  } | null>(null);
  const [refreshed, setRefreshed] = useState<{
    entryId: string;
    url: string;
  } | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const seenRef = useRef<Map<string, Set<string>>>(new Map());

  const rememberUrl = useCallback((id: string, url: string | null) => {
    if (!url) return;
    let seen = seenRef.current.get(id);
    if (!seen) {
      seen = new Set();
      seenRef.current.set(id, seen);
    }
    seen.add(url);
  }, []);

  useEffect(() => {
    if (entryId && knownUrl) rememberUrl(entryId, knownUrl);
  }, [entryId, knownUrl, rememberUrl]);

  useEffect(() => {
    setRefreshed(null);
  }, [entryId]);

  useEffect(() => {
    if (knownUrl || !entryId) return;
    if (getCachedVisual(entryId) !== undefined) return;
    let cancelled = false;
    void resolveEntryVisual(entryId).then((url) => {
      if (cancelled) return;
      rememberUrl(entryId, url);
      setFetched({ entryId, url });
    });
    return () => {
      cancelled = true;
    };
  }, [entryId, knownUrl, rememberUrl]);

  const baseUrl =
    refreshed?.entryId === entryId
      ? refreshed.url
      : knownUrl ??
        (entryId
          ? (getCachedVisual(entryId) ??
            (fetched?.entryId === entryId ? fetched.url : null))
          : null);

  const refresh = useCallback(
    async (options?: { persist?: boolean }) => {
      if (!entryId || isRefreshing) return null;
      setIsRefreshing(true);
      try {
        const excludes = new Set(seenRef.current.get(entryId) ?? []);
        if (knownUrl) excludes.add(knownUrl);
        if (baseUrl) excludes.add(baseUrl);
        const url = await requestAlternativeVisual(
          entryId,
          [...excludes],
          options?.persist ?? true,
        );
        if (!url) return null;
        rememberUrl(entryId, url);
        setRefreshed({ entryId, url });
        setFetched(null);
        return url;
      } finally {
        setIsRefreshing(false);
      }
    },
    [entryId, isRefreshing, knownUrl, baseUrl, rememberUrl],
  );

  return { visualUrl: baseUrl, isRefreshing, refresh };
}
