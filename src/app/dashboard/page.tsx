"use client";

import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Coffee,
  UtensilsCrossed,
  Utensils,
  Cookie,
  ChevronDown,
  ChevronUp,
  Plus,
} from "lucide-react";
import { addDays, isToday as isTodayFn } from "date-fns";
import { motion } from "motion/react";

import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { MealCard } from "@/components/dashboard/MealCard";
import {
  ExerciseCard,
  type Exercise,
} from "@/components/dashboard/ExerciseCard";
import { DailyProgressPanel } from "@/components/dashboard/DailyProgressPanel";
import { MealComposerModal } from "@/components/meals";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboardData } from "@/hooks/useDashboardData";
import { toLocalDateKey } from "@/lib/mealDate";
import type { MealEntryView, Slot } from "@/lib/mealEntry";
import { useMemo } from "react";

const dummyExercises: Exercise[] = [
  {
    id: "1",
    name: "Morning Run",
    duration: "30 minutes",
    type: "cardio",
    progress: 75,
    completed: true,
  },
  {
    id: "2",
    name: "Full Body Workout",
    duration: "45 minutes",
    type: "strength",
    progress: 25,
    completed: false,
  },
];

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
    <div className="border-t border-b py-6">
      <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-6 px-4 py-3 md:py-0">
            <Skeleton className="w-20 h-20 md:w-28 md:h-28 rounded-full shrink-0" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-6 w-24" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MealSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-4 py-3">
          <Skeleton className="h-12 w-12 rounded-lg shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-16" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const { data, loading, error, toggleMeal, removeMeal, refetch } =
    useDashboardData(selectedDate);
  const [exercises] = useState(dummyExercises);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(
    {},
  );
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerSlot, setComposerSlot] = useState<Slot | undefined>(undefined);
  const [editingEntry, setEditingEntry] = useState<MealEntryView | null>(null);

  const toggleGroup = (type: string) => {
    setExpandedGroups((prev) => ({ ...prev, [type]: !prev[type] }));
  };

  const mealIcons = {
    Breakfast: Coffee,
    Lunch: UtensilsCrossed,
    Dinner: Utensils,
    Snack: Cookie,
  };

  const isToday = isTodayFn(selectedDate);

  const mealData = useMemo(
    () =>
      data?.todayMeals.map((meal) => ({
        ...meal,
        completed: meal.completed,
      })) ?? [],
    [data],
  );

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

  const exerciseTotal = exercises.length;
  const exerciseCompleted = exercises.filter((e) => e.completed).length;
  const exerciseDuration = exercises.reduce((sum, e) => {
    const match = e.duration.match(/(\d+)/);
    return sum + (match ? parseInt(match[1], 10) : 0);
  }, 0);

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

  const handleDelete = async (id: string) => {
    if (
      typeof window !== "undefined" &&
      !window.confirm("Delete this meal entry?")
    ) {
      return;
    }
    await removeMeal(id);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <main className="flex-1 overflow-y-auto px-4 py-6 max-w-7xl mx-auto">
          <Skeleton className="h-8 w-48 mb-6" />
          <ProgressPanelSkeleton />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
            <div className="md:col-span-2">
              <Skeleton className="h-6 w-20 mb-4" />
              <MealSkeleton />
            </div>
            <div>
              <Skeleton className="h-6 w-20 mb-4" />
              <MealSkeleton />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="min-h-screen bg-background">
        <main className="flex-1 overflow-y-auto px-4 py-6 max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <DashboardHeader />
          </div>
          <div className="border border-destructive/50 rounded-lg p-4">
            <p className="text-sm text-destructive">
              Failed to load dashboard data: {error}
            </p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="flex-1 overflow-y-auto px-4 py-6 max-w-7xl mx-auto pb-24">
        {/* Top bar */}
        <div className="flex flex-col gap-4 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <DashboardHeader />
            <Button
              type="button"
              size="lg"
              onClick={() => openCreate()}
              className="rounded-full"
            >
              <Plus className="h-4 w-4" />
              Log meal
            </Button>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSelectedDate(addDays(selectedDate, -1))}
              className="h-8 w-8"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <DateRangePicker
              value={{ from: selectedDate, to: selectedDate }}
              onChange={(range) => setSelectedDate(range.from)}
              dayCount={1}
            />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSelectedDate(addDays(selectedDate, 1))}
              className="h-8 w-8"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>

            {!isToday && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedDate(new Date())}
                className="text-xs font-medium h-8 ml-1"
              >
                Today
              </Button>
            )}
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="mb-4 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
          >
            {error}
          </p>
        )}

        {/* Daily Progress Panel */}
        {data && (
          <DailyProgressPanel
            caloriesConsumed={caloriesConsumed}
            caloriesTarget={data.stats.targets.calories}
            meals={mealStatuses}
            exerciseDuration={exerciseDuration}
            exerciseCompleted={exerciseCompleted}
            exerciseTotal={exerciseTotal}
          />
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          {/* Meals */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <h3 className="text-lg font-semibold">Meals</h3>
              <Badge variant="secondary">{mealData.length} today</Badge>
            </div>
            {mealData.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center rounded-2xl border border-dashed border-border">
                <p className="text-sm text-muted-foreground mb-4">
                  No meals logged for this day.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => openCreate()}
                >
                  <Plus className="h-4 w-4" />
                  Log your first meal
                </Button>
              </div>
            ) : (
              <div className="space-y-6 max-w-xl mx-auto">
                {Object.entries(mealGroups).map(([type, meals]) => {
                  if (meals.length === 0) return null;
                  const allComplete = meals.every((meal) => meal.completed);
                  const isExpanded = expandedGroups[type] ?? !allComplete;
                  const Icon = mealIcons[type as keyof typeof mealIcons];
                  return (
                    <div
                      key={type}
                      className={`transition-all duration-300 rounded-lg ${
                        allComplete ? "opacity-60" : ""
                      }`}
                    >
                      <button
                        onClick={() => toggleGroup(type)}
                        className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-accent/5 transition-all text-left ${allComplete ? "opacity-80" : ""}`}
                      >
                        <Icon className="w-4 h-4 text-muted-foreground" />
                        <span
                          className={`text-sm font-medium text-muted-foreground flex-1 ${allComplete ? "line-through" : ""}`}
                        >
                          {type}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {meals.filter((meal) => meal.completed).length}/
                          {meals.length}
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
                        )}
                      </button>
                      <div
                        className={`transition-all duration-300 overflow-hidden ${
                          isExpanded
                            ? "max-h-[2000px] opacity-100 mt-1 space-y-2"
                            : "max-h-0 opacity-0"
                        }`}
                      >
                        {meals.map((meal) => (
                          <motion.div
                            key={meal.id}
                            layout="position"
                            transition={{
                              type: "spring",
                              stiffness: 400,
                              damping: 30,
                            }}
                          >
                            <MealCard
                              meal={{
                                id: meal.id,
                                name: meal.name,
                                type: meal.type,
                                image: meal.image,
                                completed: meal.completed,
                                calories: meal.calories,
                                timestamp: meal.timestamp,
                              }}
                              onToggleComplete={(id) => void toggleMeal(id)}
                              onEdit={openEdit}
                              onDelete={(id) => void handleDelete(id)}
                            />
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Exercise (placeholder for a later phase) */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Dumbbell className="h-4 w-4 text-amber-500" />
              <h3 className="text-lg font-semibold">Exercise</h3>
            </div>
            {exercises.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <p className="text-sm text-muted-foreground">
                  Exercise tracking comes later.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border/50">
                {exercises.map((exercise) => (
                  <ExerciseCard
                    key={exercise.id}
                    exercise={exercise}
                    onToggleComplete={() => {}}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Mobile floating + */}
      <Button
        type="button"
        size="icon-lg"
        onClick={() => openCreate()}
        aria-label="Log meal"
        className="fixed bottom-6 right-6 z-30 h-14 w-14 rounded-full shadow-lg sm:hidden"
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
    </div>
  );
}
