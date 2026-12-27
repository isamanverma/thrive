"use client";

import { logger } from "@/lib/logger";
import { useCallback, useEffect, useRef, useState } from "react";

import { toLocalDateKey } from "@/lib/mealDate";
import type { ExercisePlanItemView } from "@/lib/exercisePlans";
import type { MealEntryView, MacroTargets } from "@/lib/mealsClient";
import { updateExercisePlanItem } from "@/lib/exercisePlansClient";
import { useMealMutations } from "@/hooks/useMealMutations";

export interface DashboardMeal extends MealEntryView {
  name: string;
  type: "Breakfast" | "Lunch" | "Snack" | "Dinner";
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
/**
 * SPA-session cache keyed by local date key. Keeps Dashboard instant when
 * switching back from Meal Plans (revalidated silently in the background).
 * Stored on window so route chunks share it in the browser only.
 */
type OverviewCacheEntry = { data: DashboardData; ts: number };
type WindowWithOverviewCache = Window & {
  __thriveOverviewCache?: Map<string, OverviewCacheEntry>;
};

function getOverviewCache(): Map<string, OverviewCacheEntry> | null {
  if (typeof window === "undefined") return null;
  const win = window as WindowWithOverviewCache;
  if (!win.__thriveOverviewCache) {
    win.__thriveOverviewCache = new Map();
  }
  return win.__thriveOverviewCache;
}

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
  const dateKey = toLocalDateKey(date);
  const cachedAtMount = getOverviewCache()?.get(dateKey)?.data ?? null;
  const [data, setData] = useState<DashboardData | null>(cachedAtMount);
  const [loading, setLoading] = useState(!cachedAtMount);
  const [error, setError] = useState<string | null>(null);
  const [busyExerciseIds, setBusyExerciseIds] = useState<Set<string>>(
    () => new Set(),
  );
  const busyExerciseRef = useRef<Set<string>>(new Set());
  const requestSeqRef = useRef(0);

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
      const cache = getOverviewCache();
      const cached = cache?.get(dateKey);
      if (showLoader) {
        if (cached) {
          // Show cached dashboard immediately; revalidate silently below.
          setData(cached.data);
          setLoading(false);
        } else {
          setLoading(true);
        }
      }
      setError(null);

      try {
        const json = await fetchOverviewData(dateKey, options);
        if (requestId !== requestSeqRef.current) return;
        setData(json);
        cache?.set(dateKey, { data: json, ts: Date.now() });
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

  const applyOptimisticToggle = useCallback(
    (mealId: string, completed: boolean) => {
      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          todayMeals: prev.todayMeals.map((meal) =>
            meal.id === mealId ? { ...meal, completed } : meal,
          ),
        };
      });
    },
    [],
  );

  const { toggle: toggleMealMutation, remove: removeMealMutation } =
    useMealMutations({
      onChanged: async () => {
        await fetchDashboard(false, { force: true });
      },
      onToggleStart: applyOptimisticToggle,
      onToggleError: applyOptimisticToggle,
    });

  const toggleMeal = useCallback(
    async (mealId: string): Promise<boolean> => {
      const current = data?.todayMeals.find((meal) => meal.id === mealId);
      if (!current) return false;
      return toggleMealMutation(mealId, !current.completed, {
        title: current.name,
        slotLabel: current.type,
      });
    },
    [data, toggleMealMutation],
  );

  const removeMeal = useCallback(
    async (mealId: string): Promise<boolean> => removeMealMutation(mealId),
    [removeMealMutation],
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
