"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw, Square } from "lucide-react";

import type { MiuChatTurn } from "@/lib/miu/types";
import { cn } from "@/lib/utils";

import { MiuInputHeader } from "./MiuInputHeader";

const EXAMPLE_QUESTIONS = [
  "What's left today?",
  "What did I eat yesterday?",
  "How much protein today?",
  "What's my weight trend?",
];

export function MiuChatView({
  turns,
  isStreaming,
  onAsk,
  onStop,
  onRetry,
  onBack,
}: {
  turns: MiuChatTurn[];
  isStreaming: boolean;
  onAsk: (question: string) => void;
  onStop: () => void;
  onRetry: () => void;
  onBack: () => void;
}) {
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [turns]);

  const submit = useCallback(() => {
    if (isStreaming) return;
    const question = input.trim();
    if (!question) return;
    setInput("");
    onAsk(question);
    inputRef.current?.focus();
  }, [input, isStreaming, onAsk]);

  const askExample = (question: string) => {
    if (isStreaming) return;
    onAsk(question);
    inputRef.current?.focus();
  };

  const handleBack = () => {
    onStop();
    onBack();
  };

  const lastTurn = turns[turns.length - 1];

  return (
    <>

      <div
        ref={scrollRef}
        className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3 py-3 sm:px-3.5"
        aria-live="polite"
        aria-busy={isStreaming}
      >
        {turns.length === 0 ? (
          <div className="space-y-3 px-1 py-2">
            <div>
              <p className="text-sm font-medium text-foreground">
                Ask miu about your last 30 days.
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Answers use your logged meals, targets, weight, exercise and
                streak. Try one of these:
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {EXAMPLE_QUESTIONS.map((question) => (
                <button
                  key={question}
                  type="button"
                  onClick={() => askExample(question)}
                  className="rounded-full border border-border/70 bg-background px-2.5 py-1.5 text-xs text-foreground transition-colors hover:border-primary/40 hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        ) : (
          turns.map((turn, index) => {
            const isLast = index === turns.length - 1;
            if (turn.role === "user") {
              return (
                <div key={index} className="flex justify-end">
                  <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-sm text-primary-foreground">
                    {turn.content}
                  </p>
                </div>
              );
            }
            const streaming = turn.status === "streaming";
            const failed = turn.status === "error";
            return (
              <div key={index} className="flex justify-start">
                <div
                  className={cn(
                    "max-w-[92%] rounded-2xl rounded-bl-md border px-3.5 py-2 text-sm whitespace-pre-wrap",
                    failed
                      ? "border-destructive/40 bg-destructive/5 text-foreground"
                      : "border-border/70 bg-background text-foreground",
                  )}
                >
                  {streaming && !turn.content ? (
                    <span className="text-muted-foreground motion-safe:animate-pulse">
                      Thinking…
                    </span>
                  ) : (
                    <span>
                      {turn.content}
                      {streaming && (
                        <span
                          aria-hidden="true"
                          className="ml-0.5 inline-block text-primary motion-safe:animate-pulse"
                        >
                          ▍
                        </span>
                      )}
                    </span>
                  )}
                  {failed && isLast && (
                    <div className="mt-2">
                      <button
                        type="button"
                        onClick={() => void onRetry()}
                        className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-background px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <RotateCcw className="size-3" aria-hidden="true" />
                        Try again
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
        {lastTurn?.status === "streaming" && !lastTurn.content && (
          <span className="sr-only">miu is thinking</span>
        )}
      </div>
      <MiuInputHeader
        inputRef={inputRef}
        value={input}
        onChange={setInput}
        onSubmit={submit}
        placeholder={
          turns.length > 0
            ? "Ask a follow-up…"
            : "Ask about your meals, workouts or weight…"
        }
        ariaLabel="Ask miu a question"
        icon="sparkles"
        onBack={handleBack}
        backLabel="Back to commands"
        showSubmit
        submitLabel="Send"
        submitDisabled={isStreaming}
        right={
          isStreaming ? (
            <button
              type="button"
              onClick={onStop}
              className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full border border-border/70 bg-background px-2.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Square className="size-2.5 fill-current" aria-hidden="true" />
              Stop
            </button>
          ) : undefined
        }
      />

    </>
  );
}
