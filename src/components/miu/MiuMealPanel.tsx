"use client";

import { useRef, useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";

import type { ComposerInitialDraft } from "@/components/meals/types";
import type { MealEntryView, Slot } from "@/lib/mealEntry";
import { formatNumber } from "@/lib/format";
import {
  formatMiuDateLabel,
  formatMiuKcal,
  MIU_SLOT_LABELS,
} from "@/lib/miu/format";
import { toComposerInitialDraft } from "@/lib/miu/mealDraft";

import { MiuInputHeader } from "./MiuInputHeader";
import { MiuMealConfirmCard } from "./MiuMealConfirmCard";
import { useMiuMealFlow } from "./hooks/useMiuMealFlow";

export function MiuMealPanel({
  mode,
  todayKey,
  nowHour,
  onBack,
  onSaved,
  onOpenComposer,
}: {
  mode: "log" | "plan";
  todayKey: string;
  nowHour: number;
  onBack: () => void;
  onSaved: (entry: MealEntryView, action: "log" | "plan") => void;
  onOpenComposer: (payload: {
    date: string;
    slot: Slot;
    initialDraft: ComposerInitialDraft;
  }) => void;
}) {
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const flow = useMiuMealFlow({ mode, todayKey, nowHour, onSaved });

  const busy = flow.stage === "parsing" || flow.stage === "saving";

  const handleSubmit = () => {
    if (busy) return;
    const trimmed = input.trim();
    if (flow.stage === "confirm" && flow.draft) {
      if (!trimmed || trimmed === flow.lastParsedInput) {
        void flow.save(flow.draft.completed);
        return;
      }
      void flow.submit(trimmed);
      return;
    }
    if (flow.stage === "clarify") {
      if (!trimmed) return;
      setInput("");
      void flow.submit(trimmed);
      return;
    }
    void flow.submit(trimmed);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace" && input === "" && flow.stage !== "parsing" && flow.stage !== "saving") {
      event.preventDefault();
      flow.reset();
      onBack();
    }
  };

  const placeholder =
    flow.stage === "parsing"
      ? "Estimating nutrition…"
      : flow.stage === "saving"
        ? "Saving…"
        : flow.stage === "clarify"
          ? "Type your answer or pick an option…"
          : flow.stage === "confirm"
            ? "Press ↵ to confirm, or type a new meal…"
            : mode === "plan"
              ? "What are you planning? e.g. paneer bowl tomorrow"
              : "Describe a meal, e.g. 2 eggs and toast";

  const draft = flow.draft;
  const showConfirm =
    (flow.stage === "confirm" || flow.stage === "saving") && draft !== null;

  return (
    <>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {flow.error && (
          <div
            role="alert"
            className="mx-3 mt-3 flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive sm:mx-3.5"
          >
            <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            <span>{flow.error}</span>
          </div>
        )}

        {flow.stage === "idle" && (
          <div className="pb-3">
            {flow.recentEntries.length > 0 && (
              <section className="space-y-2 px-3 pt-3 sm:px-3.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Recent meals
                </p>
                <div className="flex flex-col gap-1.5">
                  {flow.recentEntries.map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => {
                        setInput("");
                        flow.chooseRecent(entry);
                      }}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-background px-3 py-2 text-left transition-colors hover:border-primary/40 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-medium text-foreground">
                          {entry.title}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {MIU_SLOT_LABELS[entry.slot]} ·{" "}
                          {formatMiuDateLabel(entry.date, todayKey)}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs font-medium text-muted-foreground">
                        {formatMiuKcal(entry.macros.calories)}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            )}
            <div className="px-4 pb-4 pt-4 text-xs leading-relaxed text-muted-foreground">
              <p>
                Try “2 eggs and toast”, “log lunch yesterday: dal and rice”, or
                “plan dinner tomorrow: paneer bowl”. You’ll confirm before
                anything is saved.
              </p>
            </div>
          </div>
        )}

        {flow.stage === "parsing" && (
          <div
            className="flex flex-col items-center justify-center gap-2 px-4 py-12 text-center text-xs text-muted-foreground"
            aria-live="polite"
          >
            <Loader2 className="size-4 animate-spin text-primary" aria-hidden="true" />
            <p>Estimating nutrition for “{input.trim()}”…</p>
          </div>
        )}

        {flow.stage === "clarify" && draft && (
          <div className="space-y-3 px-3 py-3 sm:px-3.5">
            <div className="flex items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/30 px-3 py-2 text-xs">
              <span className="truncate font-medium text-foreground">
                {draft.title}
              </span>
              <span className="shrink-0 text-muted-foreground">
                {formatMiuKcal(draft.macros.calories)}
              </span>
            </div>
            {flow.questions.map((question) => (
              <div key={question.id} className="space-y-2">
                <p className="text-sm font-medium text-foreground">
                  {question.question}
                </p>
                {question.options.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {question.options.map((option) => (
                      <button
                        key={option.label}
                        type="button"
                        onClick={() => {
                          setInput("");
                          void flow.submit(option.label);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background px-3 py-1.5 text-xs text-foreground transition-colors hover:border-primary/40 hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {option.label}
                        {typeof option.caloriesDelta === "number" &&
                          option.caloriesDelta !== 0 && (
                            <span className="text-[10px] text-muted-foreground">
                              {option.caloriesDelta > 0 ? "+" : ""}
                              {formatNumber(option.caloriesDelta)} kcal
                            </span>
                          )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {showConfirm && draft && (
          <MiuMealConfirmCard
            draft={draft}
            todayKey={todayKey}
            saving={flow.stage === "saving"}
            onSave={(completed) => void flow.save(completed)}
            onSlotChange={flow.updateSlot}
            onEditInComposer={() =>
              onOpenComposer({
                date: draft.date,
                slot: draft.slot,
                initialDraft: toComposerInitialDraft(draft, todayKey),
              })
            }
            onStartOver={() => {
              flow.reset();
              setInput("");
            }}
          />
        )}
      </div>
      <MiuInputHeader
        inputRef={inputRef}
        value={input}
        onChange={setInput}
        onSubmit={handleSubmit}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        ariaLabel="Describe a meal"
        icon={mode === "plan" ? "calendar" : "utensils"}
        onBack={onBack}
        backLabel="Back to commands"
        readOnly={flow.stage === "parsing" || flow.stage === "saving"}
        showSubmit
        submitLabel={
          flow.stage === "confirm" || flow.stage === "saving"
            ? "Confirm meal"
            : "Continue"
        }
      />

    </>
  );
}
