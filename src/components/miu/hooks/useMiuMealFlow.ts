"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { ClarifyQuestion } from "@/lib/llm";
import { addDays } from "@/lib/mealDate";
import type {
  Assumption,
  ChatTurn,
  Ingredient,
  MacroSnapshot,
  MealDraft,
  MealEntryView,
  Slot,
  VisualMode,
} from "@/lib/mealEntry";
import { parseMealIntent } from "@/lib/miu/intent";
import {
  buildMealCreatePayload,
  draftFromEntry,
  type MiuMealDraft,
} from "@/lib/miu/mealDraft";
import type { MiuMealIntent } from "@/lib/miu/types";
import { createMeal, fetchMeals } from "@/lib/mealsClient";

export type MiuMealStage =
  | "idle"
  | "parsing"
  | "clarify"
  | "confirm"
  | "saving";

interface ParseApiResponse {
  draft: MealDraft;
  clarifyingQuestions?: ClarifyQuestion[];
  readyToCommit?: boolean;
  turnCount?: number;
}

function readError(payload: unknown, fallback: string): string {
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

function currentDraftFromFlow(draft: MiuMealDraft): Partial<MealDraft> {
  return {
    date: draft.date,
    slot: draft.slot,
    title: draft.title,
    ingredients: draft.ingredients,
    macros: draft.macros,
    assumptions: draft.assumptions,
    visualMode: draft.visualMode,
    ...(draft.chatNote ? { chatNote: draft.chatNote } : {}),
    ...(draft.transcript && draft.transcript.length > 0
      ? { transcript: draft.transcript }
      : {}),
    ...(draft.sourceEntryId ? { sourceEntryId: draft.sourceEntryId } : {}),
  };
}

function mergeParsedDraft(
  parsed: MealDraft,
  intent: MiuMealIntent,
  transcript: ChatTurn[],
  sourceEntryId?: string,
): MiuMealDraft {
  return {
    date: intent.dateKey,
    slot: intent.slot,
    title: parsed.title,
    ingredients: parsed.ingredients as Ingredient[],
    macros: parsed.macros as MacroSnapshot,
    assumptions: (parsed.assumptions ?? []) as Assumption[],
    visualMode: (parsed.visualMode ?? "none") as VisualMode,
    visualUrl: null,
    chatNote: parsed.chatNote ?? intent.text,
    transcript:
      parsed.transcript && parsed.transcript.length > 0
        ? parsed.transcript
        : transcript,
    ...(sourceEntryId ? { sourceEntryId } : {}),
    completed: intent.completed,
  };
}

export function useMiuMealFlow({
  mode,
  todayKey,
  nowHour,
  onSaved,
}: {
  mode: "log" | "plan";
  todayKey: string;
  nowHour: number;
  onSaved: (entry: MealEntryView, action: "log" | "plan") => void;
}) {
  const [stage, setStage] = useState<MiuMealStage>("idle");
  const [draft, setDraft] = useState<MiuMealDraft | null>(null);
  const [questions, setQuestions] = useState<ClarifyQuestion[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [lastParsedInput, setLastParsedInput] = useState("");
  const [recentEntries, setRecentEntries] = useState<MealEntryView[]>([]);

  const transcriptRef = useRef<ChatTurn[]>([]);
  const parsedIntentRef = useRef<MiuMealIntent | null>(null);
  const requestSeqRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      requestSeqRef.current += 1;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const loadRecent = async () => {
      const data = await fetchMeals(addDays(todayKey, -6), todayKey);
      if (cancelled) return;
      const entries = [...(data?.entries ?? [])].reverse();
      const unique: MealEntryView[] = [];
      const seen = new Set<string>();
      for (const entry of entries) {
        const key = `${entry.title.toLowerCase()}|${entry.slot}`;
        if (seen.has(key)) continue;
        seen.add(key);
        unique.push(entry);
        if (unique.length >= 3) break;
      }
      setRecentEntries(unique);
    };
    void loadRecent();
    return () => {
      cancelled = true;
    };
  }, [todayKey]);

  const runParse = useCallback(
    async (options: {
      message: string;
      intent: MiuMealIntent;
      conversation: ChatTurn[];
      currentDraft: Partial<MealDraft> | null;
      displayInput: string;
      onErrorStage: MiuMealStage;
    }) => {
      const seq = ++requestSeqRef.current;
      setError(null);
      setStage("parsing");
      try {
        const res = await fetch("/api/meals/parse", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: options.message,
            date: options.intent.dateKey,
            slot: options.intent.slot,
            history: options.conversation,
            ...(options.currentDraft
              ? { currentDraft: options.currentDraft }
              : {}),
          }),
        });
        const payload: unknown = await res.json().catch(() => null);
        if (!res.ok) {
          throw new Error(readError(payload, "Could not parse that meal"));
        }
        if (!mountedRef.current || seq !== requestSeqRef.current) return;
        const data = payload as ParseApiResponse;
        const nextQuestions = data.clarifyingQuestions ?? [];
        const nextTranscript: ChatTurn[] =
          data.draft.transcript && data.draft.transcript.length > 0
            ? data.draft.transcript
            : [
                ...options.conversation,
                { role: "user", content: options.message },
                ...(nextQuestions.length > 0
                  ? [
                      {
                        role: "assistant" as const,
                        content: nextQuestions
                          .map((question) => question.question)
                          .join(" "),
                      },
                    ]
                  : []),
              ];
        transcriptRef.current = nextTranscript;
        parsedIntentRef.current = options.intent;
        setDraft(
          mergeParsedDraft(
            data.draft,
            options.intent,
            nextTranscript,
            options.currentDraft?.sourceEntryId,
          ),
        );
        setQuestions(nextQuestions);
        setLastParsedInput(options.displayInput);
        setStage(nextQuestions.length > 0 ? "clarify" : "confirm");
      } catch (parseError) {
        if (!mountedRef.current || seq !== requestSeqRef.current) return;
        setError(
          parseError instanceof Error
            ? parseError.message
            : "Could not parse that meal",
        );
        setStage(options.onErrorStage);
      }
    },
    [],
  );

  const submit = useCallback(
    async (rawText: string) => {
      if (stage === "parsing" || stage === "saving") return;
      const trimmed = rawText.trim();

      if (stage === "clarify" && parsedIntentRef.current) {
        if (!trimmed) return;
        const intent = parsedIntentRef.current;
        const currentDraft = draft ? currentDraftFromFlow(draft) : null;
        await runParse({
          message: trimmed,
          intent,
          conversation: transcriptRef.current,
          currentDraft,
          displayInput: lastParsedInput || trimmed,
          onErrorStage: "clarify",
        });
        return;
      }

      if (!trimmed) {
        setError("Describe a meal first, e.g. \"2 eggs and toast\".");
        return;
      }

      const parsed = parseMealIntent(trimmed, todayKey, nowHour);
      if (!parsed) {
        setError(
          "Add a food description, e.g. \"2 eggs and toast\" or \"plan dinner tomorrow: dal\".",
        );
        return;
      }
      const intent: MiuMealIntent = {
        ...parsed,
        completed:
          !parsed.modeExplicit && mode === "plan" ? false : parsed.completed,
      };
      setQuestions([]);
      setDraft(null);
      transcriptRef.current = [];
      parsedIntentRef.current = intent;
      await runParse({
        message: trimmed,
        intent,
        conversation: [],
        currentDraft: null,
        displayInput: trimmed,
        onErrorStage: "idle",
      });
    },
    [draft, lastParsedInput, mode, nowHour, runParse, stage, todayKey],
  );

  const save = useCallback(
    async (completed: boolean) => {
      if (!draft || stage === "parsing" || stage === "saving") return;
      if (!draft.title.trim() || draft.ingredients.length === 0) {
        setError("This meal isn't ready yet. Try describing it again.");
        return;
      }
      setStage("saving");
      setError(null);
      try {
        const payload = buildMealCreatePayload(
          { ...draft, completed },
          { todayKey },
        );
        const saved = await createMeal(payload);
        if (!mountedRef.current) return;
        setStage("confirm");
        onSaved(saved, completed ? "log" : "plan");
      } catch (saveError) {
        if (!mountedRef.current) return;
        setStage("confirm");
        setError(
          saveError instanceof Error
            ? saveError.message
            : "Failed to save meal",
        );
      }
    },
    [draft, onSaved, stage, todayKey],
  );

  const chooseRecent = useCallback(
    (entry: MealEntryView) => {
      if (stage === "parsing" || stage === "saving") return;
      setError(null);
      setQuestions([]);
      const completed = mode === "plan" ? false : true;
      const nextDraft = draftFromEntry(entry, { dateKey: todayKey, completed });
      transcriptRef.current = nextDraft.transcript ?? [];
      parsedIntentRef.current = {
        text: entry.title,
        dateKey: todayKey,
        slot: entry.slot,
        completed,
        modeExplicit: true,
        dateExplicit: false,
        slotExplicit: true,
      };
      setDraft(nextDraft);
      setLastParsedInput("");
      setStage("confirm");
    },
    [mode, stage, todayKey],
  );

  const updateSlot = useCallback((slot: Slot) => {
    setDraft((previous) => (previous ? { ...previous, slot } : previous));
  }, []);

  const reset = useCallback(() => {
    requestSeqRef.current += 1;
    transcriptRef.current = [];
    parsedIntentRef.current = null;
    setStage("idle");
    setDraft(null);
    setQuestions([]);
    setError(null);
    setLastParsedInput("");
  }, []);

  const setErrorExternal = useCallback((message: string | null) => {
    setError(message);
  }, []);

  return {
    stage,
    draft,
    questions,
    error,
    lastParsedInput,
    recentEntries,
    submit,
    save,
    chooseRecent,
    updateSlot,
    reset,
    setError: setErrorExternal,
  };
}
