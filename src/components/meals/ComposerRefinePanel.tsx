"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AlertCircle, Loader2, Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

import type { RefineAnswer, RefineQuestion } from "./types";

interface ComposerRefinePanelProps {
  questions: RefineQuestion[];
  isLoading: boolean;
  isSearching: boolean;
  error: string | null;
  onSubmit: (answers: RefineAnswer[]) => void | Promise<void>;
  onRetryLoad: () => void | Promise<void>;
  onCancel: () => void;
}

interface RefineAnswersFormProps {
  questions: RefineQuestion[];
  isSearching: boolean;
  error: string | null;
  onSubmit: (answers: RefineAnswer[]) => void | Promise<void>;
  onRetryLoad: () => void | Promise<void>;
}

function RefineAnswersForm({
  questions,
  isSearching,
  error,
  onSubmit,
  onRetryLoad,
}: RefineAnswersFormProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [custom, setCustom] = useState<Record<string, string>>({});

  const selectOption = (questionId: string, label: string) => {
    if (isSearching) return;
    setCustom((prev) => ({ ...prev, [questionId]: "" }));
    setAnswers((prev) => ({ ...prev, [questionId]: label }));
  };

  const changeCustom = (questionId: string, value: string) => {
    if (isSearching) return;
    setCustom((prev) => ({ ...prev, [questionId]: value }));
    setAnswers((prev) => {
      const next = { ...prev };
      const trimmed = value.trim();
      if (trimmed) next[questionId] = trimmed;
      else delete next[questionId];
      return next;
    });
  };

  const payload: RefineAnswer[] = questions.flatMap((question) => {
    const answer = answers[question.id]?.trim();
    return answer ? [{ question: question.question, answer }] : [];
  });
  const canSubmit = payload.length > 0 && !isSearching;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;
    void onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {questions.length > 0 && (
        <div className="space-y-2.5">
          {questions.map((question) => {
            const hasCustom = Boolean(custom[question.id]?.trim());
            const showCustomInput =
              question.allowCustom || question.reason === "brand";
            const customLabel =
              question.reason === "brand" ? "Brand or details" : "Your answer";
            return (
              <div
                key={question.id}
                role="group"
                aria-label={question.question}
                className="space-y-1.5"
              >
                <p className="text-xs font-medium leading-snug text-foreground">
                  {question.question}
                  {question.ingredientName && (
                    <span className="ml-1.5 font-normal text-muted-foreground">
                      · {question.ingredientName}
                    </span>
                  )}
                </p>
                {question.options.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {question.options.map((option) => {
                      const selected =
                        !hasCustom && answers[question.id] === option.label;
                      return (
                        <button
                          key={`${question.id}-${option.label}`}
                          type="button"
                          data-refine-option
                          aria-pressed={selected}
                          disabled={isSearching}
                          onClick={() =>
                            selectOption(question.id, option.label)
                          }
                          className={cn(
                            "inline-flex min-h-11 items-center rounded-full border px-3 py-1 text-left text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-50 sm:min-h-8 sm:px-2.5",
                            selected
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-border/70 bg-background text-foreground hover:border-primary/40 hover:bg-primary/5",
                          )}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                )}
                {showCustomInput && (
                  <Input
                    value={custom[question.id] ?? ""}
                    onChange={(event) =>
                      changeCustom(question.id, event.target.value)
                    }
                    placeholder={customLabel}
                    aria-label={`${customLabel} for: ${question.question}`}
                    disabled={isSearching}
                    maxLength={120}
                    className="h-11 max-w-xs rounded-xl text-sm sm:h-9"
                  />
                )}
              </div>
            );
          })}
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/[0.06] px-3 py-2 text-xs font-medium text-destructive"
        >
          <AlertCircle
            className="mt-0.5 size-3.5 shrink-0"
            aria-hidden="true"
          />
          <span>{error}</span>
        </p>
      )}

      {questions.length > 0 ? (
        <div className="flex items-center gap-2">
          <Button
            type="submit"
            size="sm"
            disabled={!canSubmit}
            className="h-11 gap-1.5 rounded-full px-3.5 text-xs font-semibold sm:h-9"
          >
            {isSearching ? (
              <Loader2
                className="size-3.5 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            ) : (
              <Search className="size-3.5" aria-hidden="true" />
            )}
            {isSearching ? "Searching…" : "Search & update"}
          </Button>
        </div>
      ) : error ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void onRetryLoad()}
          className="h-11 rounded-full px-3.5 text-xs font-semibold sm:h-9"
        >
          Try again
        </Button>
      ) : null}
    </form>
  );
}

export function ComposerRefinePanel({
  questions,
  isLoading,
  isSearching,
  error,
  onSubmit,
  onRetryLoad,
  onCancel,
}: ComposerRefinePanelProps) {
  const panelRef = useRef<HTMLElement | null>(null);
  const questionsKey = questions
    .map((question) => `${question.id}:${question.question}`)
    .join("|");

  // Focus the panel while loading, then the first option once questions load.
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    if (isLoading) {
      panel.focus({ preventScroll: true });
      return;
    }
    const firstOption = panel.querySelector<HTMLElement>(
      "[data-refine-option]",
    );
    (firstOption ?? panel).focus({ preventScroll: true });
  }, [isLoading, questions]);

  const loadedStatus = isLoading
    ? ""
    : isSearching
      ? "Searching nutrition data"
      : questions.length > 0
        ? `${questions.length} ${questions.length === 1 ? "question" : "questions"} loaded`
        : "";

  return (
    <section
      ref={panelRef}
      tabIndex={-1}
      data-refine-panel
      aria-label="Refine meal estimate"
      className="relative shrink-0 border-t border-border/60 bg-muted/20 outline-none"
    >
      <span role="status" aria-live="polite" className="sr-only">
        {loadedStatus}
      </span>

      <button
        type="button"
        onClick={onCancel}
        aria-label="Close questions"
        className="absolute right-3 top-2 z-10 inline-flex size-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:size-9"
      >
        <X className="size-4" aria-hidden="true" />
      </button>

      <div className="max-h-[34dvh] overflow-y-auto overscroll-contain px-4 py-3 pr-14 [scrollbar-width:thin] sm:pr-12 md:max-h-[42dvh] md:px-5 md:pr-12">
        {isLoading ? (
          <div
            role="status"
            aria-live="polite"
            className="flex min-h-11 items-center gap-2 py-0.5 text-xs font-medium text-muted-foreground"
          >
            <Loader2
              className="size-3.5 animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
            Checking assumptions…
          </div>
        ) : (
          <RefineAnswersForm
            key={questionsKey}
            questions={questions}
            isSearching={isSearching}
            error={error}
            onSubmit={onSubmit}
            onRetryLoad={onRetryLoad}
          />
        )}
      </div>
    </section>
  );
}
