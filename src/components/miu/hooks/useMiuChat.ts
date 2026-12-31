"use client";

import { useCallback, useRef, useState } from "react";

import { MIU_MAX_CHAT_TURNS } from "@/lib/miu/constants";
import type { MiuChatTurn } from "@/lib/miu/types";

interface ChatHistoryTurn {
  role: "user" | "assistant";
  content: string;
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

export function useMiuChat() {
  const [turns, setTurns] = useState<MiuChatTurn[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const turnsRef = useRef<MiuChatTurn[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  const updateTurns = useCallback(
    (updater: (previous: MiuChatTurn[]) => MiuChatTurn[]) => {
      const next = updater(turnsRef.current);
      turnsRef.current = next;
      setTurns(next);
    },
    [],
  );

  const ask = useCallback(
    async (question: string) => {
      const text = question.trim();
      if (!text) return;
      if (abortRef.current) abortRef.current.abort();

      const history: ChatHistoryTurn[] = turnsRef.current
        .filter(
          (turn) =>
            turn.role === "user" ||
            (turn.role === "assistant" &&
              turn.status !== "error" &&
              turn.content.trim().length > 0),
        )
        .slice(-MIU_MAX_CHAT_TURNS)
        .map((turn) => ({ role: turn.role, content: turn.content }));

      const assistantIndex = turnsRef.current.length + 1;
      updateTurns((previous) => [
        ...previous,
        { role: "user", content: text },
        { role: "assistant", content: "", status: "streaming" },
      ]);

      const controller = new AbortController();
      abortRef.current = controller;
      setIsStreaming(true);

      try {
        const response = await fetch("/api/miu/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: text, history }),
          signal: controller.signal,
        });

        if (!response.ok) {
          const payload: unknown = await response.json().catch(() => null);
          throw new Error(
            readError(payload, "Could not get an answer right now"),
          );
        }

        let answer = "";
        const reader = response.body?.getReader();
        if (reader) {
          const decoder = new TextDecoder();
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            answer += decoder.decode(value, { stream: true });
            const snapshot = answer;
            updateTurns((previous) =>
              previous.map((turn, index) =>
                index === assistantIndex
                  ? { ...turn, content: snapshot, status: "streaming" }
                  : turn,
              ),
            );
          }
          answer += decoder.decode();
        } else {
          answer = await response.text();
        }

        const finalAnswer = answer.trim();
        if (!finalAnswer) {
          throw new Error("miu returned an empty answer");
        }
        updateTurns((previous) =>
          previous.map((turn, index) =>
            index === assistantIndex
              ? { ...turn, content: finalAnswer, status: undefined }
              : turn,
          ),
        );
      } catch (error) {
        if (controller.signal.aborted) {
          updateTurns((previous) => {
            const next = [...previous];
            const current = next[assistantIndex];
            if (
              current &&
              current.role === "assistant" &&
              current.status === "streaming"
            ) {
              if (!current.content.trim()) next.splice(assistantIndex, 1);
              else next[assistantIndex] = { ...current, status: undefined };
            }
            return next;
          });
        } else {
          const message =
            error instanceof Error && error.message
              ? error.message
              : "Could not get an answer right now";
          updateTurns((previous) =>
            previous.map((turn, index) =>
              index === assistantIndex
                ? { ...turn, content: message, status: "error" }
                : turn,
            ),
          );
        }
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
          setIsStreaming(false);
        }
      }
    },
    [updateTurns],
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
    updateTurns((previous) =>
      previous.map((turn) =>
        turn.status === "streaming" ? { ...turn, status: undefined } : turn,
      ),
    );
  }, [updateTurns]);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
    updateTurns(() => []);
  }, [updateTurns]);

  const retryLast = useCallback(async () => {
    const current = turnsRef.current;
    let lastUserIndex = -1;
    for (let index = current.length - 1; index >= 0; index -= 1) {
      if (current[index].role === "user") {
        lastUserIndex = index;
        break;
      }
    }
    if (lastUserIndex < 0) return;
    const question = current[lastUserIndex].content;
    updateTurns(() => current.slice(0, lastUserIndex));
    await ask(question);
  }, [ask, updateTurns]);

  return { turns, isStreaming, ask, stop, reset, retryLast };
}
