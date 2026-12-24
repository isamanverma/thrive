"use client";

import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Camera,
  Check,
  Loader2,
  Mic,
  Send,
  Sparkles,
} from "lucide-react";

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
import {
  SLOTS,
  SLOT_LABELS,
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
  const [input, setInput] = useState("");
  const [speechUnsupported, setSpeechUnsupported] = useState(false);
  const [answerSelection, setAnswerSelection] = useState<{
    messageId: string;
    answers: Record<string, string>;
  }>({ messageId: "", answers: {} });

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ block: "end" });
  }, [composer.messages.length, composer.isParsing]);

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
      await composer.sendMessage(text);
    },
    [input, composer],
  );

  const handleCommit = useCallback(async () => {
    const saved = await composer.commit();
    if (saved) {
      onCommitted?.(saved);
      onClose();
    }
  }, [composer, onCommitted, onClose]);

  const canCommit =
    !composer.isSaving &&
    composer.draft.title.trim().length > 0 &&
    composer.draft.ingredients.length > 0;

  const lastMessageIndex = composer.messages.length - 1;

  return (
    <DialogContent
      showCloseButton={false}
      className="flex max-h-[92dvh] w-full flex-col gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-lg"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onClose}
          aria-label="Close composer"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <DialogTitle className="text-base font-semibold">
          {editingId ? "Edit meal" : "Log meal"}
        </DialogTitle>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          disabled
          title="Photo logging coming soon"
          aria-label="Add photo (coming soon)"
        >
          <Camera className="h-4 w-4" />
        </Button>
      </div>
      <DialogDescription className="sr-only">
        Describe what you ate to build a meal entry with ingredients and
        nutrition.
      </DialogDescription>

      {/* Slot tabs */}
      <div className="flex items-center justify-around border-b border-border px-2">
        {SLOTS.map((slotOption) => {
          const isActive = composer.draft.slot === slotOption;
          return (
            <button
              key={slotOption}
              type="button"
              onClick={() => composer.updateDraft({ slot: slotOption })}
              className={cn(
                "relative px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {SLOT_LABELS[slotOption]}
              {isActive && (
                <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-primary" />
              )}
            </button>
          );
        })}
      </div>

      {/* Scrollable body */}
      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
        {composer.messages.length === 0 &&
          composer.recentEntries.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Recent meals
              </p>
              <div className="flex flex-wrap gap-1.5">
                {composer.recentEntries.slice(0, 6).map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => composer.chooseRecent(entry)}
                    className="max-w-full truncate rounded-full border border-border bg-muted/40 px-3 py-1 text-xs text-foreground transition-colors hover:bg-muted"
                  >
                    {entry.title} · {entry.macros.calories} kcal
                  </button>
                ))}
              </div>
            </div>
          )}

        <ComposerPreviewCard draft={composer.draft} />

        {/* Conversational refine thread */}
        {composer.messages.length > 0 && (
          <div className="space-y-3">
            {composer.messages.map((message, index) => {
              const isUser = message.role === "user";
              const selectedForMessage =
                answerSelection.messageId === message.id
                  ? answerSelection.answers
                  : {};
              const answeredCount = (message.questions ?? []).filter(
                (question) => selectedForMessage[question.id],
              ).length;
              return (
                <div key={message.id} className="space-y-2">
                  <div
                    className={cn(
                      "flex items-start gap-2",
                      isUser ? "justify-end" : "justify-start",
                    )}
                  >
                    {!isUser && (
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                        <Sparkles className="h-3.5 w-3.5" />
                      </span>
                    )}
                    <div
                      className={cn(
                        "max-w-[85%] rounded-2xl px-3 py-2 text-sm",
                        isUser
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-foreground",
                      )}
                    >
                      {message.content}
                    </div>
                  </div>

                  {!isUser &&
                    index === lastMessageIndex &&
                    message.questions &&
                    message.questions.length > 0 && (
                      <div className="space-y-2 pl-8">
                        {message.questions.map((question) => {
                          const selected = selectedForMessage[question.id];
                          return (
                            <div
                              key={question.id}
                              className="rounded-xl border border-border bg-background p-2.5"
                            >
                              <p className="text-xs font-medium text-foreground">
                                {question.question}
                              </p>
                              {question.options.length > 0 && (
                                <div className="mt-2 flex flex-wrap gap-1.5">
                                  {question.options.map((option) => {
                                    const active = selected === option.label;
                                    return (
                                      <button
                                        key={`${question.id}-${option.label}`}
                                        type="button"
                                        disabled={composer.isParsing}
                                        onClick={() =>
                                          setAnswerSelection((prev) => {
                                            const base =
                                              prev.messageId === message.id
                                                ? prev.answers
                                                : {};
                                            const next = { ...base };
                                            if (next[question.id] === option.label) {
                                              delete next[question.id];
                                            } else {
                                              next[question.id] = option.label;
                                            }
                                            return {
                                              messageId: message.id,
                                              answers: next,
                                            };
                                          })
                                        }
                                        className={cn(
                                          "flex flex-col items-start rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium transition-colors disabled:opacity-50",
                                          active
                                            ? "border-primary bg-primary/10 text-foreground"
                                            : "border-border bg-muted/30 text-foreground hover:bg-muted",
                                        )}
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
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}

                        {answeredCount > 0 && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={composer.isParsing}
                            onClick={() => {
                              const parts = message.questions
                                ?.filter((question) => selectedForMessage[question.id])
                                .map(
                                  (question) =>
                                    `For "${question.question}": ${selectedForMessage[question.id]}.`,
                                );
                              if (!parts || parts.length === 0) return;
                              setAnswerSelection({
                                messageId: "",
                                answers: {},
                              });
                              void composer.sendMessage(
                                `My answers: ${parts.join(" ")}`,
                              );
                            }}
                          >
                            Apply answers ({answeredCount})
                          </Button>
                        )}
                      </div>
                    )}
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        )}

        {composer.isParsing && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Thinking…
          </div>
        )}

        {composer.error && (
          <p
            role="alert"
            className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
          >
            {composer.error}
          </p>
        )}

        {composer.messages.length === 0 && (
          <p className="text-center text-xs text-muted-foreground">
            Type what you ate below, or tap a recent meal. Voice works in
            supported browsers.
          </p>
        )}
      </div>

      {/* Footer */}
      <div className="space-y-2.5 border-t border-border px-4 py-3">
        {speechUnsupported && (
          <p className="text-[11px] text-muted-foreground">
            Voice input is not supported in this browser.
          </p>
        )}

        {composer.readyToCommit && composer.messages.length > 0 && (
          <p className="text-[11px] text-muted-foreground">
            Looks good — tap Save below, or keep refining in chat.
          </p>
        )}

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <Input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={
              composer.messages.length === 0
                ? "Describe your meal (e.g. '2 eggs and toast')"
                : "Refine (e.g. 'plus coffee')"
            }
            className="h-10 flex-1 rounded-full"
            aria-label="Describe or refine your meal"
            disabled={composer.isParsing}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            onClick={speech.toggleListening}
            className={cn(
              "rounded-full",
              speech.isListening && "bg-primary/15 text-primary",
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
            className="rounded-full"
            aria-label="Send message"
          >
            {composer.isParsing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </form>

        <Button
          type="button"
          size="lg"
          onClick={handleCommit}
          disabled={!canCommit}
          className="w-full rounded-full"
        >
          {composer.isSaving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Check className="h-4 w-4" />
          )}
          {editingId ? "Save changes" : `Save to ${composer.slotLabel}`} ·{" "}
          {composer.draft.macros.calories} kcal
        </Button>
      </div>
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
