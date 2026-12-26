"use client";

import { logger } from "@/lib/logger";
import { useCallback, useEffect, useRef, useState } from "react";

import { toLocalDateKey } from "@/lib/mealDate";
import type { ExercisePlanItemView } from "@/lib/exercisePlans";
import type { MealEntryView, MacroTargets } from "@/lib/mealsClient";
import { deleteMeal, updateMeal } from "@/lib/mealsClient";
import { updateExercisePlanItem } from "@/lib/exercisePlansClient";

export interface DashboardMeal extends MealEntryView {
  name: string;
  type: "Breakfast" | "Lunch" | "Dinner" | "Snack";
  image: string;
  calories: number;
}

export interface WeeklyDayData {
  day: string;
  date: string;
  caloriesConsumed: number | null;
  weight: number | null;
}

export interface DashboardStats {
  mealCompletionRate: number;
  totalCaloriesToday: number;
  caloriesConsumedToday: number;
  plannedCaloriesToday: number;
  caloriesRemaining: number;
  targets: MacroTargets;
  streakDays: number;
}

export interface DashboardExercise {
  planId: string | null;
  planName: string | null;
  planProgress: number;
  items: ExercisePlanItemView[];
}

export interface DashboardData {
  user: {
    name: string | null;
    weight: number | null;
    goals: string | null;
    activityLevel: string | null;
    age: number | null;
    height: number | null;
    sex: string | null;
    profileComplete: boolean;
  };
  todayMeals: DashboardMeal[];
  exercise: DashboardExercise;
  weeklyData: WeeklyDayData[];
  stats: DashboardStats;
}

const EMPTY_EXERCISE: DashboardExercise = {
  planId: null,
  planName: null,
  planProgress: 0,
  items: [],
};

const overviewInFlight = new Map<string, Promise<DashboardData>>();

async function fetchOverviewData(
  dateKey: string,
  options?: { force?: boolean },
): Promise<DashboardData> {
  const existing = overviewInFlight.get(dateKey);
  if (existing && !options?.force) return existing;

  const holder: { request?: Promise<DashboardData> } = {};
  const request = (async () => {
    const response = await fetch(
      `/api/dashboard/overview?date=${encodeURIComponent(dateKey)}`,
    );
    if (!response.ok) {
      throw new Error(`Failed to fetch dashboard data (${response.status})`);
    }
    const json = (await response.json()) as DashboardData;
    return { ...json, exercise: json.exercise ?? EMPTY_EXERCISE };
  })().finally(() => {
    if (overviewInFlight.get(dateKey) === holder.request) {
      overviewInFlight.delete(dateKey);
    }
  });
  holder.request = request;
  overviewInFlight.set(dateKey, request);
  return request;
}

export function useDashboardData(date: Date) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyExerciseIds, setBusyExerciseIds] = useState<Set<string>>(
    () => new Set(),
  );
  const busyExerciseRef = useRef<Set<string>>(new Set());
  const requestSeqRef = useRef(0);
  const dateKey = toLocalDateKey(date);

  const setExerciseBusy = useCallback((itemId: string, busy: boolean) => {
    const next = new Set(busyExerciseRef.current);
    if (busy) next.add(itemId);
    else next.delete(itemId);
    busyExerciseRef.current = next;
    setBusyExerciseIds(next);
  }, []);

  const fetchDashboard = useCallback(
    async (showLoader = true, options?: { force?: boolean }) => {
      const requestId = ++requestSeqRef.current;
      if (showLoader) setLoading(true);
      setError(null);

      try {
        const json = await fetchOverviewData(dateKey, options);
        if (requestId !== requestSeqRef.current) return;
        setData(json);
      } catch (err) {
        if (requestId !== requestSeqRef.current) return;
        const message = err instanceof Error ? err.message : "Unknown error";
        setError(message);
      } finally {
        if (showLoader && requestId === requestSeqRef.current) {
          setLoading(false);
        }
      }
    },
    [dateKey],
  );

  useEffect(() => {
    void fetchDashboard(true);
  }, [fetchDashboard]);

  const refetch = useCallback(async () => {
    await fetchDashboard(false, { force: true });
  }, [fetchDashboard]);

  const toggleMeal = useCallback(
    async (mealId: string) => {
      const current = data?.todayMeals.find((meal) => meal.id === mealId);
      if (!current) return;
      const nextCompleted = !current.completed;

      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          todayMeals: prev.todayMeals.map((meal) =>
            meal.id === mealId
              ? { ...meal, completed: nextCompleted }
              : meal,
          ),
        };
      });

      try {
        await updateMeal(mealId, { completed: nextCompleted });
        await fetchDashboard(false, { force: true });
      } catch (err) {
        logger.warn("dashboard", "Failed to toggle meal", err);
        const message =
          err instanceof Error ? err.message : "Failed to update meal";
        setData((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            todayMeals: prev.todayMeals.map((meal) =>
              meal.id === mealId
                ? { ...meal, completed: current.completed }
                : meal,
            ),
          };
        });
        await fetchDashboard(false, { force: true });
        setError(message);
      }
    },
    [data, fetchDashboard],
  );

  const removeMeal = useCallback(
    async (mealId: string) => {
      try {
        await deleteMeal(mealId);
        await fetchDashboard(false, { force: true });
      } catch (err) {
        logger.warn("dashboard", "Failed to delete meal", err);
        setError(err instanceof Error ? err.message : "Failed to delete meal");
      }
    },
    [fetchDashboard],
  );

  const toggleExercise = useCallback(
    async (planId: string, itemId: string, completed: boolean) => {
      if (busyExerciseRef.current.has(itemId)) return;
      setExerciseBusy(itemId, true);
      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          exercise: {
            ...prev.exercise,
            items: prev.exercise.items.map((item) =>
              item.id === itemId ? { ...item, completed } : item,
            ),
          },
        };
      });

      try {
        await updateExercisePlanItem(planId, itemId, {
          completed,
          date: dateKey,
        });
        await fetchDashboard(false, { force: true });
      } catch (err) {
        logger.warn("dashboard", "Failed to toggle exercise item", err);
        const message =
          err instanceof Error ? err.message : "Failed to update exercise";
        setData((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            exercise: {
              ...prev.exercise,
              items: prev.exercise.items.map((item) =>
                item.id === itemId
                  ? { ...item, completed: !completed }
                  : item,
              ),
            },
          };
        });
        await fetchDashboard(false, { force: true });
        setError(message);
      } finally {
        setExerciseBusy(itemId, false);
      }
    },
    [fetchDashboard, setExerciseBusy, dateKey],
  );

  return {
    data,
    loading,
    error,
    refetch,
    toggleMeal,
    removeMeal,
    toggleExercise,
    busyExerciseIds,
  };
}
