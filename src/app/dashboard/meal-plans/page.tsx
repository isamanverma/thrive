"use client";

import { useState } from "react";

import {
  DailyMealGrid,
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
    setViewMode,
    navigateDate,
    refresh,
    updateEntry,
    deleteEntry,
  } = useMealPlanData();

  const [composerOpen, setComposerOpen] = useState(false);
  const [composerDate, setComposerDate] = useState(() =>
    toLocalDateKey(new Date()),
  );
  const [composerSlot, setComposerSlot] = useState<Slot | undefined>(undefined);
  const [editingEntry, setEditingEntry] = useState<MealEntryView | null>(null);
  const [busyEntryId, setBusyEntryId] = useState<string | null>(null);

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
      console.error("Failed to update meal:", error);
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
    setBusyEntryId(entry.id);
    try {
      await deleteEntry(entry.id);
    } catch (error) {
      console.error("Failed to delete meal:", error);
    } finally {
      setBusyEntryId(null);
    }
  };

  return (
    <div className="w-full max-w-none px-4 pt-2 h-full min-h-0 flex flex-col overflow-hidden">
      <MealPlanHeader
        viewMode={viewMode}
        currentDate={currentDate}
        dayCount={dayCount}
        onViewModeChange={setViewMode}
        onNavigate={navigateDate}
        onLogMeal={() => openCreate(toLocalDateKey(currentDate))}
      />

      {isLoading ? (
        <div className="flex-1 space-y-3">
          <Skeleton className="h-10 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      ) : viewMode === "weekly" ? (
        <div className="relative flex flex-1 min-h-0 flex-col overflow-hidden">
          <WeeklyStatsCard stats={weeklyStats} />
          <div className="flex-1 min-h-0">
            <WeeklyMealGrid
              weeklyMeals={weeklyMeals}
              currentDayIndex={currentDayIndex}
              todayInCurrentWeek={todayInCurrentWeek}
              dayCount={dayCount}
              dayDates={dayDates}
              onSlotClick={(mealType, dayIndex) =>
                openCreate(dayKeys[dayIndex] ?? toLocalDateKey(currentDate), mealType)
              }
              onEmptySlotClick={(mealType, dayIndex) =>
                openCreate(dayKeys[dayIndex] ?? toLocalDateKey(currentDate), mealType)
              }
            />
          </div>
          {isRefreshing && (
            <div className="absolute inset-0 z-10 pointer-events-none rounded-xl bg-background/45 backdrop-blur-[1px]" />
          )}
        </div>
      ) : (
        <div className="relative flex flex-1 min-h-0 gap-4">
          <div className="flex-1 min-w-0">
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
          <div className="w-[400px] shrink-0 hidden lg:block">
            <NutritionSummary
              stats={dailyStats}
              weeklyMeals={weeklyMeals}
              currentDayIndex={currentDayIndex}
            />
          </div>
          {isRefreshing && (
            <div className="absolute inset-0 z-10 pointer-events-none rounded-xl bg-background/45 backdrop-blur-[1px]" />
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
