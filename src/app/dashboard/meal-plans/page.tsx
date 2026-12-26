"use client";

import { logger } from "@/lib/logger";
import { useState } from "react";

import {
  DailyMealGrid,
  DailyStatsCard,
  MealPlanHeader,
  NutritionSummary,
  WeeklyMealGrid,
  WeeklyStatsCard,
  useMealPlanData,
} from "@/components/dashboard/meal-plans";
import type { MealEntryView } from "@/components/dashboard/meal-plans/types";
import { MealComposerModal } from "@/components/meals";
import { Skeleton } from "@/components/ui/skeleton";
import { toLocalDateKey } from "@/lib/mealDate";
import type { Slot } from "@/lib/mealEntry";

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
    setViewMode,
    navigateDate,
    refresh,
    updateEntry,
    deleteEntry,
    deleteEntries,
    duplicateSlot,
    moveSlot,
  } = useMealPlanData();

  const [composerOpen, setComposerOpen] = useState(false);
  const [composerDate, setComposerDate] = useState(() =>
    toLocalDateKey(new Date()),
  );
  const [composerSlot, setComposerSlot] = useState<Slot | undefined>(undefined);
  const [editingEntry, setEditingEntry] = useState<MealEntryView | null>(null);
  const [busyEntryId, setBusyEntryId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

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
    setBusyEntryId(entry.id);
    try {
      await updateEntry(entry.id, { completed: !entry.completed });
    } catch (error) {
      logger.warn("meal-plans", "Failed to update meal", error);
    } finally {
      setBusyEntryId(null);
    }
  };

  const handleDelete = async (entry: MealEntryView) => {
    if (
      typeof window !== "undefined" &&
      !window.confirm("Delete this meal entry?")
    ) {
      return;
    }
    setActionError(null);
    setBusyEntryId(entry.id);
    try {
      await deleteEntry(entry.id);
    } catch (error) {
      logger.warn("meal-plans", "Failed to delete meal", error);
      setActionError("Couldn't delete that meal. Please try again.");
    } finally {
      setBusyEntryId(null);
    }
  };

  const handleDuplicateCard = async (
    dayIndex: number,
    slot: MealEntryView["slot"],
  ) => {
    const entries = weeklyMeals[dayIndex]?.[slot] ?? [];
    if (entries.length === 0) return;

    setActionError(null);
    setBusyEntryId(entries[0].id);
    try {
      await duplicateSlot(dayIndex, slot);
    } catch (error) {
      logger.warn("meal-plans", "Failed to duplicate meal card", error);
      setActionError("Couldn't duplicate that card. Please try again.");
    } finally {
      setBusyEntryId(null);
    }
  };

  const handleDeleteCard = async (entries: MealEntryView[]) => {
    if (entries.length === 0) return;
    const message =
      entries.length === 1
        ? `Delete "${entries[0].title}"?`
        : `Delete all ${entries.length} meals in this card?`;
    if (typeof window !== "undefined" && !window.confirm(message)) {
      return;
    }

    setActionError(null);
    setBusyEntryId(entries[0].id);
    try {
      await deleteEntries(entries.map((entry) => entry.id));
    } catch (error) {
      logger.warn("meal-plans", "Failed to delete meal card", error);
      setActionError("Couldn't delete that card. Please try again.");
    } finally {
      setBusyEntryId(null);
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

    setActionError(null);
    setBusyEntryId(entries[0].id);
    try {
      await moveSlot(
        sourceDayIndex,
        sourceSlot,
        targetDayIndex,
        targetSlot,
        targetDateKey,
      );
    } catch (error) {
      logger.warn("meal-plans", "Failed to move meal card", error);
      setActionError("Couldn't move that card. Please try again.");
    } finally {
      setBusyEntryId(null);
    }
  };

  return (
    <div className="flex h-full min-h-0 w-full max-w-none flex-col overflow-hidden bg-background">
      <MealPlanHeader
        viewMode={viewMode}
        currentDate={currentDate}
        rangeEnd={rangeEnd}
        onViewModeChange={setViewMode}
        onNavigate={navigateDate}
        onLogMeal={() => openCreate(toLocalDateKey(currentDate))}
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
                  className="h-16 w-full rounded-lg"
                />
              ))}
            </div>
            <Skeleton className="hidden h-[420px] w-full rounded-xl lg:block" />
          </div>
        </div>
      ) : viewMode === "weekly" ? (
        <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
          <WeeklyStatsCard stats={weeklyStats} />
          {actionError && (
            <div
              role="alert"
              className="mx-1 mb-2 flex shrink-0 items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
            >
              <span>{actionError}</span>
              <button
                type="button"
                onClick={() => setActionError(null)}
                className="shrink-0 rounded px-1.5 py-0.5 text-[11px] font-semibold hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive/40"
              >
                Dismiss
              </button>
            </div>
          )}
          <div className="min-h-0 flex-1">
            <WeeklyMealGrid
              weeklyMeals={weeklyMeals}
              currentDayIndex={currentDayIndex}
              todayInCurrentWeek={todayInCurrentWeek}
              dayCount={dayCount}
              dayDates={dayDates}
              onAddEntry={(mealType, dayIndex) =>
                openCreate(
                  dayKeys[dayIndex] ?? toLocalDateKey(currentDate),
                  mealType,
                )
              }
              onEditEntry={openEdit}
              onDuplicateCard={(dayIndex, slot) =>
                void handleDuplicateCard(dayIndex, slot)
              }
              onDeleteEntries={(entries) => void handleDeleteCard(entries)}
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
              disabled={isMutating || isRefreshing || busyEntryId !== null}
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
              onAddEntry={(mealType) =>
                openCreate(toLocalDateKey(currentDate), mealType)
              }
              onEditEntry={openEdit}
              onToggleEntry={(entry) => void handleToggle(entry)}
              onDeleteEntry={(entry) => void handleDelete(entry)}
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
    </div>
  );
}
