"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { fetchExerciseLibrary } from "@/lib/exerciseCatalogClient";
import type {
  ExerciseFacets,
  ExerciseSummary,
} from "@/lib/exerciseTypes";

const SEARCH_DEBOUNCE_MS = 250;
const EMPTY_FACETS: ExerciseFacets = {
  bodyParts: [],
  equipments: [],
  targets: [],
};

export function useExerciseLibrary(limit = 24) {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [bodyPart, setBodyPart] = useState("");
  const [equipment, setEquipment] = useState("");
  const [target, setTarget] = useState("");
  const [items, setItems] = useState<ExerciseSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [facets, setFacets] = useState<ExerciseFacets>(EMPTY_FACETS);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const loadingMoreRef = useRef(false);

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedQuery(query), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timeout);
  }, [query]);

  useEffect(() => {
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
      setItems((previous) => [...previous, ...response.exercises]);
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
  }, [bodyPart, debouncedQuery, equipment, items.length, limit, target, total]);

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
