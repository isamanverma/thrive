"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  fetchExerciseLibrary,
  type ExerciseLibraryResponse,
} from "@/lib/exerciseCatalogClient";
import type {
  ExerciseFacets,
  ExerciseSummary,
} from "@/lib/exerciseTypes";

const SEARCH_DEBOUNCE_MS = 250;
const LIBRARY_CACHE_TTL_MS = 5 * 60 * 1000;
const LIBRARY_CACHE_MAX_ENTRIES = 60;
const EMPTY_FACETS: ExerciseFacets = {
  bodyParts: [],
  equipments: [],
  targets: [],
};

interface LibraryCacheEntry {
  ts: number;
  data: ExerciseLibraryResponse;
}

const libraryCache = new Map<string, LibraryCacheEntry>();

function libraryKey(
  query: string,
  bodyPart: string,
  equipment: string,
  target: string,
  limit: number,
  offset: number,
): string {
  return [
    query.trim().toLowerCase(),
    bodyPart,
    equipment,
    target,
    limit,
    offset,
  ].join("|");
}

function getCachedLibrary(key: string): ExerciseLibraryResponse | null {
  const entry = libraryCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.ts > LIBRARY_CACHE_TTL_MS) {
    libraryCache.delete(key);
    return null;
  }
  return entry.data;
}

function setCachedLibrary(key: string, data: ExerciseLibraryResponse) {
  libraryCache.delete(key);
  libraryCache.set(key, { ts: Date.now(), data });
  if (libraryCache.size > LIBRARY_CACHE_MAX_ENTRIES) {
    const oldest = libraryCache.keys().next().value;
    if (oldest !== undefined) libraryCache.delete(oldest);
  }
}

export function useExerciseLibrary(limit = 24) {
  const [initialCache] = useState(() =>
    getCachedLibrary(libraryKey("", "", "", "", limit, 0)),
  );
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [bodyPart, setBodyPart] = useState("");
  const [equipment, setEquipment] = useState("");
  const [target, setTarget] = useState("");
  const [items, setItems] = useState<ExerciseSummary[]>(
    () => initialCache?.exercises ?? [],
  );
  const [total, setTotal] = useState(() => initialCache?.total ?? 0);
  const [facets, setFacets] = useState<ExerciseFacets>(
    () => initialCache?.facets ?? EMPTY_FACETS,
  );
  const [isLoading, setIsLoading] = useState(initialCache === null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const loadingMoreRef = useRef(false);

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedQuery(query), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timeout);
  }, [query]);

  useEffect(() => {
    const key = libraryKey(debouncedQuery, bodyPart, equipment, target, limit, 0);
    const cached = getCachedLibrary(key);
    if (cached) {
      setItems(cached.exercises);
      setTotal(cached.total);
      setFacets(cached.facets);
      setError(null);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    let active = true;
    setIsLoading(true);
    setError(null);

    fetchExerciseLibrary({
      q: debouncedQuery,
      bodyPart,
      equipment,
      target,
      limit,
      offset: 0,
      signal: controller.signal,
    })
      .then((response) => {
        if (!active) return;
        setCachedLibrary(key, response);
        setItems(response.exercises);
        setTotal(response.total);
        setFacets(response.facets);
      })
      .catch((err: unknown) => {
        if (!active) return;
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(
          err instanceof Error ? err.message : "Failed to load exercises.",
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [debouncedQuery, bodyPart, equipment, target, limit, reloadKey]);

  const loadMore = useCallback(async () => {
    if (loadingMoreRef.current || items.length >= total) return;
    loadingMoreRef.current = true;
    setIsLoadingMore(true);
    try {
      const response = await fetchExerciseLibrary({
        q: debouncedQuery,
        bodyPart,
        equipment,
        target,
        limit,
        offset: items.length,
      });
      const combined = [...items, ...response.exercises];
      setCachedLibrary(
        libraryKey(debouncedQuery, bodyPart, equipment, target, limit, 0),
        {
          exercises: combined,
          total: response.total,
          limit,
          offset: 0,
          facets: response.facets,
        },
      );
      setItems(combined);
      setTotal(response.total);
      setFacets(response.facets);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to load more exercises.",
      );
    } finally {
      loadingMoreRef.current = false;
      setIsLoadingMore(false);
    }
  }, [bodyPart, debouncedQuery, equipment, items, limit, target, total]);

  const resetFilters = useCallback(() => {
    setQuery("");
    setDebouncedQuery("");
    setBodyPart("");
    setEquipment("");
    setTarget("");
  }, []);

  const retry = useCallback(() => setReloadKey((key) => key + 1), []);

  const hasFilters = Boolean(
    query.trim() || bodyPart || equipment || target,
  );

  return {
    query,
    setQuery,
    debouncedQuery,
    bodyPart,
    setBodyPart,
    equipment,
    setEquipment,
    target,
    setTarget,
    facets,
    items,
    total,
    isLoading,
    isLoadingMore,
    hasMore: items.length < total,
    error,
    retry,
    resetFilters,
    hasFilters,
    loadMore,
  };
}
