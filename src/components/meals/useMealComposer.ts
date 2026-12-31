"use client";

import { logger } from "@/lib/logger";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  createMeal,
  fetchMeals,
  updateMeal,
} from "@/lib/mealsClient";
import {
  addDays,
  combineLocalDateTime,
  isDateKey,
  isLocalSlotAnchor,
  localTimeOf,
  toLocalDateKey,
  toLocalSlotTimestamp,
} from "@/lib/mealDate";
import type {
  ChatTurn,
  MealDraft,
  MealEntryView,
  Slot,
} from "@/lib/mealEntry";
import { sanitizeSources } from "./refineClient";
import {
  SLOT_LABELS,
  type ComposerDraft,
  type ComposerInitialDraft,
  type ComposerMessage,
  type ParseResponse,
  type SearchResponse,
} from "./types";
import { useMealRefine } from "./useMealRefine";

function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function emptyMacros() {
  return { calories: 0, protein: 0, carbs: 0, fat: 0 };
}

export function buildInitialDraft(
  date: string,
  slot?: Slot,
  initialDraft?: ComposerInitialDraft | null,
): ComposerDraft {
  const isFutureDate = date > toLocalDateKey(new Date());
  const base: ComposerDraft = {
    date,
    timestamp: isFutureDate
      ? toLocalSlotTimestamp(date, slot ?? "snack")
      : new Date().toISOString(),
    slot: slot ?? "snack",
    title: "",
    ingredients: [],
    macros: emptyMacros(),
    assumptions: [],
    visualMode: "none",
    visualUrl: null,
    // Smart default: future dates plan ahead; today/past log as eaten.
    completed: !isFutureDate,
  };
  if (!initialDraft) return base;

  return {
    ...base,
    ...initialDraft,
    date: initialDraft.date ?? base.date,
    timestamp: initialDraft.timestamp ?? base.timestamp,
    slot: initialDraft.slot ?? base.slot,
    title: initialDraft.title ?? "",
    ingredients: initialDraft.ingredients ?? [],
    macros: initialDraft.macros ?? base.macros,
    assumptions: initialDraft.assumptions ?? [],
    visualMode: initialDraft.visualMode ?? "none",
    visualUrl: initialDraft.visualUrl ?? null,
    chatNote: initialDraft.chatNote ?? undefined,
    transcript: initialDraft.transcript ?? undefined,
    sourceEntryId: initialDraft.sourceEntryId ?? undefined,
    completed: initialDraft.completed ?? true,
    reviewedAt: initialDraft.reviewedAt ?? null,
  };
}

export interface UseMealComposerArgs {
  date: string;
  slot?: Slot;
  initialDraft?: ComposerInitialDraft | null;
  editingId?: string | null;
}

export function useMealComposer({
  date,
  slot,
  initialDraft,
  editingId,
}: UseMealComposerArgs) {
  const [draft, setDraft] = useState<ComposerDraft>(() =>
    buildInitialDraft(date, slot, initialDraft),
  );
  const timeCustomizedRef = useRef<boolean>(
    initialDraft
      ? initialDraft.completed === false
        ? !isLocalSlotAnchor(
            initialDraft.timestamp,
            initialDraft.slot ?? slot ?? "snack",
          )
        : true
      : false,
  );
  const [messages, setMessages] = useState<ComposerMessage[]>(() =>
    initialDraft?.title
      ? [
          {
            id: makeId(),
            role: "user",
            content: initialDraft.chatNote ?? `Same as: ${initialDraft.title}`,
            displayContent: `Current meal: ${initialDraft.title}`,
          },
        ]
      : [],
  );
  const [readyToCommit, setReadyToCommit] = useState(
    Boolean(
      initialDraft?.title &&
        Array.isArray(initialDraft.ingredients) &&
        initialDraft.ingredients.length > 0,
    ),
  );
  const [showMacroCheck, setShowMacroCheck] = useState(false);
  const [recentEntries, setRecentEntries] = useState<MealEntryView[]>([]);
  const [isParsing, setIsParsing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const loadRecent = async () => {
      const data = await fetchMeals(addDays(date, -6), date);
      if (!cancelled) setRecentEntries(data?.entries ?? []);
    };
    void loadRecent();
    return () => {
      cancelled = true;
    };
  }, [date]);

  const chooseRecent = useCallback(
    (entry: MealEntryView) => {
      const currentCompleted = draft.completed ?? true;
      setDraft({
        date,
        timestamp:
          currentCompleted === false
            ? toLocalSlotTimestamp(date, entry.slot)
            : new Date().toISOString(),
        slot: entry.slot,
        title: entry.title,
        ingredients: entry.ingredients,
        macros: entry.macros,
        assumptions: entry.assumptions,
        visualMode: entry.visualMode ?? "none",
        visualUrl: entry.visualUrl ?? null,
        chatNote: entry.chatNote ?? entry.title,
        sourceEntryId: entry.id,
        completed: currentCompleted,
        reviewedAt: entry.reviewedAt ?? null,
      });
      setMessages([
        {
          id: makeId(),
          role: "user",
          content: `Same as: ${entry.title}`,
          displayContent: `Using recent meal: ${entry.title}`,
        },
      ]);
      setReadyToCommit(true);
      setShowMacroCheck(false);
      setError(null);
    },
    [date, draft.completed],
  );

  const sendMessage = useCallback(
    async (rawText: string, options?: { displayContent?: string }) => {
      const text = rawText.trim();
      if (!text || isParsing) return;

      const history: ChatTurn[] = messages.map((message) => ({
        role: message.role,
        content: message.questions?.length
          ? message.questions.map((question) => question.question).join(" ")
          : message.content,
      }));

      const displayContent = options?.displayContent?.trim();
      const userMessage: ComposerMessage = {
        id: makeId(),
        role: "user",
        content: text,
        ...(displayContent ? { displayContent } : {}),
      };
      setMessages((prev) => [...prev, userMessage]);
      setError(null);
      setIsParsing(true);

      const currentDraft = {
        date: draft.date,
        slot: draft.slot,
        ...(draft.title.trim() ? { title: draft.title } : {}),
        ...(draft.ingredients.length > 0
          ? { ingredients: draft.ingredients }
          : {}),
        ...(draft.macros.calories > 0 ||
        draft.macros.protein > 0 ||
        draft.macros.carbs > 0 ||
        draft.macros.fat > 0
          ? { macros: draft.macros }
          : {}),
        ...(draft.assumptions.length > 0
          ? { assumptions: draft.assumptions }
          : {}),
      };

      try {
        const res = await fetch("/api/meals/parse", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: text,
            date: draft.date,
            slot: draft.slot,
            history,
            currentDraft,
          }),
        });

        const payload: unknown = await res.json().catch(() => null);
        if (!res.ok) {
          const message =
            typeof payload === "object" &&
            payload !== null &&
            "error" in payload &&
            typeof (payload as { error?: unknown }).error === "string"
              ? (payload as { error: string }).error
              : "Could not parse meal";
          throw new Error(message);
        }

        const data = payload as ParseResponse;
        setDraft((prev) => ({
          ...prev,
          ...data.draft,
          visualUrl: prev.visualUrl ?? null,
          // A refined estimate is unreviewed until the receipt is confirmed.
          reviewedAt: null,
        }));
        setReadyToCommit(Boolean(data.readyToCommit));

        const questions = data.clarifyingQuestions ?? [];
        const nextTitle = (data.draft?.title ?? draft.title ?? "").trim();
        const nextIngredients = Array.isArray(data.draft?.ingredients)
          ? data.draft.ingredients
          : draft.ingredients;
        setShowMacroCheck(
          Boolean(data.readyToCommit) &&
            questions.length === 0 &&
            nextTitle.length > 0 &&
            nextIngredients.length > 0,
        );

        const assistantContent =
          questions.length === 1
            ? "One quick detail:"
            : questions.length > 1
              ? `${questions.length} quick details:`
              : "Updated.";
        setMessages((prev) => [
          ...prev,
          {
            id: makeId(),
            role: "assistant",
            content: assistantContent,
            questions: questions.length > 0 ? questions : undefined,
          },
        ]);
      } catch (sendError) {
        logger.warn("composer", "Parse request failed", sendError);
        setError(
          sendError instanceof Error
            ? sendError.message
            : "Could not parse meal",
        );
      } finally {
        setIsParsing(false);
      }
    },
    [messages, draft, isParsing],
  );

  const applySearchResult = useCallback(
    (result: SearchResponse) => {
      const next = result.draft;
      const nextTitle =
        typeof next?.title === "string" && next.title.trim()
          ? next.title.trim()
          : null;
      const nextIngredients =
        Array.isArray(next?.ingredients) && next.ingredients.length > 0
          ? next.ingredients
          : null;
      const nextMacros =
        next?.macros &&
        typeof next.macros === "object" &&
        typeof next.macros.calories === "number" &&
        Number.isFinite(next.macros.calories)
          ? next.macros
          : null;
      const nextAssumptions = Array.isArray(next?.assumptions)
        ? next.assumptions
        : null;
      const calories = Math.round(
        nextMacros?.calories ?? draft.macros.calories,
      );
      const usedSearch = Boolean(result.usedSearch);
      const sources = usedSearch ? sanitizeSources(result.sources) : [];

      setDraft((prev) => ({
        ...prev,
        ...(nextTitle ? { title: nextTitle } : {}),
        ...(nextIngredients ? { ingredients: nextIngredients } : {}),
        ...(nextMacros ? { macros: nextMacros } : {}),
        ...(nextAssumptions ? { assumptions: nextAssumptions } : {}),
        reviewedAt: null,
      }));
      setReadyToCommit(true);
      setShowMacroCheck(true);
      setError(null);
      setMessages((prev) => [
        ...prev,
        {
          id: makeId(),
          role: "assistant",
          content: `${usedSearch ? "Updated from search" : "Updated from your answers"} · ${calories} kcal`,
          ...(sources.length > 0 ? { sources } : {}),
        },
      ]);
    },
    [draft.macros.calories],
  );

  const refine = useMealRefine({ draft, onApplied: applySearchResult });

  const updateDraft = useCallback((patch: Partial<ComposerDraft>) => {
    setDraft((prev) => {
      const invalidatesReceipt =
        patch.title !== undefined ||
        patch.ingredients !== undefined ||
        patch.macros !== undefined ||
        patch.assumptions !== undefined;
      return {
        ...prev,
        ...patch,
        ...(invalidatesReceipt && patch.reviewedAt === undefined
          ? { reviewedAt: null }
          : {}),
      };
    });
  }, []);

  const setSlot = useCallback((nextSlot: Slot) => {
    setDraft((prev) => {
      const next: ComposerDraft = { ...prev, slot: nextSlot };
      if (prev.completed === false && !timeCustomizedRef.current) {
        next.timestamp = toLocalSlotTimestamp(prev.date, nextSlot);
      }
      return next;
    });
  }, []);

  const setCompleted = useCallback((completed: boolean) => {
    setDraft((prev) => {
      const wasPlanned = prev.completed === false;
      if (wasPlanned === !completed) {
        return { ...prev, completed };
      }
      let timestamp = prev.timestamp;
      if (completed === false) {
        if (!timeCustomizedRef.current) {
          timestamp = toLocalSlotTimestamp(prev.date, prev.slot);
        }
      } else if (prev.date === toLocalDateKey(new Date())) {
        // Planned → eaten today stamps now unless the user picked a time.
        if (!timeCustomizedRef.current) {
          timestamp = new Date().toISOString();
        }
      }
      return { ...prev, completed, timestamp, reviewedAt: null };
    });
  }, []);

  const setDate = useCallback((nextDate: string) => {
    if (!isDateKey(nextDate)) return;
    setDraft((prev) => {
      const next: ComposerDraft = { ...prev, date: nextDate };
      if (prev.completed === false && !timeCustomizedRef.current) {
        next.timestamp = toLocalSlotTimestamp(nextDate, prev.slot);
      } else {
        const time = localTimeOf(prev.timestamp);
        if (time) {
          next.timestamp = combineLocalDateTime(nextDate, time);
        }
      }
      return next;
    });
  }, []);

  const setTime = useCallback((time: string) => {
    if (!/^\d{2}:\d{2}$/.test(time)) return;
    timeCustomizedRef.current = true;
    setDraft((prev) => ({
      ...prev,
      timestamp: combineLocalDateTime(prev.date, time),
    }));
  }, []);

  const commit = useCallback(
    async (
      overrideCompleted?: boolean,
      options?: { reviewedAt?: string | null },
    ): Promise<MealEntryView | null> => {
      if (isSaving) return null;
      if (!draft.title.trim() || draft.ingredients.length === 0) {
        setError("Add a meal name and at least one ingredient first.");
        return null;
      }

      setIsSaving(true);
      setError(null);

      const transcript: ChatTurn[] = messages.map((message) => ({
        role: message.role,
        content: message.questions?.length
          ? message.questions.map((question) => question.question).join(" ")
          : message.content,
      }));
      const firstUserMessage = messages.find(
        (message) => message.role === "user",
      )?.content;

      const completed = overrideCompleted ?? draft.completed ?? true;
      const timestamp = draft.timestamp;
      const reviewedAt =
        options?.reviewedAt !== undefined
          ? options.reviewedAt
          : draft.reviewedAt;
      const payload: MealDraft = {
        date: draft.date,
        timestamp,
        slot: draft.slot,
        title: draft.title.trim(),
        ingredients: draft.ingredients,
        macros: draft.macros,
        assumptions: draft.assumptions,
        visualMode: draft.visualMode ?? "none",
        chatNote: draft.chatNote ?? firstUserMessage,
        transcript,
        sourceEntryId: draft.sourceEntryId,
        completed,
        ...(reviewedAt !== undefined ? { reviewedAt } : {}),
      };

      try {
        const saved = editingId
          ? await updateMeal(editingId, {
              ...payload,
              visualUrl: draft.visualUrl ?? null,
            })
          : await createMeal(payload);
        return saved;
      } catch (saveError) {
        logger.warn("composer", "Save failed", saveError);
        setError(
          saveError instanceof Error ? saveError.message : "Failed to save meal",
        );
        return null;
      } finally {
        setIsSaving(false);
      }
    },
    [draft, messages, editingId, isSaving],
  );

  const confirmAndCommit = useCallback(async () => {
    if (isSaving || isParsing || refine.isBusy) return null;
    const reviewedAt = new Date().toISOString();
    const saved = await commit(draft.completed ?? true, { reviewedAt });
    if (saved) {
      setDraft((prev) => ({ ...prev, reviewedAt }));
      setShowMacroCheck(false);
    }
    return saved;
  }, [commit, draft.completed, isSaving, isParsing, refine.isBusy]);

  const macroCheckVisible =
    !editingId &&
    showMacroCheck &&
    !refine.active &&
    !isParsing &&
    !draft.reviewedAt &&
    draft.title.trim().length > 0 &&
    draft.ingredients.length > 0;

  const isBusy = isParsing || isSaving || refine.isBusy;

  return {
    draft,
    setDraft,
    updateDraft,
    setSlot,
    setCompleted,
    setDate,
    setTime,
    messages,
    readyToCommit,
    macroCheckVisible,
    recentEntries,
    chooseRecent,
    sendMessage,
    isParsing,
    isSaving,
    isBusy,
    error,
    setError,
    commit,
    confirmAndCommit,
    refineActive: refine.active,
    refineQuestions: refine.questions,
    isRefineLoading: refine.isLoading,
    isSearching: refine.isSearching,
    refineError: refine.error,
    loadRefineQuestions: refine.loadQuestions,
    submitRefineAnswers: refine.submitAnswers,
    cancelRefine: refine.cancelRefine,
    slotLabel: SLOT_LABELS[draft.slot],
  };
}
