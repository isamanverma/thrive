"use client";

import { logger } from "@/lib/logger";
import { useCallback, useRef, useState } from "react";

import { requestRefinedMeal, requestRefineQuestions } from "./refineClient";
import type {
  ComposerDraft,
  RefineAnswer,
  RefineQuestion,
  SearchResponse,
} from "./types";

interface UseMealRefineArgs {
  draft: ComposerDraft;
  onApplied: (result: SearchResponse) => void;
}

export function useMealRefine({ draft, onApplied }: UseMealRefineArgs) {
  const [active, setActive] = useState(false);
  const [questions, setQuestions] = useState<RefineQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestTokenRef = useRef(0);
  const inFlightRef = useRef<"load" | "search" | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const loadQuestions = useCallback(async () => {
    if (inFlightRef.current || isLoading || isSearching) return;
    inFlightRef.current = "load";
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const token = ++requestTokenRef.current;
    setActive(true);
    setQuestions([]);
    setError(null);
    setIsLoading(true);
    try {
      const next = await requestRefineQuestions(draft, controller.signal);
      if (requestTokenRef.current !== token) return;
      if (next.length === 0) {
        // Nothing to refine — close the panel so the macro check stays visible.
        setQuestions([]);
        setActive(false);
        return;
      }
      setQuestions(next);
    } catch (loadError) {
      if (requestTokenRef.current !== token || controller.signal.aborted) {
        return;
      }
      if (loadError instanceof Error && loadError.name === "AbortError") {
        setError(
          loadError.message || "Could not check assumptions",
        );
        return;
      }
      logger.warn("composer", "Refine questions failed", loadError);
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Could not check assumptions",
      );
    } finally {
      if (requestTokenRef.current === token) {
        setIsLoading(false);
        inFlightRef.current = null;
        if (abortRef.current === controller) abortRef.current = null;
      }
    }
  }, [draft, isLoading, isSearching]);

  const submitAnswers = useCallback(
    async (answers: RefineAnswer[]) => {
      if (inFlightRef.current || isLoading || isSearching) return;
      if (answers.length === 0) {
        setError("Answer at least one question first.");
        return;
      }
      inFlightRef.current = "search";
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      const token = ++requestTokenRef.current;
      setError(null);
      setIsSearching(true);
      try {
        const result = await requestRefinedMeal(
          draft,
          answers,
          controller.signal,
        );
        if (requestTokenRef.current !== token) return;
        onApplied(result);
        setActive(false);
        setQuestions([]);
      } catch (searchError) {
        if (requestTokenRef.current !== token || controller.signal.aborted) {
          return;
        }
        if (
          searchError instanceof Error &&
          searchError.name === "AbortError"
        ) {
          setError(
            searchError.message || "Could not search nutrition data",
          );
          return;
        }
        logger.warn("composer", "Meal search failed", searchError);
        setError(
          searchError instanceof Error
            ? searchError.message
            : "Could not search nutrition data",
        );
      } finally {
        if (requestTokenRef.current === token) {
          setIsSearching(false);
          inFlightRef.current = null;
          if (abortRef.current === controller) abortRef.current = null;
        }
      }
    },
    [draft, isLoading, isSearching, onApplied],
  );

  const cancelRefine = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    requestTokenRef.current += 1;
    inFlightRef.current = null;
    setActive(false);
    setQuestions([]);
    setError(null);
    setIsLoading(false);
    setIsSearching(false);
  }, []);

  return {
    active,
    questions,
    isLoading,
    isSearching,
    isBusy: isLoading || isSearching,
    error,
    loadQuestions,
    submitAnswers,
    cancelRefine,
  };
}
