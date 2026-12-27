"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Dumbbell,
  Coffee,
  UtensilsCrossed,
  Utensils,
  Cookie,
  Plus,
} from "lucide-react";
import { format, isToday as isTodayFn } from "date-fns";

import { DashboardDateNav } from "@/components/dashboard/DashboardDateNav";
import { MealCard } from "@/components/dashboard/MealCard";
import { MealReceiptSheet } from "@/components/meals/MealReceiptSheet";
import { ExerciseCard } from "@/components/dashboard/ExerciseCard";
import { DailyProgressPanel } from "@/components/dashboard/DailyProgressPanel";
import { WeeklyCalorieStrip } from "@/components/dashboard/WeeklyCalorieStrip";
import { MealComposerModal } from "@/components/meals";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboardData } from "@/hooks/useDashboardData";
import { toLocalDateKey } from "@/lib/mealDate";
import type { MealEntryView, Slot } from "@/lib/mealEntry";
import { useMemo } from "react";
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

function ProgressPanelSkeleton() {
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-5">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2.5">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-3 w-20" />
        </div>
        <Skeleton className="size-20 shrink-0 rounded-full md:size-24" />
      </div>
      <div className="mt-5 grid grid-cols-2 gap-4 border-t border-border/60 pt-4">
        <div className="space-y-2">
          <Skeleton className="h-3 w-14" />
          <Skeleton className="h-5 w-24" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-2 w-full" />
        </div>
      </div>
    </div>
  );
}

function MealSkeleton() {
  return (
    <div className="space-y-1">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-3 px-2.5 py-2">
          <Skeleton className="size-11 shrink-0 rounded-lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-32" />
            <Skeleton className="h-2.5 w-20" />
          </div>
          <Skeleton className="size-8 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const {
    data,
    loading,
    error,
    toggleMeal,
    removeMeal,
    refetch,
    toggleExercise,
    busyExerciseIds,
  } = useDashboardData(selectedDate);
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerSlot, setComposerSlot] = useState<Slot | undefined>(undefined);
  const [editingEntry, setEditingEntry] = useState<MealEntryView | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [deletingMeal, setDeletingMeal] = useState(false);
  const [receiptEntry, setReceiptEntry] = useState<MealEntryView | null>(null);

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
  const exerciseTotal = exercises.length;
  const exerciseCompleted = exercises.filter((e) => e.completed).length;
  const exerciseDuration = exercises.reduce(
    (sum, item) => sum + (item.durationMinutes ?? 0),
    0,
  );

  const mealStatuses = mealData.map((meal) => ({
    type: meal.type,
    completed: meal.completed,
  }));

  const caloriesConsumed = mealData
    .filter((meal) => meal.completed)
    .reduce((sum, meal) => sum + meal.calories, 0);

  const openCreate = (slot?: Slot) => {
    setEditingEntry(null);
    setComposerSlot(slot ?? inferSlot(selectedDate));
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

  const renderShell = (content: ReactNode) => {
    const selectedIsToday = isTodayFn(selectedDate);
    return (
      <div className="flex min-h-0 w-full flex-1 flex-col overflow-hidden">
        <div className="mx-auto flex min-h-0 w-full max-w-[calc(80rem+3rem)] flex-1 flex-col gap-4 overflow-y-auto px-0 pb-28 sm:gap-5 lg:overflow-hidden lg:pb-0">
          <PageHeader
            eyebrow="Dashboard"
            title={selectedIsToday ? "Today" : format(selectedDate, "EEEE")}
            subtitle={`${format(selectedDate, "MMMM d, yyyy")} · Meals, movement and daily target`}
            actions={
              <Button
                type="button"
                onClick={() => openCreate()}
                className="hidden h-10 gap-2 rounded-full px-4 text-sm sm:inline-flex"
              >
                <Plus className="size-4" />
                Log meal
              </Button>
            }
          />
          <div className="relative flex shrink-0 justify-center">
            <DashboardDateNav
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
            />
          </div>
          {content}
        </div>
      </div>
    );
  };

  if (loading) {
    return renderShell(
      <div className="grid grid-cols-1 gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-12 lg:gap-6">
        <div className="order-2 flex min-w-0 flex-col lg:order-1 lg:col-span-7 lg:min-h-0">
          <div className="mb-3 flex shrink-0 items-end justify-between gap-3 border-b border-border/60 pb-3 sm:mb-4">
            <div className="space-y-2">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-7 w-24" />
            </div>
            <Skeleton className="h-4 w-24" />
          </div>
          <div className="space-y-4">
            {[0, 1, 2, 3].map((index) => (
              <div
                key={index}
                className="grid grid-cols-[36px_minmax(0,1fr)] gap-x-4"
              >
                <Skeleton className="size-9 rounded-full" />
                <div className="space-y-1">
                  <Skeleton className="h-4 w-24" />
                  <MealSkeleton />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="contents lg:order-2 lg:flex lg:min-w-0 lg:min-h-0 lg:col-span-5 lg:flex-col lg:gap-5">
          <div className="order-1 min-w-0">
            <ProgressPanelSkeleton />
          </div>
          <div className="order-3 min-w-0 space-y-3">
            <div className="flex items-end justify-between gap-3 border-b border-border/60 pb-3">
              <div className="space-y-2">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-6 w-24" />
              </div>
              <Skeleton className="h-3 w-20" />
            </div>
            {[0, 1].map((index) => (
              <Skeleton key={index} className="h-32 w-full rounded-2xl" />
            ))}
          </div>
        </div>
      </div>,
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

      <div className="grid grid-cols-1 gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-12 lg:gap-6">
        {/* Meals timeline */}
        <section className="order-2 flex min-w-0 flex-col lg:order-1 lg:col-span-7 lg:min-h-0">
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

          <div className="min-h-0 flex-1 lg:overflow-y-auto lg:pr-1">
            <div>
              {mealSlots.map(({ label, slot, icon: SlotIcon }, index) => {
                const slotMeals = mealGroups[label];
                const isLast = index === mealSlots.length - 1;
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
                        <div className="flex h-8 items-center lg:h-9">
                          <button
                            type="button"
                            onClick={() => openCreate(slot)}
                            className="group/add flex w-full items-center justify-between gap-2 rounded-xl border border-dashed border-border/70 px-3 py-1.5 text-left text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/[0.03] hover:text-foreground sm:py-2"
                          >
                            <span className="flex items-center gap-2">
                              <Plus className="size-3.5" />
                              {isFutureDate ? "Plan" : "Log"}{" "}
                              {label.toLowerCase()}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                              empty
                            </span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Side rail: mobile order is progress first, meals second, exercise third */}
        <aside className="contents lg:order-2 lg:flex lg:min-w-0 lg:min-h-0 lg:col-span-5 lg:flex-col lg:gap-5 lg:overflow-y-auto lg:pr-1">
          <div className="order-1 min-w-0">
            {data && (
              <DailyProgressPanel
                caloriesConsumed={caloriesConsumed}
                caloriesTarget={data.stats.targets.calories}
                plannedCalories={data.stats.plannedCaloriesToday}
                meals={mealStatuses}
                exerciseDuration={exerciseDuration}
                exerciseCompleted={exerciseCompleted}
                exerciseTotal={exerciseTotal}
              />
            )}
          </div>

          <div className="order-2 min-w-0">
            {data && (
              <WeeklyCalorieStrip
                days={data.weeklyData}
                targetCalories={data.stats.targets.calories}
                selectedDateKey={toLocalDateKey(selectedDate)}
              />
            )}
          </div>

          <section className="order-3 min-w-0">
            <div className="mb-3 flex items-end justify-between gap-3 border-b border-border/60 pb-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  Movement
                </p>
                <h2 className="mt-1 flex items-center gap-2 font-heading text-lg font-semibold tracking-tight sm:text-xl">
                  <Dumbbell className="size-4 text-amber-500" />
                  Exercise
                </h2>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">
                  {exerciseDuration} min planned
                </p>
                {exercisePlan?.planName && (
                  <p className="mt-0.5 max-w-[180px] truncate text-[11px] text-muted-foreground/80">
                    {exercisePlan.planName}
                  </p>
                )}
              </div>
            </div>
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
                  Rest day — nothing scheduled in {exercisePlan.planName}.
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
                  "grid grid-cols-1 gap-3 lg:flex lg:flex-col",
                  exercises.length > 1 && "min-[480px]:grid-cols-2",
                )}
              >
                {exercises.map((item) => (
                  <div key={item.id} className="min-w-0 [&>*]:h-full">
                    <ExerciseCard
                      item={item}
                      busy={busyExerciseIds.has(item.id)}
                      onToggleComplete={() => {
                        if (exercisePlan.planId) {
                          void toggleExercise(
                            exercisePlan.planId,
                            item.id,
                            !item.completed,
                          );
                        }
                      }}
                    />
                  </div>
                ))}
              </div>
            )}
          </section>
        </aside>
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
        initialDraft={editingEntry}
        editingId={editingEntry?.id ?? null}
        onCommitted={() => {
          void refetch();
        }}
      />

      <MealReceiptSheet
        open={receiptEntry !== null}
        onOpenChange={(open) => {
          if (!open) setReceiptEntry(null);
        }}
        entry={receiptEntry}
        onSaved={() => {
          void refetch();
        }}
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
