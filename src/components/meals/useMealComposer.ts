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
  isDateKey,
  slotAnchorTime,
  toLocalDateKey,
  toLocalSlotTimestamp,
} from "@/lib/mealDate";
import { formatTimeInput } from "@/lib/format";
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

function combineLocalDateTime(dateKey: string, time: string): string {
  const match = /^(\d{2}):(\d{2})$/.exec(time);
  if (!match || !isDateKey(dateKey)) return new Date().toISOString();
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(
    year,
    month - 1,
    day,
    Number(match[1]),
    Number(match[2]),
    0,
    0,
  ).toISOString();
}

function localTimeOf(timestamp: string | undefined): string | null {
  const formatted = formatTimeInput(timestamp);
  return formatted || null;
}

function isAtSlotAnchor(
  timestamp: string | undefined,
  dateKey: string,
  slot: Slot,
): boolean {
  const time = localTimeOf(timestamp);
  if (!time) return false;
  const anchor = slotAnchorTime(slot);
  const anchorTime = `${String(anchor.hours).padStart(2, "0")}:${String(
    anchor.minutes,
  ).padStart(2, "0")}`;
  return time === anchorTime;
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
        ? !isAtSlotAnchor(
            initialDraft.timestamp,
            initialDraft.date ?? date,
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

  const updateDraft = useCallback((patch: Partial<ComposerDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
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
      return { ...prev, completed, timestamp };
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
    const timestamp = draft.timestamp;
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
  }, [draft, messages, editingId, isSaving]);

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
