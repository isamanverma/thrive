"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";

import {
  DailyMealGrid,
  DailyStatsCard,
  ImportMealPlanSheet,
  MealPlanHeader,
  NutritionSummary,
  WeeklyMealGrid,
  WeeklyStatsCard,
  useMealPlanData,
  type ImportedMealsResult,
} from "@/components/dashboard/meal-plans";
import { useMealPlanningFlow } from "@/components/dashboard/meal-plans/hooks/useMealPlanningFlow";
import {
  buildCardPasteDrafts,
  type PlannedCopyDraft,
} from "@/components/dashboard/meal-plans/mealPlanMutations";
import type {
  MealEntryView,
  MealType,
} from "@/components/dashboard/meal-plans/types";
import { MealComposerModal, SLOT_LABELS } from "@/components/meals";
import { MealReceiptSheet } from "@/components/meals/MealReceiptSheet";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { useMealMutations } from "@/hooks/useMealMutations";
import { usePlanDateNavigation } from "@/hooks/usePlanDateNavigation";
import { usePlanViewShortcuts } from "@/hooks/usePlanViewShortcuts";
import { formatMediumDate } from "@/lib/format";
import { logger } from "@/lib/logger";
import { createMeal, updateMeal } from "@/lib/mealsClient";
import {
  addDays,
  isLocalSlotAnchor,
  toLocalDateKey,
  weekRange,
} from "@/lib/mealDate";
import { localDateFromKey } from "@/lib/mealPlanImport";
import type { Slot } from "@/lib/mealEntry";

interface DeleteTarget {
  ids: string[];
  entries: MealEntryView[];
  title: string;
  description: string;
  confirmLabel: string;
  successMessage: string;
}

export default function MealPlansPage() {
  const {
    viewMode,
    currentDate,
    rangeEnd,
    currentDayIndex,
    todayInCurrentWeek,
    dayCount,
    dayDates,
    dayKeys,
    planningDayKeys,
    weekStartDay,
    weeklyMeals,
    dailyEntries,
    targets,
    weeklyStats,
    dailyStats,
    isLoading,
    isRefreshing,
    isMutating,
    loadError,
    mealSlots,
    setViewMode,
    navigateDate,
    focusRange,
    refresh,
    revalidateSilently,
    duplicateSlot,
    moveSlot,
    markSlotEaten,
    unplanSlot,
    applyPlannedDrafts,
    applySavedEntry,
    setEntryCompleted,
    removeEntriesLocal,
  } = useMealPlanData();

  // Always refresh the currently visible range, even when a mutation/undo
  // callback was captured before navigation (e.g. import -> new range -> undo).
  const refreshRef = useRef(refresh);
  refreshRef.current = refresh;

  const { busyIds, removeMany, toggle } = useMealMutations({
    onToggleStart: setEntryCompleted,
    onToggleError: setEntryCompleted,
    onUpdated: applySavedEntry,
    onRemoveStart: removeEntriesLocal,
    onRemoveError: () => revalidateSilently(),
  });

  const [composerOpen, setComposerOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [composerDate, setComposerDate] = useState(() =>
    toLocalDateKey(new Date()),
  );
  const [composerSlot, setComposerSlot] = useState<Slot | undefined>(undefined);
  const [editingEntry, setEditingEntry] = useState<MealEntryView | null>(null);
  const [receiptEntry, setReceiptEntry] = useState<MealEntryView | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [selectedCell, setSelectedCell] = useState<{
    dayIndex: number;
    slot: MealType;
  } | null>(null);
  const [copiedCard, setCopiedCard] = useState<{
    entries: MealEntryView[];
  } | null>(null);

  const busyEntryId = busyIds.size > 0 ? Array.from(busyIds)[0] : null;
  const currentDateKey = toLocalDateKey(currentDate);
  const todayKey = toLocalDateKey(new Date());
  // 1-day imports default to the viewed day in Day view, or today when it is
  // visible in the Multi-Day range.
  const importDefaultDateKey =
    viewMode === "daily"
      ? currentDateKey
      : dayKeys.includes(todayKey)
        ? todayKey
        : currentDateKey;
  const gridDisabled = isMutating || isRefreshing || busyEntryId !== null;

  const undoStackRef = useRef<
    Array<{ id: number; run: () => Promise<void> | void }>
  >([]);
  const undoIdRef = useRef(1);

  const runUndo = useCallback(async (id?: number) => {
    const stack = undoStackRef.current;
    const index =
      id === undefined
        ? stack.length - 1
        : stack.findIndex((entry) => entry.id === id);
    if (index < 0) return;
    const [entry] = stack.splice(index, 1);
    try {
      await entry.run();
      toast.success("Action undone");
    } catch (error) {
      logger.warn("meal-plans", "Failed to undo action", error);
      toast.error("Couldn't undo that action. Please try again.");
    }
  }, []);

  const showUndoToast = useCallback(
    (message: string, undo: () => Promise<void> | void) => {
      const id = undoIdRef.current++;
      undoStackRef.current.push({ id, run: undo });
      if (undoStackRef.current.length > 20) undoStackRef.current.shift();
      toast.success(message, {
        duration: 8000,
        action: {
          label: "Undo",
          onClick: () => {
            void runUndo(id);
          },
        },
      });
    },
    [runUndo],
  );

  const restoreEntries = useCallback(
    async (entries: MealEntryView[]) => {
      try {
        await Promise.all(
          entries.map(async (entry) => {
            const created = await createMeal({
              date: entry.date,
              timestamp: entry.timestamp,
              slot: entry.slot,
              title: entry.title,
              ingredients: entry.ingredients,
              macros: entry.macros,
              assumptions: entry.assumptions,
              visualMode: entry.visualMode,
              completed: entry.completed,
              ...(entry.chatNote ? { chatNote: entry.chatNote } : {}),
            });
            const patch: {
              visualUrl?: string | null;
              reviewedAt?: string | null;
            } = {};
            if (entry.visualUrl) patch.visualUrl = entry.visualUrl;
            if (entry.reviewedAt) patch.reviewedAt = entry.reviewedAt;
            if (Object.keys(patch).length > 0) {
              await updateMeal(created.id, patch);
            }
          }),
        );
      } finally {
        await refreshRef.current();
      }
    },
    [],
  );

  const deleteEntriesForUndo = useCallback(
    async (ids: string[]) => {
      const ok = await removeMany(ids, { showSuccessToast: false });
      if (!ok) throw new Error("Failed to delete entries for undo");
    },
    [removeMany],
  );

  const handleImported = useCallback(
    (result: ImportedMealsResult) => {
      const { created, skipped, startDateKey, dayCount } = result;
      setImportOpen(false);

      const startDate = localDateFromKey(startDateKey);
      if (startDate) {
        if (dayCount > 1) {
          const lastKey = addDays(startDateKey, Math.min(dayCount - 1, 6));
          const endDate = localDateFromKey(lastKey);
          if (endDate) focusRange(startDate, endDate);
        } else if (viewMode === "weekly") {
          const range = weekRange(startDateKey, weekStartDay);
          const fromDate = localDateFromKey(range.from);
          const toDate = localDateFromKey(range.to);
          if (fromDate && toDate) focusRange(fromDate, toDate);
        } else {
          navigateDate("date", startDate);
        }
      } else {
        void refresh();
      }

      if (created.length === 0) {
        toast.info(
          skipped > 0
            ? "Those meals are already on your board."
            : "No meals were imported.",
        );
        return;
      }

      const ids = created.map((entry) => entry.id);
      const mealWord = created.length === 1 ? "meal" : "meals";
      showUndoToast(
        skipped > 0
          ? `Imported ${created.length} planned ${mealWord} (${skipped} skipped)`
          : `Imported ${created.length} planned ${mealWord}`,
        async () => {
          await deleteEntriesForUndo(ids);
        },
      );
    },
    [
      deleteEntriesForUndo,
      focusRange,
      navigateDate,
      refresh,
      showUndoToast,
      viewMode,
      weekStartDay,
    ],
  );

  const handleApplyPlannedDrafts = useCallback(
    async (drafts: PlannedCopyDraft[]): Promise<number | null> => {
      try {
        const created = await applyPlannedDrafts(drafts);
        const count = created.length;
        if (count > 0) {
          const ids = created.map((entry) => entry.id);
          showUndoToast(
            `Copied ${count} ${count === 1 ? "meal" : "meals"} as planned`,
            async () => {
              await deleteEntriesForUndo(ids);
            },
          );
        }
        return count;
      } catch (error) {
        logger.warn("meal-plans", "Failed to copy day", error);
        toast.error("Couldn't copy those meals. Please try again.");
        return null;
      }
    },
    [applyPlannedDrafts, deleteEntriesForUndo, showUndoToast],
  );

  const handleDeleteSelectedEntries = useCallback(
    async (entries: MealEntryView[]) => {
      if (entries.length === 0) return;
      const count = entries.length;
      const ok = await removeMany(
        entries.map((entry) => entry.id),
        { showSuccessToast: false },
      );
      if (!ok) return;
      setSelectedCell(null);
      showUndoToast(
        `Deleted ${count} ${count === 1 ? "meal" : "meals"}`,
        async () => {
          await restoreEntries(entries);
        },
      );
    },
    [removeMany, restoreEntries, showUndoToast],
  );

  const planning = useMealPlanningFlow({
    planningDayKeys,
    weeklyMeals,
    disabled: gridDisabled,
    applyPlannedDrafts: handleApplyPlannedDrafts,
  });

  const handleNavigate: typeof navigateDate = useCallback(
    (...args) => {
      setSelectedCell(null);
      navigateDate(...args);
    },
    [navigateDate],
  );

  const handleViewModeChange = useCallback(
    (mode: "daily" | "weekly") => {
      setSelectedCell(null);
      setViewMode(mode);
    },
    [setViewMode],
  );

  usePlanViewShortcuts({
    enabled: !isLoading,
    onViewChange: (mode) =>
      handleViewModeChange(mode === "day" ? "daily" : "weekly"),
  });

  usePlanDateNavigation({
    enabled: !isLoading,
    onNavigate: (direction) => handleNavigate(direction),
  });

  const dailySwipeStartRef = useRef<{ x: number; y: number; t: number } | null>(
    null,
  );
  const handleDailyTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    if (event.touches.length !== 1) {
      dailySwipeStartRef.current = null;
      return;
    }
    const touch = event.touches[0];
    dailySwipeStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      t: Date.now(),
    };
  };
  const handleDailyTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    const start = dailySwipeStartRef.current;
    dailySwipeStartRef.current = null;
    if (!start || event.changedTouches.length === 0) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    const elapsed = Date.now() - start.t;
    if (
      Math.abs(dx) < 56 ||
      Math.abs(dx) <= Math.abs(dy) * 1.5 ||
      elapsed > 800
    ) {
      return;
    }
    handleNavigate(dx < 0 ? "next" : "prev");
  };

  const handleCopyDay = (dayIndex: number) => {
    const result = planning.copyDay(dayIndex);
    if (!result) return;
    if (result.count === 0) {
      toast.info(`${formatMediumDate(result.dateKey)} has no meals to copy.`);
      return;
    }
    toast.info(
      `Copied ${result.count} ${result.count === 1 ? "meal" : "meals"} from ${formatMediumDate(result.dateKey)}. Open another day's menu to paste.`,
    );
  };

  const handlePasteDay = (dayIndex: number) => {
    void planning.pasteDay(dayIndex).then((count) => {
      if (count === 0) {
        toast.info("Those meals are already on that day.");
      }
    });
  };

  const handleSelectCell = useCallback(
    (dayIndex: number, slot: MealType) => {
      setSelectedCell({ dayIndex, slot });
    },
    [],
  );

  const openCreate = (dateKey: string, mealType?: string) => {
    setEditingEntry(null);
    setComposerDate(dateKey);
    setComposerSlot(
      mealType ? (mealType.toLowerCase() as Slot) : undefined,
    );
    setComposerOpen(true);
  };

  const openEdit = (entry: MealEntryView) => {
    setEditingEntry(entry);
    setComposerDate(entry.date);
    setComposerSlot(entry.slot);
    setComposerOpen(true);
  };

  const handleToggle = async (entry: MealEntryView) => {
    const nextCompleted = !entry.completed;
    // Preserve a time the user set; only an untouched slot anchor completed
    // today gets stamped with the current time.
    const timestamp =
      nextCompleted &&
      entry.date === todayKey &&
      isLocalSlotAnchor(entry.timestamp, entry.slot)
        ? new Date().toISOString()
        : entry.timestamp;
    await toggle(entry.id, nextCompleted, {
      title: entry.title,
      slotLabel: SLOT_LABELS[entry.slot],
      timestamp,
    });
  };

  const handleDelete = (entry: MealEntryView) => {
    setDeleteTarget({
      ids: [entry.id],
      entries: [entry],
      title: "Delete this meal?",
      description: "This removes the meal entry from the board.",
      confirmLabel: "Delete meal",
      successMessage: "Meal deleted",
    });
  };

  const handleDeleteCard = (entries: MealEntryView[]) => {
    if (entries.length === 0) return;
    setDeleteTarget({
      ids: entries.map((entry) => entry.id),
      entries,
      title:
        entries.length === 1
          ? "Delete this meal?"
          : `Delete all ${entries.length} meals in this card?`,
      description:
        entries.length === 1
          ? `"${entries[0].title}" will be removed from the board.`
          : "Every meal in this card will be removed.",
      confirmLabel: entries.length === 1 ? "Delete meal" : "Delete meals",
      successMessage:
        entries.length === 1 ? "Meal deleted" : `${entries.length} meals deleted`,
    });
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    const target = deleteTarget;
    setDeleting(true);
    try {
      const ok = await removeMany(target.ids, { showSuccessToast: false });
      if (ok) {
        setDeleteTarget(null);
        showUndoToast(target.successMessage, async () => {
          await restoreEntries(target.entries);
        });
      }
    } finally {
      setDeleting(false);
    }
  };

  const handleDuplicateCard = useCallback(
    async (
      dayIndex: number,
      slot: MealEntryView["slot"],
      options?: { asPlanned?: boolean },
    ) => {
      const entries = weeklyMeals[dayIndex]?.[slot] ?? [];
      if (entries.length === 0) return;
      try {
        const copies = await duplicateSlot(dayIndex, slot, options);
        if (copies.length > 0) {
          const ids = copies.map((entry) => entry.id);
          showUndoToast(
            options?.asPlanned
              ? `Duplicated ${SLOT_LABELS[slot].toLowerCase()} as planned`
              : "Card duplicated",
            async () => {
              await deleteEntriesForUndo(ids);
            },
          );
        }
      } catch (error) {
        logger.warn("meal-plans", "Failed to duplicate meal card", error);
        toast.error("Couldn't duplicate that card. Please try again.");
      }
    },
    [
      deleteEntriesForUndo,
      duplicateSlot,
      showUndoToast,
      weeklyMeals,
    ],
  );

  const handleAltDropCopy = (
    _sourceDayIndex: number,
    _sourceSlot: MealEntryView["slot"],
    entries: MealEntryView[],
    targetDayIndex: number,
    targetSlot: MealEntryView["slot"],
  ) => {
    const targetDateKey = dayKeys[targetDayIndex];
    if (!targetDateKey || entries.length === 0) return;
    const targetExisting = weeklyMeals[targetDayIndex]?.[targetSlot] ?? [];
    const drafts = buildCardPasteDrafts(
      entries,
      targetDateKey,
      targetSlot,
      targetExisting,
    );
    if (drafts.length === 0) {
      toast.info("Those meals are already in this card.");
      return;
    }
    void handleApplyPlannedDrafts(drafts);
  };

  const handleMoveCard = async (
    sourceDayIndex: number,
    sourceSlot: MealEntryView["slot"],
    entries: MealEntryView[],
    targetDayIndex: number,
    targetSlot: MealEntryView["slot"],
  ) => {
    const targetDateKey = dayKeys[targetDayIndex];
    if (!targetDateKey || entries.length === 0) return;
    if (sourceDayIndex === targetDayIndex && sourceSlot === targetSlot) return;
    try {
      await moveSlot(
        sourceDayIndex,
        sourceSlot,
        targetDayIndex,
        targetSlot,
        targetDateKey,
        entries.map((entry) => entry.id),
      );
      toast.success(
        `Moved to ${SLOT_LABELS[targetSlot].toLowerCase()} · ${formatMediumDate(targetDateKey)}`,
      );
    } catch (error) {
      logger.warn("meal-plans", "Failed to move meal card", error);
      toast.error("Couldn't move that card. Please try again.");
    }
  };

  const handleMarkEaten = async (
    dayIndex: number,
    slot: MealEntryView["slot"],
  ) => {
    try {
      const count = await markSlotEaten(dayIndex, slot);
      if (count > 0) {
        toast.success(
          `Logged to ${SLOT_LABELS[slot].toLowerCase()}${count > 1 ? ` (${count} meals)` : ""}`,
        );
      }
    } catch (error) {
      logger.warn("meal-plans", "Failed to mark slot eaten", error);
      toast.error("Couldn't mark that card eaten. Please try again.");
    }
  };

  const handleMarkPlanned = async (
    dayIndex: number,
    slot: MealEntryView["slot"],
  ) => {
    try {
      const count = await unplanSlot(dayIndex, slot);
      if (count > 0) {
        toast.success(
          `Moved ${count} ${count === 1 ? "meal" : "meals"} to planned`,
        );
      }
    } catch (error) {
      logger.warn("meal-plans", "Failed to un-plan slot", error);
      toast.error("Couldn't move that card to planned. Please try again.");
    }
  };

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest("[data-meal-card-cell]")
      ) {
        return;
      }
      setSelectedCell(null);
    };
    window.addEventListener("pointerdown", handlePointerDown);
    return () => window.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (document.body.style.pointerEvents === "none") return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
      ) {
        return;
      }
      const key = event.key.toLowerCase();
      if (key === "escape" && selectedCell) {
        setSelectedCell(null);
        return;
      }
      if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) {
        return;
      }

      if (key === "z") {
        if (undoStackRef.current.length === 0) return;
        event.preventDefault();
        void runUndo();
        return;
      }

      if (viewMode !== "weekly" || !selectedCell) return;
      const cellEntries =
        weeklyMeals[selectedCell.dayIndex]?.[selectedCell.slot] ?? [];

      if (key === "delete" || key === "backspace") {
        if (cellEntries.length === 0) return;
        event.preventDefault();
        void handleDeleteSelectedEntries(cellEntries);
        return;
      }

      if (key === "c") {
        if (cellEntries.length === 0) return;
        event.preventDefault();
        setCopiedCard({ entries: cellEntries });
        toast.info(
          `Copied ${cellEntries.length} ${
            cellEntries.length === 1 ? "meal" : "meals"
          } — select a block and press Ctrl+V`,
        );
        return;
      }

      if (key === "v") {
        if (!copiedCard) return;
        const targetDateKey = dayKeys[selectedCell.dayIndex];
        if (!targetDateKey) return;
        const drafts = buildCardPasteDrafts(
          copiedCard.entries,
          targetDateKey,
          selectedCell.slot,
          cellEntries,
        );
        event.preventDefault();
        if (drafts.length === 0) {
          toast.info("Those meals are already in this card.");
          return;
        }
        void handleApplyPlannedDrafts(drafts);
        return;
      }

      if (key === "d") {
        if (cellEntries.length === 0) return;
        event.preventDefault();
        void handleDuplicateCard(selectedCell.dayIndex, selectedCell.slot);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    copiedCard,
    dayKeys,
    handleApplyPlannedDrafts,
    handleDeleteSelectedEntries,
    handleDuplicateCard,
    runUndo,
    selectedCell,
    viewMode,
    weeklyMeals,
  ]);

  if (isLoading) {
    return (
      <div className="flex h-full min-h-0 w-full max-w-none flex-col overflow-hidden bg-background">
        <PageSkeleton
          name="meal-plans"
          className="flex h-full min-h-0 flex-1 flex-col"
        />
      </div>
    );
  }

  return (
    <div
      data-skeleton-root="meal-plans"
      className="flex h-full min-h-0 w-full max-w-none flex-col overflow-hidden bg-background"
    >
      <MealPlanHeader
        viewMode={viewMode}
        currentDate={currentDate}
        rangeEnd={rangeEnd}
        onViewModeChange={handleViewModeChange}
        onNavigate={handleNavigate}
        onLogMeal={() => openCreate(currentDateKey, mealSlots[0])}
        onImport={() => setImportOpen(true)}
        importDisabled={gridDisabled || planning.busy !== null}
        dayMenuActions={
          viewMode === "daily"
            ? {
                copiedDayKey: planning.copiedDayKey,
                copiedDayMealCount: planning.copiedDayMealCount,
                copiedDayLabel: planning.copiedDayKey
                  ? formatMediumDate(planning.copiedDayKey)
                  : null,
                canPaste:
                  planning.copiedDayKey !== null &&
                  planning.copiedDayKey !== currentDateKey,
                onCopyDay: () => handleCopyDay(0),
                onPasteDay: () => handlePasteDay(0),
              }
            : null
        }
        planningDisabled={gridDisabled || planning.busy !== null}
      />

      {loadError ? (
        <div
          role="alert"
          className="flex flex-col items-start rounded-2xl border border-destructive/30 bg-destructive/[0.06] p-5"
        >
          <p className="text-sm font-medium text-destructive">{loadError}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3 gap-1.5 rounded-full"
            onClick={() => void refresh()}
          >
            <RefreshCw className="size-3.5" aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : viewMode === "weekly" ? (
        <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
          <WeeklyStatsCard stats={weeklyStats} />
          <div className="min-h-0 flex-1">
            <WeeklyMealGrid
              weeklyMeals={weeklyMeals}
              currentDayIndex={currentDayIndex}
              todayInCurrentWeek={todayInCurrentWeek}
              dayCount={dayCount}
              dayDates={dayDates}
              onAddEntry={(mealType, dayIndex) =>
                openCreate(dayKeys[dayIndex] ?? currentDateKey, mealType)
              }
              onEditEntry={openEdit}
              onOpenReceipt={setReceiptEntry}
              onMarkEaten={(dayIndex, slot) =>
                void handleMarkEaten(dayIndex, slot)
              }
              onMarkPlanned={(dayIndex, slot) =>
                void handleMarkPlanned(dayIndex, slot)
              }
              onDuplicateCard={(dayIndex, slot) =>
                void handleDuplicateCard(dayIndex, slot)
              }
              onDuplicateAsPlanned={(dayIndex, slot) =>
                void handleDuplicateCard(dayIndex, slot, { asPlanned: true })
              }
              onDeleteEntries={(entries) => handleDeleteCard(entries)}
              onAltDropCopy={handleAltDropCopy}
              onMoveCard={(
                sourceDayIndex,
                sourceSlot,
                entries,
                targetDayIndex,
                targetSlot,
              ) =>
                void handleMoveCard(
                  sourceDayIndex,
                  sourceSlot,
                  entries,
                  targetDayIndex,
                  targetSlot,
                )
              }
              dayMenuActions={{
                copiedDayKey: planning.copiedDayKey,
                copiedDayMealCount: planning.copiedDayMealCount,
                copiedDayLabel: planning.copiedDayKey
                  ? formatMediumDate(planning.copiedDayKey)
                  : null,
                onCopyDay: handleCopyDay,
                onPasteDay: handlePasteDay,
              }}
              selectedCell={selectedCell}
              onSelectCell={handleSelectCell}
              mealSlots={mealSlots}
              disabled={gridDisabled || planning.busy !== null}
            />
          </div>
          {isRefreshing && (
            <div className="pointer-events-none absolute inset-0 z-10 bg-background/45" />
          )}
        </div>
      ) : (
        <div
          className="relative flex min-h-0 flex-1 gap-6"
          style={{ touchAction: "pan-y" }}
          onTouchStart={handleDailyTouchStart}
          onTouchEnd={handleDailyTouchEnd}
          onTouchCancel={() => {
            dailySwipeStartRef.current = null;
          }}
        >
          <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto overscroll-contain pb-4 pr-1">
            <div className="mb-3 shrink-0 lg:hidden">
              <DailyStatsCard stats={dailyStats} />
            </div>
            <DailyMealGrid
              entries={dailyEntries}
              onAddEntry={(mealType) => openCreate(currentDateKey, mealType)}
              onEditEntry={openEdit}
              onToggleEntry={(entry) => void handleToggle(entry)}
              onDeleteEntry={(entry) => handleDelete(entry)}
              busyEntryId={busyEntryId}
              mealSlots={mealSlots}
            />
          </div>
          <div className="hidden min-h-0 w-[400px] shrink-0 overflow-y-auto overscroll-contain pb-4 lg:block">
            <NutritionSummary
              stats={dailyStats}
              weeklyMeals={weeklyMeals}
              currentDayIndex={currentDayIndex}
            />
          </div>
          {isRefreshing && (
            <div className="pointer-events-none absolute inset-0 z-10 bg-background/45" />
          )}
        </div>
      )}

      <MealComposerModal
        open={composerOpen}
        onClose={() => {
          setComposerOpen(false);
          setEditingEntry(null);
        }}
        date={composerDate}
        slot={composerSlot}
        allowedSlots={mealSlots}
        initialDraft={editingEntry}
        editingId={editingEntry?.id ?? null}
        onCommitted={(saved) => {
          applySavedEntry(saved);
        }}
      />

      <ImportMealPlanSheet
        open={importOpen}
        onOpenChange={setImportOpen}
        targets={targets}
        defaultDateKey={importDefaultDateKey}
        todayKey={todayKey}
        onImported={handleImported}
      />

      <MealReceiptSheet
        open={receiptEntry !== null}
        onOpenChange={(open) => {
          if (!open) setReceiptEntry(null);
        }}
        entry={receiptEntry}
        onSaved={(updated) => {
          applySavedEntry(updated);
        }}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={deleteTarget?.title ?? ""}
        description={deleteTarget?.description}
        confirmLabel={deleteTarget?.confirmLabel ?? "Delete"}
        destructive
        loading={deleting}
        onConfirm={confirmDelete}
      />

    </div>
  );
}
