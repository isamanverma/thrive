"use client";

import { logger } from "@/lib/logger";
import { useCallback, useEffect, useState } from "react";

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
  caloriesRemaining: number;
  targets: MacroTargets;
  streakDays: number;
}

const overviewInFlight = new Map<string, Promise<DashboardData>>();

async function fetchOverviewData(dateKey: string): Promise<DashboardData> {
  const existing = overviewInFlight.get(dateKey);
  if (existing) return existing;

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
    overviewInFlight.delete(dateKey);
  });

  overviewInFlight.set(dateKey, request);
  return request;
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

export function useDashboardData(date: Date) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyExerciseId, setBusyExerciseId] = useState<string | null>(null);
  const dateKey = toLocalDateKey(date);

  const fetchDashboard = useCallback(
    async (showLoader = true) => {
      if (showLoader) setLoading(true);
      setError(null);

      try {
        const json = await fetchOverviewData(dateKey);
        setData(json);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown error";
        setError(message);
      } finally {
        if (showLoader) setLoading(false);
      }
    },
    [dateKey],
  );

  useEffect(() => {
    void fetchDashboard(true);
  }, [fetchDashboard]);

  const refetch = useCallback(async () => {
    await fetchDashboard(false);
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
        await fetchDashboard(false);
      } catch (err) {
        logger.warn("dashboard", "Failed to toggle meal", err);
        setError(
          err instanceof Error ? err.message : "Failed to update meal",
        );
        await fetchDashboard(false);
      }
    },
    [data, fetchDashboard],
  );

  const removeMeal = useCallback(
    async (mealId: string) => {
      try {
        await deleteMeal(mealId);
        await fetchDashboard(false);
      } catch (err) {
        logger.warn("dashboard", "Failed to delete meal", err);
        setError(err instanceof Error ? err.message : "Failed to delete meal");
      }
    },
    [fetchDashboard],
  );

  const toggleExercise = useCallback(
    async (planId: string, itemId: string, completed: boolean) => {
      setBusyExerciseId(itemId);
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
        await updateExercisePlanItem(planId, itemId, { completed });
        await fetchDashboard(false);
      } catch (err) {
        logger.warn("dashboard", "Failed to toggle exercise item", err);
        setError(
          err instanceof Error ? err.message : "Failed to update exercise",
        );
        await fetchDashboard(false);
      } finally {
        setBusyExerciseId(null);
      }
    },
    [fetchDashboard],
  );

  return {
    data,
    loading,
    error,
    refetch,
    toggleMeal,
    removeMeal,
    toggleExercise,
    busyExerciseId,
  };
}
