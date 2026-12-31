"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CalendarDays, Check, Loader2, Utensils, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

import { ComposerChat } from "./ComposerChat";
import { ComposerMacrosCheck } from "./ComposerMacrosCheck";
import { ComposerPreviewCard } from "./ComposerPreviewCard";
import { ComposerRefinePanel } from "./ComposerRefinePanel";
import {
  SLOT_LABELS,
  type ComposerDraft,
  type MealComposerModalProps,
  type MealEntryView,
} from "./types";
import { useMealComposer } from "./useMealComposer";

function draftSignature(draft: ComposerDraft): string {
  return JSON.stringify({
    date: draft.date,
    slot: draft.slot,
    title: draft.title,
    ingredients: draft.ingredients,
    macros: draft.macros,
    assumptions: draft.assumptions,
    completed: draft.completed,
    timestamp: draft.timestamp,
    reviewedAt: draft.reviewedAt ?? null,
    visualUrl: draft.visualUrl ?? null,
  });
}

function MealComposerContent({
  onClose,
  date,
  slot,
  allowedSlots,
  initialDraft,
  editingId,
  onCommitted,
}: Omit<MealComposerModalProps, "open">) {
  const composer = useMealComposer({ date, slot, initialDraft, editingId });
  const [initialSignature] = useState(() => draftSignature(composer.draft));
  const wasRefineActiveRef = useRef(false);

  useEffect(() => {
    const wasActive = wasRefineActiveRef.current;
    wasRefineActiveRef.current = composer.refineActive;

    if (composer.refineActive && !wasActive) {
      const panel = document.querySelector<HTMLElement>("[data-refine-panel]");
      const firstOption = panel?.querySelector<HTMLElement>(
        "[data-refine-option]",
      );
      (firstOption ?? panel)?.focus({ preventScroll: true });
      return;
    }

    if (!composer.refineActive && wasActive && composer.macroCheckVisible) {
      document
        .querySelector<HTMLElement>("[data-macro-check]")
        ?.focus({ preventScroll: true });
    }
  }, [composer.refineActive, composer.macroCheckVisible]);

  const isEditing = Boolean(editingId);
  const isPlanned = composer.draft.completed === false;
  const hasChanges = isEditing
    ? draftSignature(composer.draft) !== initialSignature
    : true;
  const hasContent =
    composer.draft.title.trim().length > 0 ||
    composer.draft.ingredients.length > 0;
  const canCommit =
    !composer.isBusy &&
    composer.draft.title.trim().length > 0 &&
    composer.draft.ingredients.length > 0;
  const editingClean = isEditing && !hasChanges;

  const handleSendMessage = useCallback(
    (text: string, options?: { displayContent?: string }) =>
      composer.sendMessage(text, options),
    [composer],
  );

  const handleChooseRecent = useCallback(
    (entry: Parameters<typeof composer.chooseRecent>[0]) => {
      composer.chooseRecent(entry);
    },
    [composer],
  );

  const notifyCommitted = useCallback(
    (saved: MealEntryView) => {
      const slotLabel = SLOT_LABELS[saved.slot].toLowerCase();
      toast.success(
        isEditing
          ? "Meal updated"
          : saved.completed
            ? `Logged to ${slotLabel}`
            : `Planned for ${slotLabel}`,
      );
      onCommitted?.(saved);
      onClose();
    },
    [isEditing, onClose, onCommitted],
  );

  const handleCommit = useCallback(
    async (overrideCompleted?: boolean) => {
      if (isEditing && !hasChanges) {
        onClose();
        return;
      }
      const saved = await composer.commit(overrideCompleted);
      if (saved) notifyCommitted(saved);
    },
    [composer, hasChanges, isEditing, onClose, notifyCommitted],
  );

  const handleLooksRight = useCallback(async () => {
    const saved = await composer.confirmAndCommit();
    if (saved) notifyCommitted(saved);
  }, [composer, notifyCommitted]);

  const aboveInput = (
    <>
      {composer.macroCheckVisible && (
        <ComposerMacrosCheck
          isSaving={composer.isSaving}
          disabled={
            composer.isParsing ||
            composer.isRefineLoading ||
            composer.isSearching
          }
          onLooksRight={handleLooksRight}
          onNotQuite={() => void composer.loadRefineQuestions()}
        />
      )}
      {composer.refineActive && (
        <ComposerRefinePanel
          questions={composer.refineQuestions}
          isLoading={composer.isRefineLoading}
          isSearching={composer.isSearching}
          error={composer.refineError}
          onSubmit={composer.submitRefineAnswers}
          onRetryLoad={composer.loadRefineQuestions}
          onCancel={composer.cancelRefine}
        />
      )}
    </>
  );

  return (
    <DialogContent
      showCloseButton={false}
      tabIndex={-1}
      onOpenAutoFocus={(event) => {
        event.preventDefault();
        const content = event.currentTarget as HTMLElement | null;
        if (!content) return;
        // On phones/touch, don't focus the chat input on open — that
        // immediately pops up the keyboard before the user taps it.
        const isTouchOrNarrow =
          typeof window !== "undefined" &&
          (window.matchMedia("(pointer: coarse)").matches ||
            window.innerWidth < 768);
        if (isTouchOrNarrow) {
          content.focus({ preventScroll: true });
          return;
        }
        const input = content.querySelector<HTMLInputElement>(
          'input[aria-label="Describe or refine your meal"]',
        );
        input?.focus();
      }}
      className="fixed inset-0 top-0 left-0 flex h-dvh max-h-dvh w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-none border-0 bg-popover p-0 shadow-none sm:max-w-none md:inset-auto md:top-1/2 md:left-1/2 md:h-[calc(100dvh-0.5rem)] md:max-h-[860px] md:max-w-6xl md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-3xl md:border md:border-border md:shadow-2xl"
    >
      <DialogTitle className="sr-only">
        {isEditing ? "Edit meal" : "Log meal"}
      </DialogTitle>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        onClick={onClose}
        aria-label="Close composer"
        className="absolute right-3 top-3 z-50 rounded-full border border-border/60 bg-background/85 text-muted-foreground shadow-sm backdrop-blur hover:bg-background hover:text-foreground"
      >
        <X className="size-4" aria-hidden="true" />
      </Button>
      <DialogDescription className="sr-only">
        {isEditing
          ? "View this meal's ingredients and nutrition, ask Thrive to change it, and save your updates."
          : "Describe what you ate in chat to build a meal entry with ingredients and nutrition."}
      </DialogDescription>

      {/* Body: live preview + conversation */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden md:grid md:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)]">
        <div
          className={cn(
            "order-1 shrink-0 overflow-y-auto overscroll-contain border-b border-border/60 bg-popover [scrollbar-width:thin] md:order-2 md:h-full md:min-h-0 md:overflow-hidden md:border-b-0 md:border-l",
            hasContent
              ? composer.refineActive
                ? "h-[26dvh]"
                : "h-[56dvh]"
              : "h-auto",
          )}
        >
          <ComposerPreviewCard
            draft={composer.draft}
            entryId={editingId}
            slot={composer.draft.slot}
            allowedSlots={allowedSlots}
            onSlotChange={composer.setSlot}
            onDraftChange={(patch) => composer.updateDraft(patch)}
            onDateChange={composer.setDate}
            onTimeChange={composer.setTime}
            disabled={composer.isBusy || composer.refineActive}
            isUpdating={composer.isParsing}
          />
        </div>

        <div className="order-2 flex min-h-0 flex-1 flex-col overflow-hidden md:order-1">
          <ComposerChat
            messages={composer.messages}
            recentEntries={composer.recentEntries}
            hasDraftContent={hasContent}
            isParsing={composer.isParsing}
            disabled={composer.refineActive || composer.isSaving}
            error={composer.error}
            isEditingExisting={isEditing}
            aboveInput={aboveInput}
            onSendMessage={handleSendMessage}
            onChooseRecent={handleChooseRecent}
          />
        </div>
      </div>

      {/* Footer actions */}
      <div className="shrink-0 border-t border-border/60 bg-background/95 px-4 py-2.5 md:px-5 md:py-3">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <div className="flex min-w-0 items-center">
            <div
              role="group"
              aria-label="Save this meal as"
              className="inline-flex items-center rounded-full bg-muted/70 p-0.5"
            >
              <button
                type="button"
                aria-pressed={!isPlanned}
                disabled={composer.isBusy}
                onClick={() => composer.setCompleted(true)}
                className={cn(
                  "inline-flex min-h-9 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:opacity-50 sm:px-3.5",
                  !isPlanned
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Utensils className="size-3.5" aria-hidden="true" />
                Ate it
              </button>
              <button
                type="button"
                aria-pressed={isPlanned}
                disabled={composer.isBusy}
                onClick={() => composer.setCompleted(false)}
                className={cn(
                  "inline-flex min-h-9 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:opacity-50 sm:px-3.5",
                  isPlanned
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <CalendarDays className="size-3.5" aria-hidden="true" />
                Plan it
              </button>
            </div>
          </div>

          {!(composer.macroCheckVisible || composer.refineActive) && (
            <Button
              type="button"
              onClick={() => {
                if (editingClean) {
                  onClose();
                } else {
                  void handleCommit(isPlanned ? false : true);
                }
              }}
              disabled={editingClean ? false : !canCommit}
              className="h-10 min-w-0 flex-1 gap-2 rounded-full px-4 text-sm font-semibold sm:h-11 sm:flex-none sm:px-5"
            >
              {composer.isSaving ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Check className="size-4" aria-hidden="true" />
              )}
              {editingClean
                ? "Done"
                : isEditing
                  ? `Save changes · ${composer.draft.macros.calories} kcal`
                  : `Save · ${composer.draft.macros.calories} kcal`}
            </Button>
          )}
        </div>
        <span role="status" aria-live="polite" className="sr-only">
          {composer.isSaving
            ? "Saving meal"
            : composer.isParsing
              ? "Updating meal"
              : ""}
        </span>
      </div>
    </DialogContent>
  );
}

export function MealComposerModal({
  open,
  onClose,
  date,
  slot,
  allowedSlots,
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
        allowedSlots={allowedSlots}
        initialDraft={initialDraft}
        editingId={editingId}
        onCommitted={onCommitted}
      />
    </Dialog>
  );
}
