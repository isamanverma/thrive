"use client";

import { logger } from "@/lib/logger";
import { useCallback, useEffect, useState } from "react";

import {
  createMeal,
  fetchMeals,
  updateMeal,
} from "@/lib/mealsClient";
import {
  addDays,
  toLocalDateKey,
  toLocalSlotTimestamp,
} from "@/lib/mealDate";
import type {
  ChatTurn,
  MealDraft,
  MealEntryView,
  Slot,
} from "@/lib/mealEntry";
import {
  SLOT_LABELS,
  type ComposerDraft,
  type ComposerInitialDraft,
  type ComposerMessage,
  type ParseResponse,
} from "./types";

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
    timestamp: new Date().toISOString(),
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
  const [messages, setMessages] = useState<ComposerMessage[]>(() =>
    initialDraft?.title
      ? [
          {
            id: makeId(),
            role: "user",
            content:
              initialDraft.chatNote ?? `Same as: ${initialDraft.title}`,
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
        },
      ]);
      setReadyToCommit(true);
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
        }));
        setReadyToCommit(Boolean(data.readyToCommit));

        const questions = data.clarifyingQuestions ?? [];
        const assistantContent =
          questions.length > 0
            ? `${questions.length} quick question${questions.length === 1 ? "" : "s"} to get your calories right:`
            : "Updated the meal. Choose Ate it or Plan it below, or keep refining.";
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

  const updateDraft = useCallback((patch: Partial<ComposerDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  }, []);

  const commit = useCallback(
    async (overrideCompleted?: boolean): Promise<MealEntryView | null> => {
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
    const wasPlanned = initialDraft?.completed === false;
    const isToday = draft.date === toLocalDateKey(new Date());
    let timestamp = draft.timestamp;
    if (completed === false) {
      // Planned entries always sit at their local slot anchor.
      timestamp = toLocalSlotTimestamp(draft.date, draft.slot);
    } else if (editingId && wasPlanned) {
      // Planned → eaten follows the API rule: today stamps now, other dates
      // keep the existing slot anchor.
      timestamp = isToday ? new Date().toISOString() : draft.timestamp;
    } else if (!editingId) {
      timestamp = new Date().toISOString();
    }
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
      ...(editingId && draft.reviewedAt !== undefined
        ? { reviewedAt: draft.reviewedAt }
        : {}),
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
  }, [draft, messages, editingId, isSaving, initialDraft?.completed]);

  return {
    draft,
    setDraft,
    updateDraft,
    messages,
    readyToCommit,
    recentEntries,
    chooseRecent,
    sendMessage,
    isParsing,
    isSaving,
    error,
    setError,
    commit,
    slotLabel: SLOT_LABELS[draft.slot],
  };
}
