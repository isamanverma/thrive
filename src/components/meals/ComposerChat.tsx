"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import Image from "next/image";
import {
  AlertCircle,
  Check,
  ExternalLink,
  Loader2,
  Mic,
  Send,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

import { sanitizeSourceUrl } from "./refineClient";
import type {
  ClarifyQuestion,
  ComposerMessage,
  MealEntryView,
} from "./types";
import { useSpeechToText } from "./useSpeechToText";

interface ComposerChatProps {
  messages: ComposerMessage[];
  recentEntries: MealEntryView[];
  hasDraftContent: boolean;
  isParsing: boolean;
  disabled?: boolean;
  error: string | null;
  isEditingExisting: boolean;
  aboveInput?: ReactNode;
  onSendMessage: (
    text: string,
    options?: { displayContent?: string },
  ) => void | Promise<void>;
  onChooseRecent: (entry: MealEntryView) => void;
}

const SUGGESTIONS = [
  "2 eggs, 2 slices sourdough toast with butter",
  "150g grilled chicken with rice and salad",
  "Oats with 200ml milk, banana and peanut butter",
] as const;

export function ComposerChat({
  messages,
  recentEntries,
  hasDraftContent,
  isParsing,
  disabled = false,
  error,
  isEditingExisting,
  aboveInput,
  onSendMessage,
  onChooseRecent,
}: ComposerChatProps) {
  const [input, setInput] = useState("");
  const [speechUnsupported, setSpeechUnsupported] = useState(false);
  const [answerProgress, setAnswerProgress] = useState<{
    messageId: string;
    answers: Record<string, string>;
  }>({ messageId: "", answers: {} });
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const locked = isParsing || disabled;

  const {
    isListening: isSpeechListening,
    toggleListening: toggleSpeech,
    stopListening: stopSpeech,
  } = useSpeechToText(
    (text) => setInput((prev) => (prev ? `${prev} ${text}` : text)),
    () => setSpeechUnsupported(true),
  );

  useEffect(() => {
    const el = chatScrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length, isParsing, answerProgress, error]);

  useEffect(() => {
    if (locked && isSpeechListening) stopSpeech();
  }, [locked, isSpeechListening, stopSpeech]);

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const text = input.trim();
      if (!text || isParsing || disabled) return;
      setInput("");
      setAnswerProgress({ messageId: "", answers: {} });
      void onSendMessage(text);
    },
    [input, isParsing, disabled, onSendMessage],
  );

  const handleSelectOption = useCallback(
    (messageId: string, question: ClarifyQuestion, label: string) => {
      if (isParsing || disabled) return;
      const base =
        answerProgress.messageId === messageId ? answerProgress.answers : {};
      const nextAnswers = { ...base, [question.id]: label };
      const questions =
        messages.find((message) => message.id === messageId)?.questions ?? [];
      if (questions.length === 0) return;

      const allAnswered = questions.every((item) => nextAnswers[item.id]);
      if (!allAnswered) {
        setAnswerProgress({ messageId, answers: nextAnswers });
        return;
      }

      const parts = questions.map(
        (item) => `For "${item.question}": ${nextAnswers[item.id]}.`,
      );
      const summary = questions
        .map((item) => nextAnswers[item.id])
        .filter(Boolean)
        .join(" · ");
      setAnswerProgress({ messageId: "", answers: {} });
      void onSendMessage(`My answers: ${parts.join(" ")}`, {
        displayContent: `My answers: ${summary}`,
      });
    },
    [answerProgress, isParsing, disabled, messages, onSendMessage],
  );

  const lastMessageIndex = messages.length - 1;
  const showIntro = messages.length === 0 && !hasDraftContent;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Scrollable chat body */}
      <div
        ref={chatScrollRef}
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        aria-label="Meal conversation"
        className="min-h-0 flex-1 space-y-3.5 overflow-y-auto overscroll-contain px-4 py-3.5 md:px-5"
      >
        {showIntro && (
          <div className="rounded-2xl border border-dashed border-border/70 bg-muted/15 p-4">
            <div className="flex items-start gap-2.5">
              <Image
                src="/mascot/thinking.webp"
                alt=""
                width={40}
                height={40}
                className="size-10 shrink-0 object-contain"
              />
              <p className="min-w-0 text-sm font-semibold tracking-tight">
                Just describe what you ate
              </p>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  disabled={locked}
                  onClick={() => void onSendMessage(suggestion)}
                  className="rounded-full border border-border/70 bg-background px-2.5 py-1.5 text-left text-[11px] font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-50"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.length === 0 && recentEntries.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Recent
            </p>
            <div className="flex flex-wrap gap-1.5">
              {recentEntries.slice(0, 4).map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => onChooseRecent(entry)}
                  disabled={locked}
                  className="max-w-full truncate rounded-full border border-border/60 bg-muted/30 px-2.5 py-1.5 text-[11px] font-medium text-foreground/80 transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-50"
                >
                  {entry.title}{" "}
                  <span className="tabular-nums text-muted-foreground">
                    · {entry.macros.calories} kcal
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.length > 0 && (
          <div className="space-y-3">
            {messages.map((message, index) => {
              const isUser = message.role === "user";
              const selectedForMessage =
                answerProgress.messageId === message.id
                  ? answerProgress.answers
                  : {};
              const questions = message.questions ?? [];
              const answeredQuestions = questions.filter(
                (question) => selectedForMessage[question.id],
              );
              const currentQuestion = questions.find(
                (question) => !selectedForMessage[question.id],
              );

              return (
                <div key={message.id} className="space-y-2">
                  <div
                    className={cn(
                      "flex items-start gap-2",
                      isUser ? "justify-end" : "justify-start",
                    )}
                  >
                    {!isUser && (
                      <Image
                        src="/mascot/cow-face.webp"
                        alt=""
                        aria-hidden="true"
                        width={28}
                        height={28}
                        className="mt-0.5 size-7 shrink-0 rounded-full bg-primary/10 object-contain p-0.5"
                      />
                    )}
                    {isUser ? (
                      <div className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-xs font-medium leading-relaxed text-primary-foreground shadow-sm sm:text-sm">
                        {message.displayContent ?? message.content}
                      </div>
                    ) : (
                      <div className="min-w-0 max-w-[90%] space-y-1">
                        <p className="rounded-2xl rounded-bl-md border border-border/50 bg-muted/30 px-3.5 py-2 text-xs leading-relaxed text-foreground sm:text-sm">
                          {message.content}
                        </p>
                        {message.sources && message.sources.length > 0 && (
                          <ul
                            aria-label="Sources"
                            className="flex flex-wrap gap-x-2.5 gap-y-1 pl-1"
                          >
                            {message.sources.map((source) => {
                              const href = sanitizeSourceUrl(source.url);
                              if (!href) return null;
                              return (
                                <li key={href} className="min-w-0 max-w-full">
                                  <a
                                    href={href}
                                    target="_blank"
                                    rel="noreferrer noopener"
                                    title={source.title}
                                    className="inline-flex max-w-[200px] items-center gap-1 rounded-sm text-[11px] font-medium text-muted-foreground underline decoration-border underline-offset-2 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                                  >
                                    <ExternalLink
                                      className="size-3 shrink-0"
                                      aria-hidden="true"
                                    />
                                    <span className="truncate">
                                      {source.title}
                                    </span>
                                    <span className="sr-only">
                                      {" "}
                                      (opens in new tab)
                                    </span>
                                  </a>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>

                  {!isUser &&
                    index === lastMessageIndex &&
                    currentQuestion && (
                      <div className="ml-8 space-y-2 rounded-2xl border border-primary/20 bg-primary/[0.04] p-3">
                        {answeredQuestions.length > 0 && (
                          <ul className="space-y-1">
                            {answeredQuestions.map((question) => (
                              <li
                                key={question.id}
                                className="flex items-start gap-1.5 text-[11px] leading-relaxed text-muted-foreground"
                              >
                                <Check className="mt-0.5 size-3 shrink-0 text-primary" aria-hidden="true" />
                                <span className="min-w-0">
                                  {question.question}{" "}
                                  <span className="font-medium text-foreground">
                                    {selectedForMessage[question.id]}
                                  </span>
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                        <div className="space-y-1.5">
                          <p className="text-xs font-medium leading-snug text-foreground">
                            {currentQuestion.question}
                          </p>
                          {currentQuestion.options.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5">
                              {currentQuestion.options.map((option) => (
                                <button
                                  key={`${message.id}-${currentQuestion.id}-${option.label}`}
                                  type="button"
                                  disabled={locked}
                                  onClick={() =>
                                    handleSelectOption(
                                      message.id,
                                      currentQuestion,
                                      option.label,
                                    )
                                  }
                                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border/70 bg-background px-3 py-1.5 text-left text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-50"
                                >
                                  <span>{option.label}</span>
                                  {typeof option.caloriesDelta === "number" && (
                                    <span
                                      className={cn(
                                        "text-[10px] font-normal tabular-nums",
                                        option.caloriesDelta > 0
                                          ? "text-amber-700 dark:text-amber-400"
                                          : option.caloriesDelta < 0
                                            ? "text-emerald-700 dark:text-emerald-400"
                                            : "text-muted-foreground",
                                      )}
                                    >
                                      {option.caloriesDelta > 0
                                        ? `+${option.caloriesDelta}`
                                        : option.caloriesDelta}{" "}
                                      kcal
                                    </span>
                                  )}
                                </button>
                              ))}
                            </div>
                          ) : (
                            <p className="text-[11px] text-muted-foreground">
                              Type your answer below to continue.
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                </div>
              );
            })}
          </div>
        )}

        {isParsing && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-2 pl-1 text-xs"
          >
            <Image
              src="/mascot/thinking.webp"
              alt=""
              width={32}
              height={32}
              className="size-8 shrink-0 animate-pulse object-contain motion-reduce:animate-none"
            />
            <span className="rounded-2xl border border-border/50 bg-muted/30 px-3.5 py-2 text-xs font-medium text-muted-foreground">
              Updating your meal…
            </span>
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/[0.06] px-3 py-2 text-xs font-medium text-destructive"
          >
            <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}
      </div>

      {aboveInput}

      {/* Composer input */}
      <div className="shrink-0 space-y-2 border-t border-border/60 bg-background/80 px-4 py-3 md:px-5">
        {speechUnsupported && (
          <p className="text-[11px] text-muted-foreground">
            Voice input is not supported in this browser.
          </p>
        )}
        <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
          <Input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={
              isEditingExisting
                ? "Ask Thrive to change this meal…"
                : messages.length === 0
                  ? "Describe your meal…"
                  : "Refine your meal…"
            }
            className="h-11 flex-1 rounded-2xl border-border/70 bg-muted/30 px-3.5 text-sm focus-visible:bg-background"
            aria-label="Describe or refine your meal"
            disabled={locked}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleSpeech}
            disabled={locked}
            aria-pressed={isSpeechListening}
            className={cn(
              "size-11 shrink-0 rounded-full text-muted-foreground hover:bg-muted/60 hover:text-foreground",
              isSpeechListening &&
                "animate-pulse bg-primary/15 text-primary motion-reduce:animate-none",
            )}
            aria-label={
              isSpeechListening ? "Stop voice input" : "Start voice input"
            }
            title="Voice input"
          >
            <Mic className="size-4" aria-hidden="true" />
          </Button>
          <Button
            type="submit"
            size="icon"
            disabled={!input.trim() || locked}
            className="size-11 shrink-0 rounded-full"
            aria-label="Send message"
          >
            {isParsing ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="size-4" aria-hidden="true" />
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
