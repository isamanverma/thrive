"use client";

import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  Check,
  CheckCircle2,
  Loader2,
  Mic,
  Send,
  Bot,
  Utensils,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";

import { BlurFade } from "@/components/magicui/blur-fade";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

import { ComposerPreviewCard } from "./ComposerPreviewCard";
import { MealReceiptSheet } from "./MealReceiptSheet";
import {
  SLOTS,
  SLOT_LABELS,
  type ClarifyQuestion,
  type MealComposerModalProps,
} from "./types";
import { useMealComposer } from "./useMealComposer";
import { useSpeechToText } from "./useSpeechToText";

function MealComposerContent({
  onClose,
  date,
  slot,
  initialDraft,
  editingId,
  onCommitted,
}: Omit<MealComposerModalProps, "open">) {
  const composer = useMealComposer({ date, slot, initialDraft, editingId });
  const prefersReducedMotion = useReducedMotion();
  const [input, setInput] = useState("");
  const [speechUnsupported, setSpeechUnsupported] = useState(false);
  const [answerProgress, setAnswerProgress] = useState<{
    messageId: string;
    answers: Record<string, string>;
  }>({ messageId: "", answers: {} });
  const [receiptOpen, setReceiptOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ block: "end" });
  }, [composer.messages.length, composer.isParsing, answerProgress]);

  const speech = useSpeechToText(
    (text) => setInput((prev) => (prev ? `${prev} ${text}` : text)),
    () => setSpeechUnsupported(true),
  );

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const text = input.trim();
      if (!text || composer.isParsing) return;
      setInput("");
      setAnswerProgress({ messageId: "", answers: {} });
      await composer.sendMessage(text);
    },
    [input, composer],
  );

  const handleSelectOption = useCallback(
    (messageId: string, question: ClarifyQuestion, label: string) => {
      if (composer.isParsing) return;
      const base =
        answerProgress.messageId === messageId ? answerProgress.answers : {};
      const nextAnswers = { ...base, [question.id]: label };
      const questions =
        composer.messages.find((message) => message.id === messageId)
          ?.questions ?? [];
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
      void composer.sendMessage(`My answers: ${parts.join(" ")}`, {
        displayContent: `My answers: ${summary}`,
      });
    },
    [answerProgress, composer],
  );

  const handleCommit = useCallback(
    async (overrideCompleted?: boolean) => {
      const saved = await composer.commit(overrideCompleted);
      if (saved) {
        const slotLabel = SLOT_LABELS[saved.slot].toLowerCase();
        toast.success(
          saved.completed
            ? `Logged to ${slotLabel}`
            : `Planned for ${slotLabel}`,
        );
        onCommitted?.(saved);
        onClose();
      }
    },
    [composer, onCommitted, onClose],
  );

  const canCommit =
    !composer.isSaving &&
    composer.draft.title.trim().length > 0 &&
    composer.draft.ingredients.length > 0;
  const isPlanned = composer.draft.completed === false;

  const lastMessageIndex = composer.messages.length - 1;

  const tabTransition = prefersReducedMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 380, damping: 32 };

  return (
    <DialogContent
      showCloseButton={false}
      className="flex max-h-[92dvh] w-full flex-col gap-0 overflow-hidden rounded-2xl border border-border bg-popover p-0 shadow-lg sm:max-w-lg"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-border/50 px-4 py-3">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onClose}
          aria-label="Close composer"
          className="rounded-full text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex flex-col items-center text-center">
          <DialogTitle className="text-base font-semibold tracking-tight">
            {editingId ? "Edit meal" : "Log meal"}
          </DialogTitle>
        </div>
        <span className="size-8" aria-hidden="true" />
      </div>
      <DialogDescription className="sr-only">
        Describe what you ate to build a meal entry with ingredients and
        nutrition.
      </DialogDescription>

      {/* Slot tabs */}
      <div className="px-4 pt-3">
        <div
          role="tablist"
          aria-label="Meal slot"
          className="flex items-center gap-5 border-b border-border/50"
        >
          {SLOTS.map((slotOption) => {
            const isActive = composer.draft.slot === slotOption;
            return (
              <button
                key={slotOption}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => composer.updateDraft({ slot: slotOption })}
                className={cn(
                  "relative -mb-px pb-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:text-primary sm:text-sm",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {SLOT_LABELS[slotOption]}
                {isActive && (
                  <motion.span
                    layoutId="composer-slot-tab"
                    className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-primary"
                    transition={tabTransition}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable body */}
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4">
        {composer.messages.length === 0 &&
          composer.recentEntries.length > 0 && (
            <BlurFade duration={0.35} offset={4}>
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-muted-foreground">
                  Recent meals
                </p>
                <div className="flex flex-wrap gap-x-1 gap-y-1">
                  {composer.recentEntries.slice(0, 6).map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => composer.chooseRecent(entry)}
                      className="max-w-full truncate rounded-full px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                    >
                      {entry.title} ·{" "}
                      <span className="tabular-nums">
                        {entry.macros.calories} kcal
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </BlurFade>
          )}

        <ComposerPreviewCard
          draft={composer.draft}
          entryId={editingId}
          onOpenReceipt={() => setReceiptOpen(true)}
        />

        {/* Conversational refine thread */}
        {composer.messages.length > 0 && (
          <div className="space-y-3">
            {composer.messages.map((message, index) => {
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
                <BlurFade key={message.id} duration={0.3} offset={6}>
                  <div className="space-y-2">
                    <div
                      className={cn(
                        "flex items-start gap-2",
                        isUser ? "justify-end" : "justify-start",
                      )}
                    >
                      {!isUser && (
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                          <Bot className="h-3 w-3" />
                        </span>
                      )}
                      {isUser ? (
                        <div className="max-w-[85%] rounded-2xl bg-primary/10 px-3.5 py-2 text-sm leading-relaxed text-foreground">
                          {message.displayContent ?? message.content}
                        </div>
                      ) : (
                        <p className="max-w-[90%] pt-0.5 text-sm leading-relaxed text-foreground">
                          {message.content}
                        </p>
                      )}
                    </div>

                    {!isUser &&
                      index === lastMessageIndex &&
                      currentQuestion && (
                        <div className="space-y-2.5 pl-8">
                          {answeredQuestions.length > 0 && (
                            <ul className="space-y-1">
                              {answeredQuestions.map((question) => (
                                <li
                                  key={question.id}
                                  className="flex items-start gap-1.5 text-[11px] leading-relaxed text-muted-foreground"
                                >
                                  <Check className="mt-0.5 h-3 w-3 shrink-0 text-primary" />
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
                            <p className="text-[11px] font-medium text-muted-foreground">
                              Question {answeredQuestions.length + 1} of{" "}
                              {questions.length}
                            </p>
                            <p className="text-xs font-medium text-foreground">
                              {currentQuestion.question}
                            </p>
                            {currentQuestion.options.length > 0 ? (
                              <div className="flex flex-wrap gap-1.5">
                                {currentQuestion.options.map(
                                  (option, optionIndex) => (
                                    <BlurFade
                                      key={`${message.id}-${currentQuestion.id}-${option.label}`}
                                      delay={0.03 * optionIndex}
                                      duration={0.25}
                                      offset={4}
                                      className="inline-flex"
                                    >
                                      <button
                                        type="button"
                                        disabled={composer.isParsing}
                                        onClick={() =>
                                          handleSelectOption(
                                            message.id,
                                            currentQuestion,
                                            option.label,
                                          )
                                        }
                                        className="inline-flex items-center gap-1.5 rounded-full bg-muted/50 px-3 py-1.5 text-left text-xs font-medium text-foreground transition-colors hover:bg-primary/15 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-50"
                                      >
                                        <span>{option.label}</span>
                                        {typeof option.caloriesDelta ===
                                          "number" && (
                                          <span className="text-[10px] font-normal text-muted-foreground">
                                            {option.caloriesDelta > 0
                                              ? `+${option.caloriesDelta}`
                                              : `${option.caloriesDelta}`}{" "}
                                            kcal
                                          </span>
                                        )}
                                      </button>
                                    </BlurFade>
                                  ),
                                )}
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
                </BlurFade>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        )}

        {composer.isParsing && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-2 pl-8 text-xs"
          >
            <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
            <span className="text-xs font-medium text-muted-foreground">
              Thinking…
            </span>
          </div>
        )}

        {composer.error && (
          <p
            role="alert"
            className="flex items-start gap-2 px-1 text-xs text-destructive"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{composer.error}</span>
          </p>
        )}

        {composer.messages.length === 0 && (
          <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
            <Bot className="h-3 w-3 shrink-0 text-primary/70" />
            Type what you ate below, or tap a recent meal. Voice works in
            supported browsers.
          </p>
        )}
      </div>

      {/* Footer */}
      <div className="space-y-2.5 border-t border-border/50 px-4 py-3">
        {speechUnsupported && (
          <p className="text-[11px] text-muted-foreground">
            Voice input is not supported in this browser.
          </p>
        )}

        {composer.readyToCommit && composer.messages.length > 0 && (
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            Looks good — choose Ate it or Plan it below, or keep refining in chat.
          </p>
        )}

        <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
          <Input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={
              composer.messages.length === 0
                ? "Describe your meal (e.g. '2 eggs and toast')"
                : "Refine (e.g. 'plus coffee')"
            }
            className="h-11 flex-1 rounded-full border-border/60 bg-muted/40 px-4 text-sm focus-visible:bg-background"
            aria-label="Describe or refine your meal"
            disabled={composer.isParsing}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            onClick={speech.toggleListening}
            aria-pressed={speech.isListening}
            className={cn(
              "h-10 w-10 shrink-0 rounded-full text-muted-foreground hover:bg-muted/50 hover:text-foreground",
              speech.isListening &&
                "animate-pulse bg-primary/15 text-primary motion-reduce:animate-none",
            )}
            aria-label={
              speech.isListening ? "Stop voice input" : "Start voice input"
            }
            title="Voice input"
          >
            <Mic className="h-4 w-4" />
          </Button>
          <Button
            type="submit"
            size="icon-lg"
            disabled={!input.trim() || composer.isParsing}
            className="h-10 w-10 shrink-0 rounded-full"
            aria-label="Send message"
          >
            {composer.isParsing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </form>

        <div className="flex items-center justify-between gap-2">
          <div
            role="group"
            aria-label="Save this meal as"
            className="inline-flex items-center rounded-full bg-muted/60 p-0.5"
          >
            <button
              type="button"
              aria-pressed={!isPlanned}
              disabled={composer.isSaving}
              onClick={() => composer.updateDraft({ completed: true })}
              className={cn(
                "inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:opacity-50",
                !isPlanned
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Utensils className="size-3.5" aria-hidden="true" />
              Ate it
            </button>
            <button
              type="button"
              aria-pressed={isPlanned}
              disabled={composer.isSaving}
              onClick={() => composer.updateDraft({ completed: false })}
              className={cn(
                "inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:opacity-50",
                isPlanned
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <CalendarDays className="size-3.5" aria-hidden="true" />
              Plan it
            </button>
          </div>
          <span className="hidden text-right text-[11px] text-muted-foreground min-[380px]:block">
            {isPlanned
              ? "Shown as planned until eaten"
              : "Counts toward your daily totals"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {!editingId && (
            <Button
              type="button"
              variant="outline"
              onClick={() => void handleCommit(isPlanned ? true : false)}
              disabled={!canCommit}
              className="h-11 flex-1 gap-1.5 rounded-full px-3 text-sm font-semibold"
            >
              {isPlanned ? (
                <Utensils className="size-4" aria-hidden="true" />
              ) : (
                <CalendarDays className="size-4" aria-hidden="true" />
              )}
              {isPlanned ? "Ate it" : "Plan it"}
            </Button>
          )}
          <Button
            type="button"
            onClick={() => void handleCommit(isPlanned ? false : true)}
            disabled={!canCommit}
            className="h-11 flex-[1.4] gap-2 rounded-full px-4 text-sm font-semibold"
          >
            {composer.isSaving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isPlanned ? (
              <CalendarDays className="h-4 w-4" />
            ) : (
              <Check className="h-4 w-4" />
            )}
            {editingId ? "Save changes" : isPlanned ? "Plan it" : "Ate it"} ·{" "}
            {composer.draft.macros.calories} kcal
          </Button>
        </div>
        <span role="status" aria-live="polite" className="sr-only">
          {composer.isSaving
            ? "Saving meal"
            : composer.error
              ? composer.error
              : ""}
        </span>
      </div>

      <MealReceiptSheet
        open={receiptOpen}
        onOpenChange={setReceiptOpen}
        draft={{
          ...composer.draft,
          chatNote:
            composer.draft.chatNote ??
            composer.messages.find((message) => message.role === "user")
              ?.content,
          transcript: composer.messages.map((message) => ({
            role: message.role,
            content: message.questions?.length
              ? message.questions
                  .map((question) => question.question)
                  .join(" ")
              : message.content,
          })),
        }}
        onDraftChange={(patch) => composer.updateDraft(patch)}
      />
    </DialogContent>
  );
}

export function MealComposerModal({
  open,
  onClose,
  date,
  slot,
  initialDraft,
  editingId,
  onCommitted,
}: MealComposerModalProps) {
  if (!open) return null;

  return (
    <Dialog
      open
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <MealComposerContent
        onClose={onClose}
        date={date}
        slot={slot}
        initialDraft={initialDraft}
        editingId={editingId}
        onCommitted={onCommitted}
      />
    </Dialog>
  );
}
