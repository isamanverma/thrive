"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";

import {
  DailyMealGrid,
  DailyStatsCard,
  MealPlanHeader,
  NutritionSummary,
  WeeklyMealGrid,
  WeeklyStatsCard,
  useMealPlanData,
} from "@/components/dashboard/meal-plans";
import { CopyDayDialog } from "@/components/dashboard/meal-plans/CopyDayDialog";
import { collectPlannedEntries } from "@/components/dashboard/meal-plans/mealPlanMutations";
import type { MealEntryView } from "@/components/dashboard/meal-plans/types";
import { MealComposerModal, SLOT_LABELS } from "@/components/meals";
import { MealReceiptSheet } from "@/components/meals/MealReceiptSheet";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useMealMutations } from "@/hooks/useMealMutations";
import { formatMediumDate } from "@/lib/format";
import { logger } from "@/lib/logger";
import { addDays, toLocalDateKey } from "@/lib/mealDate";
import type { Slot } from "@/lib/mealEntry";

interface DeleteTarget {
  ids: string[];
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
    weeklyMeals,
    dailyEntries,
    weeklyStats,
    dailyStats,
    isLoading,
    isRefreshing,
    isMutating,
    loadError,
    setViewMode,
    navigateDate,
    refresh,
    duplicateSlot,
    moveSlot,
    markSlotEaten,
    unplanSlot,
    eatSlot,
    planLikeLastWeek,
    copyDayToDate,
  } = useMealPlanData();

  const mutations = useMealMutations({ onChanged: refresh });

  const [composerOpen, setComposerOpen] = useState(false);
  const [composerDate, setComposerDate] = useState(() =>
    toLocalDateKey(new Date()),
  );
  const [composerSlot, setComposerSlot] = useState<Slot | undefined>(undefined);
  const [editingEntry, setEditingEntry] = useState<MealEntryView | null>(null);
  const [receiptEntry, setReceiptEntry] = useState<MealEntryView | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [copyDayOpen, setCopyDayOpen] = useState(false);
  const [copyingDay, setCopyingDay] = useState(false);
  const [planningBusy, setPlanningBusy] = useState(false);

  const busyEntryId =
    mutations.busyIds.size > 0 ? Array.from(mutations.busyIds)[0] : null;
  const currentDateKey = toLocalDateKey(currentDate);
  const plannedEntries = collectPlannedEntries(weeklyMeals);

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
    await mutations.toggle(entry.id, !entry.completed, {
      title: entry.title,
      slotLabel: SLOT_LABELS[entry.slot],
    });
  };

  const handleDelete = (entry: MealEntryView) => {
    setDeleteTarget({
      ids: [entry.id],
      title: "Delete this meal?",
      description: "This removes the meal entry from the board. This can't be undone.",
      confirmLabel: "Delete meal",
      successMessage: "Meal deleted",
    });
  };

  const handleDeleteCard = (entries: MealEntryView[]) => {
    if (entries.length === 0) return;
    setDeleteTarget({
      ids: entries.map((entry) => entry.id),
      title:
        entries.length === 1
          ? "Delete this meal?"
          : `Delete all ${entries.length} meals in this card?`,
      description:
        entries.length === 1
          ? `"${entries[0].title}" will be removed from the board. This can't be undone.`
          : "Every meal in this card will be removed. This can't be undone.",
      confirmLabel: entries.length === 1 ? "Delete meal" : "Delete meals",
      successMessage:
        entries.length === 1 ? "Meal deleted" : `${entries.length} meals deleted`,
    });
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      const ok = await mutations.removeMany(deleteTarget.ids, {
        successMessage: deleteTarget.successMessage,
      });
      if (ok) setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleDuplicateCard = async (
    dayIndex: number,
    slot: MealEntryView["slot"],
    options?: { asPlanned?: boolean },
  ) => {
    const entries = weeklyMeals[dayIndex]?.[slot] ?? [];
    if (entries.length === 0) return;
    try {
      await duplicateSlot(dayIndex, slot, options);
      toast.success(
        options?.asPlanned
          ? `Duplicated ${SLOT_LABELS[slot].toLowerCase()} as planned`
          : "Card duplicated",
      );
    } catch (error) {
      logger.warn("meal-plans", "Failed to duplicate meal card", error);
      toast.error("Couldn't duplicate that card. Please try again.");
    }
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
      );
      toast.success(
        `Moved to ${SLOT_LABELS[targetSlot].toLowerCase()} · ${formatMediumDate(targetDateKey)}`,
      );
    } catch (error) {
      logger.warn("meal-plans", "Failed to move meal card", error);
      toast.error("Couldn't move that card. Please try again.");
    }
  };

  const handleDropEat = async (
    sourceDayIndex: number,
    sourceSlot: MealEntryView["slot"],
    _entries: MealEntryView[],
    targetDayIndex: number,
    targetSlot: MealEntryView["slot"],
  ) => {
    try {
      const count = await eatSlot(
        sourceDayIndex,
        sourceSlot,
        targetDayIndex,
        targetSlot,
      );
      if (count > 0) {
        toast.success(
          `Logged to ${SLOT_LABELS[targetSlot].toLowerCase()} · ${formatMediumDate(dayKeys[targetDayIndex] ?? "")}`,
        );
      }
    } catch (error) {
      logger.warn("meal-plans", "Failed to mark card eaten", error);
      toast.error("Couldn't mark that card eaten. Please try again.");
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

  const handlePlanLikeLastWeek = async () => {
    if (planningBusy) return;
    setPlanningBusy(true);
    try {
      const count = await planLikeLastWeek();
      if (count > 0) {
        toast.success(
          `Planned ${count} ${count === 1 ? "meal" : "meals"} from last week`,
        );
      } else {
        toast.info("Nothing new to copy — last week's meals are already planned.");
      }
    } catch (error) {
      logger.warn("meal-plans", "Failed to plan like last week", error);
      toast.error("Couldn't copy last week's meals. Please try again.");
    } finally {
      setPlanningBusy(false);
    }
  };

  const handleCopyDay = async (targetDateKey: string) => {
    if (copyingDay) return;
    setCopyingDay(true);
    try {
      const count = await copyDayToDate(toLocalDateKey(currentDate), targetDateKey);
      if (count > 0) {
        toast.success(
          `Copied ${count} ${count === 1 ? "meal" : "meals"} to ${formatMediumDate(targetDateKey)} as planned`,
        );
      } else {
        toast.info("Nothing new to copy — those meals are already planned there.");
      }
      setCopyDayOpen(false);
    } catch (error) {
      logger.warn("meal-plans", "Failed to copy day", error);
      toast.error("Couldn't copy that day. Please try again.");
    } finally {
      setCopyingDay(false);
    }
  };

  const handleClearPlans = () => {
    if (plannedEntries.length === 0) return;
    setDeleteTarget({
      ids: plannedEntries.map((entry) => entry.id),
      title: "Clear planned meals?",
      description: `Removes ${plannedEntries.length} planned ${
        plannedEntries.length === 1 ? "meal" : "meals"
      } from this range. Eaten meals are never deleted.`,
      confirmLabel: "Clear plans",
      successMessage: `Cleared ${plannedEntries.length} planned ${
        plannedEntries.length === 1 ? "meal" : "meals"
      }`,
    });
  };

  const gridDisabled =
    isMutating ||
    isRefreshing ||
    planningBusy ||
    busyEntryId !== null;

  return (
    <div className="flex h-full min-h-0 w-full max-w-none flex-col overflow-hidden bg-background">
      <MealPlanHeader
        viewMode={viewMode}
        currentDate={currentDate}
        rangeEnd={rangeEnd}
        plannedCount={plannedEntries.length}
        planningDisabled={gridDisabled}
        onViewModeChange={setViewMode}
        onNavigate={navigateDate}
        onLogMeal={() => openCreate(currentDateKey)}
        onPlanLikeLastWeek={() => void handlePlanLikeLastWeek()}
        onCopyDay={() => setCopyDayOpen(true)}
        onClearPlans={handleClearPlans}
      />

      {isLoading ? (
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain pb-4 pr-0.5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton
                key={`loading-stat-${index}`}
                className="h-10 w-full rounded-lg"
              />
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
            <div className="w-full space-y-3">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton
                  key={`loading-row-${index}`}
                  className="h-16 w-full rounded-2xl"
                />
              ))}
            </div>
            <Skeleton className="hidden h-[420px] w-full rounded-2xl lg:block" />
          </div>
        </div>
      ) : loadError ? (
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
              onDropEat={(
                sourceDayIndex,
                sourceSlot,
                entries,
                targetDayIndex,
                targetSlot,
              ) =>
                void handleDropEat(
                  sourceDayIndex,
                  sourceSlot,
                  entries,
                  targetDayIndex,
                  targetSlot,
                )
              }
              disabled={gridDisabled}
            />
          </div>
          {isRefreshing && (
            <div className="pointer-events-none absolute inset-0 z-10 bg-background/45" />
          )}
        </div>
      ) : (
        <div className="relative flex min-h-0 flex-1 gap-6">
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
              onOpenReceipt={setReceiptEntry}
              busyEntryId={busyEntryId}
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
        initialDraft={editingEntry}
        editingId={editingEntry?.id ?? null}
        onCommitted={() => {
          void refresh();
        }}
      />

      <MealReceiptSheet
        open={receiptEntry !== null}
        onOpenChange={(open) => {
          if (!open) setReceiptEntry(null);
        }}
        entry={receiptEntry}
        onSaved={() => {
          void refresh();
        }}
      />

      {copyDayOpen && (
        <CopyDayDialog
          open
          onOpenChange={(open) => {
            if (!open) setCopyDayOpen(false);
          }}
          sourceDateKey={currentDateKey}
          defaultTargetDateKey={addDays(currentDateKey, 1)}
          loading={copyingDay}
          onConfirm={handleCopyDay}
        />
      )}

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
