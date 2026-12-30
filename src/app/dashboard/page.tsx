"use client";

import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Check,
  Coffee,
  UtensilsCrossed,
  Utensils,
  Cookie,
  Plus,
} from "lucide-react";
import { addDays, isToday as isTodayFn } from "date-fns";

import { DashboardDateNav } from "@/components/dashboard/DashboardDateNav";
import { MealCard } from "@/components/dashboard/MealCard";
import { MealReceiptSheet } from "@/components/meals/MealReceiptSheet";
import { ExerciseCard } from "@/components/dashboard/ExerciseCard";
import { ExerciseActivityCard } from "@/components/dashboard/ExerciseActivityCard";
import { ExerciseActivityDialog } from "@/components/dashboard/ExerciseActivityDialog";
import { DailyProgressPanel } from "@/components/dashboard/DailyProgressPanel";
import { MealComposerModal } from "@/components/meals";
import { Button } from "@/components/ui/button";
import { DesktopHeaderNotifications } from "@/components/dashboard/HeaderNotifications";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { useDashboardData } from "@/hooks/useDashboardData";
import { usePlanDateNavigation } from "@/hooks/usePlanDateNavigation";
import { useUserPreferences } from "@/hooks/useUserPreferences";
import { toLocalDateKey } from "@/lib/mealDate";
import type { MealEntryView, Slot } from "@/lib/mealEntry";
import { summarizeExerciseDay } from "@/lib/exerciseActivities";
import type { ExerciseActivityView } from "@/lib/exerciseActivities";
import { MEAL_SLOT_OPTIONS } from "@/lib/profileOptions";
import { cn } from "@/lib/utils";

// Canonical order everywhere: breakfast, lunch, snack, dinner.
const mealSlots = [
  { label: "Breakfast", slot: "breakfast", icon: Coffee },
  { label: "Lunch", slot: "lunch", icon: UtensilsCrossed },
  { label: "Snack", slot: "snack", icon: Cookie },
  { label: "Dinner", slot: "dinner", icon: Utensils },
] as const;

function inferSlot(date: Date): Slot {
  if (!isTodayFn(date)) return "breakfast";
  const hour = new Date().getHours();
  if (hour < 11) return "breakfast";
  if (hour < 15) return "lunch";
  if (hour < 18) return "snack";
  return "dinner";
}

export default function DashboardPage() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const navigateDay = useCallback((direction: "prev" | "next") => {
    setSelectedDate((previous) =>
      addDays(previous, direction === "next" ? 1 : -1),
    );
  }, []);

  const {
    data,
    loading,
    error,
    toggleMeal,
    removeMeal,
    refetch,
    toggleExercise,
    saveActivity,
    removeActivity,
    applySavedMeal,
    busyExerciseIds,
  } = useDashboardData(selectedDate);

  usePlanDateNavigation({
    enabled: !loading,
    onNavigate: navigateDay,
  });

  const swipeStartRef = useRef<{ x: number; y: number; t: number } | null>(
    null,
  );
  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    if (event.touches.length !== 1) {
      swipeStartRef.current = null;
      return;
    }
    const touch = event.touches[0];
    swipeStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      t: Date.now(),
    };
  };
  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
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
    navigateDay(dx < 0 ? "next" : "prev");
  };

  const { preferences, isLoading: preferencesLoading } = useUserPreferences();
  const enabledMealSlots = useMemo(() => {
    const active = preferencesLoading
      ? MEAL_SLOT_OPTIONS
      : preferences.mealSlots;
    const set = new Set<string>(active);
    const visible = mealSlots.filter((item) => set.has(item.slot));
    return visible.length > 0 ? visible : mealSlots;
  }, [preferences.mealSlots, preferencesLoading]);

  const [composerOpen, setComposerOpen] = useState(false);
  const [composerSlot, setComposerSlot] = useState<Slot | undefined>(undefined);
  const [editingEntry, setEditingEntry] = useState<MealEntryView | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [deletingMeal, setDeletingMeal] = useState(false);
  const [receiptEntry, setReceiptEntry] = useState<MealEntryView | null>(null);
  const [activityDialogOpen, setActivityDialogOpen] = useState(false);
  const [editingActivity, setEditingActivity] =
    useState<ExerciseActivityView | null>(null);
  const [deleteActivityTarget, setDeleteActivityTarget] =
    useState<ExerciseActivityView | null>(null);
  const [deletingActivity, setDeletingActivity] = useState(false);

  const mealData = useMemo(
    () =>
      data?.todayMeals.map((meal) => ({
        ...meal,
        completed: meal.completed,
        reviewedAt: meal.reviewedAt ?? null,
      })) ?? [],
    [data],
  );
  const selectedDateKey = toLocalDateKey(selectedDate);
  const todayKey = toLocalDateKey(new Date());
  const isFutureDate = selectedDateKey > todayKey;

  const mealGroups = useMemo(
    () => ({
      Breakfast: mealData
        .filter((meal) => meal.type === "Breakfast")
        .sort((a, b) => Number(a.completed) - Number(b.completed)),
      Lunch: mealData
        .filter((meal) => meal.type === "Lunch")
        .sort((a, b) => Number(a.completed) - Number(b.completed)),
      Dinner: mealData
        .filter((meal) => meal.type === "Dinner")
        .sort((a, b) => Number(a.completed) - Number(b.completed)),
      Snack: mealData
        .filter((meal) => meal.type === "Snack")
        .sort((a, b) => Number(a.completed) - Number(b.completed)),
    }),
    [mealData],
  );

  const exercisePlan = data?.exercise ?? null;
  const exercises = exercisePlan?.items ?? [];
  const exerciseActivities = exercisePlan?.activities ?? [];
  const exerciseSummary = summarizeExerciseDay(
    exercises.map((item) => ({
      completed: item.completed,
      durationMinutes: item.durationMinutes,
    })),
    exerciseActivities,
  );
  const exerciseDuration = exerciseSummary.isReplaced
    ? Math.max(
        exerciseSummary.requiredMinutes,
        exerciseSummary.loggedMinutes,
      )
    : exerciseSummary.scheduledTotal === 0 &&
        exerciseSummary.activityCount > 0
      ? exerciseSummary.loggedMinutes
      : exerciseSummary.plannedMinutes;
  const exerciseDurationLabel =
    exerciseSummary.isReplaced ||
    (exerciseSummary.scheduledTotal === 0 && exerciseSummary.activityCount > 0)
      ? "logged"
      : "planned";

  const mealStatuses = mealData.map((meal) => ({
    type: meal.type,
    completed: meal.completed,
  }));

  const caloriesConsumed = mealData
    .filter((meal) => meal.completed)
    .reduce((sum, meal) => sum + meal.calories, 0);

  const openCreate = (slot?: Slot) => {
    const inferred = inferSlot(selectedDate);
    const fallback = enabledMealSlots.some((item) => item.slot === inferred)
      ? inferred
      : enabledMealSlots[0]?.slot ?? "breakfast";
    setEditingEntry(null);
    setComposerSlot(slot ?? fallback);
    setComposerOpen(true);
  };

  const openEdit = (id: string) => {
    const fullMeal = data?.todayMeals.find((meal) => meal.id === id);
    if (!fullMeal) return;
    setEditingEntry(fullMeal);
    setComposerSlot(fullMeal.slot);
    setComposerOpen(true);
  };

  const handleDelete = (id: string) => {
    setDeleteTargetId(id);
  };

  const confirmDelete = async () => {
    if (!deleteTargetId || deletingMeal) return;
    setDeletingMeal(true);
    try {
      const ok = await removeMeal(deleteTargetId);
      if (ok) setDeleteTargetId(null);
    } finally {
      setDeletingMeal(false);
    }
  };

  const mealsCompleted = mealData.filter((meal) => meal.completed).length;

  const openActivityDialog = (activity?: ExerciseActivityView) => {
    setEditingActivity(activity ?? null);
    setActivityDialogOpen(true);
  };

  const confirmDeleteActivity = async () => {
    if (!deleteActivityTarget || deletingActivity) return;
    setDeletingActivity(true);
    try {
      const ok = await removeActivity(deleteActivityTarget.id);
      if (ok) setDeleteActivityTarget(null);
    } finally {
      setDeletingActivity(false);
    }
  };

  const renderShell = (content: ReactNode) => (
    <div
      className="flex min-h-0 w-full flex-1 flex-col overflow-hidden"
      style={{ touchAction: "pan-y" }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={() => {
        swipeStartRef.current = null;
      }}
    >
      <div
        data-skeleton-root="dashboard"
        className="no-scrollbar mx-auto flex min-h-0 w-full max-w-[calc(80rem+3rem)] flex-1 flex-col gap-3 overflow-y-auto px-0 pb-28 sm:gap-4 lg:pb-0 xl:overflow-hidden"
      >
        <div className="grid shrink-0 grid-cols-1 items-center gap-2.5 border-b border-border/60 pb-3 lg:grid-cols-[1fr_auto_1fr]">
          <h1 className="sr-only">Dashboard</h1>
          <div className="flex w-full justify-center lg:col-start-2 lg:row-start-1">
            <DashboardDateNav
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
            />
          </div>
          <div className="hidden items-center justify-center gap-2 md:flex lg:col-start-3 lg:row-start-1 lg:justify-self-end">
            <DesktopHeaderNotifications />
          </div>
        </div>
        {content}
      </div>
    </div>
  );

  if (loading && !data) {
    return (
      <div className="flex min-h-0 w-full flex-1 flex-col overflow-hidden">
        <PageSkeleton
          name="dashboard"
          className="mx-auto flex min-h-0 w-full max-w-[calc(80rem+3rem)] flex-1 flex-col"
        />
      </div>
    );
  }

  if (error && !data) {
    return renderShell(
      <div
        role="alert"
        className="rounded-2xl border border-destructive/30 bg-destructive/[0.06] p-5"
      >
        <p className="text-sm font-medium text-destructive">
          Failed to load dashboard data: {error}
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-3 rounded-full"
          onClick={() => void refetch()}
        >
          Try again
        </Button>
      </div>,
    );
  }

  return renderShell(
    <>
      {data?.user.profileComplete === false && (
        <div
          role="status"
          className="flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/[0.07] px-4 py-3 text-xs"
        >
          <p className="min-w-0 text-foreground">
            <span className="font-semibold">Finish your profile</span> — add
            age, weight, height and sex so daily targets match you.
          </p>
          <Link
            href="/dashboard/settings"
            className="shrink-0 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary/40"
          >
            Update in Settings
          </Link>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex shrink-0 items-center justify-between gap-3 rounded-2xl border border-destructive/30 bg-destructive/[0.07] px-4 py-2.5 text-xs font-medium text-destructive"
        >
          <span className="min-w-0">{error}</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 shrink-0 rounded-full px-3 text-[11px]"
            onClick={() => void refetch()}
          >
            Try again
          </Button>
        </div>
      )}

      {data && (
        <div className="shrink-0">
          <DailyProgressPanel
            caloriesConsumed={caloriesConsumed}
            caloriesTarget={data.stats.targets.calories}
            plannedCalories={data.stats.plannedCaloriesToday}
            meals={mealStatuses}
            exerciseDuration={exerciseDuration}
            exerciseCompleted={exerciseSummary.completedTotal}
            exerciseTotal={exerciseSummary.requiredTotal}
            exerciseSkipped={exerciseSummary.skippedCount}
            exerciseScheduledTotal={exerciseSummary.scheduledTotal}
            exerciseActivityCount={exerciseSummary.activityCount}
            exerciseExtraActivityCount={exerciseSummary.extraActivityCount}
            exerciseDurationLabel={exerciseDurationLabel}
            weeklyDays={data.weeklyData}
            weeklyTargetCalories={data.stats.targets.calories}
            selectedDateKey={selectedDateKey}
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 xl:min-h-0 xl:flex-1 xl:grid-cols-12 xl:grid-rows-[minmax(0,1fr)] xl:gap-6">
        {/* Meals timeline */}
        <section className="flex min-h-0 min-w-0 flex-col xl:col-span-6">
          <div className="mb-3 flex shrink-0 items-end justify-between gap-3 border-b border-border/60 pb-3 sm:mb-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Today&apos;s log
              </p>
              <h2 className="mt-1 font-heading text-xl font-semibold tracking-tight sm:text-2xl">
                Meals
              </h2>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium tabular-nums">
                {mealsCompleted}/{mealData.length} eaten
              </p>
              <p className="text-xs text-muted-foreground">
                {mealData.length === 0
                  ? "Nothing logged yet"
                  : `${mealData.length} ${mealData.length === 1 ? "entry" : "entries"}`}
              </p>
            </div>
          </div>

          <div className="no-scrollbar min-h-0 xl:flex-1 xl:overflow-y-auto xl:overscroll-contain xl:pr-1">
            <div className="xl:-mr-1">
              {enabledMealSlots.map(({ label, slot, icon: SlotIcon }, index) => {
                const slotMeals = mealGroups[label];
                const isLast = index === enabledMealSlots.length - 1;
                const completedInSlot = slotMeals.filter(
                  (meal) => meal.completed,
                ).length;
                const allComplete =
                  slotMeals.length > 0 &&
                  completedInSlot === slotMeals.length;

                return (
                  <div
                    key={label}
                    className="grid grid-cols-[30px_minmax(0,1fr)] gap-x-3 lg:grid-cols-[36px_minmax(0,1fr)] lg:gap-x-4"
                  >
                    <div className="flex flex-col items-center">
                      <div
                        className={cn(
                          "flex size-8 shrink-0 items-center justify-center rounded-full border transition-colors lg:size-9",
                          allComplete
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                            : slotMeals.length > 0
                              ? "border-border bg-background text-foreground"
                              : "border-dashed border-border text-muted-foreground/80",
                        )}
                      >
                        {allComplete ? (
                          <Check
                            className="size-3.5 lg:size-4"
                            strokeWidth={2.5}
                          />
                        ) : (
                          <SlotIcon className="size-3.5 lg:size-4" />
                        )}
                      </div>
                      {!isLast && (
                        <span
                          aria-hidden="true"
                          className="mt-1.5 w-px flex-1 bg-border/70 lg:mt-2"
                        />
                      )}
                    </div>

                    <div
                      className={cn(
                        "min-w-0",
                        !isLast && "pb-4 lg:pb-6",
                      )}
                    >
                      {slotMeals.length > 0 ? (
                        <>
                          <div className="flex h-8 items-center gap-2 lg:h-9">
                            <span
                              className={cn(
                                "text-sm font-semibold tracking-tight",
                                allComplete && "text-muted-foreground",
                              )}
                            >
                              {label}
                            </span>
                            <span className="text-[11px] tabular-nums text-muted-foreground">
                              {completedInSlot}/{slotMeals.length}
                            </span>
                          </div>
                          <div className="space-y-0.5 pb-1 pt-1">
                            {slotMeals.map((meal) => (
                              <MealCard
                                key={meal.id}
                                isFuture={isFutureDate}
                                meal={{
                                  id: meal.id,
                                  name: meal.name,
                                  type: meal.type,
                                  image: meal.image,
                                  completed: meal.completed,
                                  calories: meal.calories,
                                  macros: meal.macros,
                                  timestamp: meal.timestamp,
                                  reviewedAt: meal.reviewedAt,
                                }}
                                onToggleComplete={(id) => void toggleMeal(id)}
                                onEdit={openEdit}
                                onDelete={(id) => void handleDelete(id)}
                                onOpenReceipt={() => {
                                  const fullMeal = data?.todayMeals.find(
                                    (item) => item.id === meal.id,
                                  );
                                  if (fullMeal) setReceiptEntry(fullMeal);
                                }}
                              />
                            ))}
                          </div>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openCreate(slot)}
                          className="group/add flex min-h-[111px] w-full items-center justify-between gap-3 rounded-2xl border border-dashed border-border/70 bg-muted/10 p-3 text-left transition-colors hover:border-primary/40 hover:bg-primary/[0.03] sm:min-h-[86px] sm:p-3.5"
                        >
                          <span className="flex min-w-0 items-center gap-3">
                            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-dashed border-border/70 bg-background/60 text-muted-foreground transition-colors group-hover/add:border-primary/40 group-hover/add:text-primary sm:size-14">
                              <Plus className="size-4 sm:size-5" />
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-semibold text-foreground/80 transition-colors group-hover/add:text-foreground">
                                {isFutureDate ? "Plan" : "Log"}{" "}
                                {label.toLowerCase()}
                              </span>
                              <span className="mt-0.5 block text-[11px] text-muted-foreground">
                                Nothing{" "}
                                {isFutureDate ? "planned" : "logged"} yet
                              </span>
                            </span>
                          </span>
                          <span className="hidden shrink-0 rounded-full bg-muted/70 px-2 py-0.5 text-[10px] font-medium text-muted-foreground sm:inline">
                            empty
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Exercise column, beside Meals on desktop */}
        <section className="flex min-h-0 min-w-0 flex-col xl:col-span-6">
          <div className="mb-3 flex shrink-0 items-center justify-between gap-3 border-b border-border/60 pb-3 sm:mb-4">
            <div className="min-w-0">
              <h2 className="font-heading text-xl font-semibold tracking-tight sm:text-2xl">
                Exercise
              </h2>
              {exercisePlan?.planName && (
                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                  {exercisePlan.planName}
                </p>
              )}
            </div>
            {!isFutureDate && (
              <Button
                type="button"
                size="sm"
                onClick={() => openActivityDialog()}
                className="h-9 shrink-0 gap-1.5 rounded-full px-4 text-xs font-semibold"
              >
                <Activity className="size-3.5" aria-hidden="true" />
                Log activity
              </Button>
            )}
          </div>
          <div
            role="region"
            aria-label="Today's exercises"
            tabIndex={0}
            className="no-scrollbar min-h-0 outline-none xl:flex-1 xl:overflow-y-auto xl:overscroll-contain xl:pr-1 xl:pb-2 xl:focus-visible:ring-2 xl:focus-visible:ring-primary/30 xl:focus-visible:ring-offset-2"
          >
            <div className="xl:-mr-1">
              {exerciseActivities.length > 0 && (
                <div className="mb-3 space-y-2">
                  {exerciseActivities.map((activity) => (
                    <ExerciseActivityCard
                      key={activity.id}
                      activity={activity}
                      onEdit={() => openActivityDialog(activity)}
                      onDelete={() => setDeleteActivityTarget(activity)}
                    />
                  ))}
                </div>
              )}
              {!exercisePlan?.planId ? (
                <div className="rounded-2xl border border-dashed border-border/70 px-4 py-8 text-center">
                  <p className="text-sm text-muted-foreground">
                    No active exercise plan yet.
                  </p>
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="mt-3 rounded-full"
                  >
                    <Link href="/dashboard/exercise-plans">
                      Set up a plan
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </Button>
                </div>
              ) : exercises.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border/70 px-4 py-8 text-center">
                  <p className="text-sm text-muted-foreground">
                    {exercisePlan.planName &&
                    exercisePlan.planName !== "All plans"
                      ? `Rest day — nothing scheduled in ${exercisePlan.planName}.`
                      : "Rest day — nothing scheduled."}
                  </p>
                  <Link
                    href="/dashboard/exercise-plans"
                    className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    View plan
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              ) : (
                <div
                  className={cn(
                    "grid grid-cols-1 gap-2",
                    exercises.length > 1 &&
                      "min-[480px]:grid-cols-2 lg:flex lg:flex-col",
                  )}
                >
                  {exercises.map((item) => (
                    <div key={item.id} className="min-w-0 [&>*]:h-full">
                      <ExerciseCard
                        item={item}
                        href={
                          item.exercise
                            ? `/dashboard/exercise-plans?exercise=${encodeURIComponent(item.exercise.id)}&from=dashboard&date=${encodeURIComponent(selectedDateKey)}`
                            : undefined
                        }
                        busy={busyExerciseIds.has(item.id)}
                        skipped={
                          exerciseSummary.isReplaced && !item.completed
                        }
                        onToggleComplete={() => {
                          void toggleExercise(
                            item.planId,
                            item.id,
                            !item.completed,
                          );
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Mobile floating + */}
      <Button
        type="button"
        variant="ghost"
        size="icon-lg"
        onClick={() => openCreate()}
        aria-label="Log meal"
        className="fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] right-4 z-30 h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/25 transition-transform hover:bg-primary/90 hover:text-primary-foreground active:scale-95 lg:hidden"
      >
        <Plus className="h-6 w-6" />
      </Button>

      <MealComposerModal
        open={composerOpen}
        onClose={() => {
          setComposerOpen(false);
          setEditingEntry(null);
        }}
        date={toLocalDateKey(selectedDate)}
        slot={composerSlot}
        allowedSlots={preferencesLoading ? undefined : preferences.mealSlots}
        initialDraft={editingEntry}
        editingId={editingEntry?.id ?? null}
        onCommitted={(saved) => {
          applySavedMeal(saved);
        }}
      />

      <MealReceiptSheet
        open={receiptEntry !== null}
        onOpenChange={(open) => {
          if (!open) setReceiptEntry(null);
        }}
        entry={receiptEntry}
        onSaved={(updated) => {
          applySavedMeal(updated);
        }}
      />

      <ExerciseActivityDialog
        open={activityDialogOpen}
        onOpenChange={(open) => {
          setActivityDialogOpen(open);
          if (!open) setEditingActivity(null);
        }}
        dateKey={selectedDateKey}
        hasScheduledExercises={exercises.length > 0}
        initialActivity={editingActivity}
        onSave={async (input) => {
          await saveActivity(input, editingActivity?.id);
        }}
      />

      <ConfirmDialog
        open={deleteActivityTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteActivityTarget(null);
        }}
        title="Delete this activity?"
        description={
          deleteActivityTarget?.replacesPlan
            ? "This removes the activity and restores any exercises it skipped for this day."
            : "This removes the activity from your day. Your scheduled exercises stay as they are."
        }
        confirmLabel="Delete activity"
        destructive
        loading={deletingActivity}
        onConfirm={confirmDeleteActivity}
      />

      <ConfirmDialog
        open={deleteTargetId !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTargetId(null);
        }}
        title="Delete this meal?"
        description="This removes the meal entry and its calories from your day. This can't be undone."
        confirmLabel="Delete meal"
        destructive
        loading={deletingMeal}
        onConfirm={confirmDelete}
      />
    </>,
  );
}
