"use client";

import { logger } from "@/lib/logger";
import { useCallback, useEffect, useRef, useState } from "react";

import { MIU_DATA_CHANGED_EVENT } from "@/lib/miu/constants";

import { isLocalSlotAnchor, toLocalDateKey } from "@/lib/mealDate";
import type { ExercisePlanItemView } from "@/lib/exercisePlans";
import type {
  ExerciseActivityPatch,
  ExerciseActivityView,
} from "@/lib/exerciseActivities";
import type { MealEntryView, MacroTargets } from "@/lib/mealsClient";
import { updateExercisePlanItem } from "@/lib/exercisePlansClient";
import {
  createExerciseActivity,
  deleteExerciseActivity,
  updateExerciseActivity,
  type CreateExerciseActivityInput,
} from "@/lib/exerciseActivitiesClient";
import { useMealMutations } from "@/hooks/useMealMutations";

let dashboardExerciseToggleQueue: Promise<void> = Promise.resolve();

/**
 * Serialize exercise check-off PATCHes from the dashboard. Rapid optimistic
 * toggles on different rows otherwise open overlapping Serializable
 * transactions and can fail with Prisma P2034 (write conflict / deadlock).
 */
function enqueueDashboardExerciseToggle<T>(task: () => Promise<T>): Promise<T> {
  const run = dashboardExerciseToggleQueue.then(task, task);
  dashboardExerciseToggleQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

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
  activities: ExerciseActivityView[];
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

const SLOT_TYPE: Record<
  MealEntryView["slot"],
  DashboardMeal["type"]
> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  snack: "Snack",
  dinner: "Dinner",
};

const EMPTY_EXERCISE: DashboardExercise = {
  planId: null,
  planName: null,
  planProgress: 0,
  items: [],
  activities: [],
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

function deriveStats(
  meals: DashboardMeal[],
  base: DashboardStats,
): DashboardStats {
  const completed = meals.filter((meal) => meal.completed);
  const caloriesConsumed = completed.reduce(
    (sum, meal) => sum + meal.calories,
    0,
  );
  const plannedCalories = meals
    .filter((meal) => !meal.completed)
    .reduce((sum, meal) => sum + meal.calories, 0);
  const target = base.targets.calories;
  return {
    ...base,
    mealCompletionRate:
      meals.length > 0
        ? Math.round((completed.length / meals.length) * 100)
        : 0,
    totalCaloriesToday: caloriesConsumed,
    caloriesConsumedToday: caloriesConsumed,
    plannedCaloriesToday: plannedCalories,
    caloriesRemaining: Math.max(0, target - caloriesConsumed),
  };
}

function withMeals(
  data: DashboardData,
  dateKey: string,
  updateMeals: (meals: DashboardMeal[]) => DashboardMeal[],
): DashboardData {
  const todayMeals = updateMeals(data.todayMeals);
  const stats = deriveStats(todayMeals, data.stats);
  const weeklyData = data.weeklyData.map((day) =>
    day.date === dateKey
      ? { ...day, caloriesConsumed: stats.caloriesConsumedToday }
      : day,
  );
  return { ...data, todayMeals, stats, weeklyData };
}

function toDashboardMeal(entry: MealEntryView): DashboardMeal {
  return {
    ...entry,
    name: entry.title,
    type: SLOT_TYPE[entry.slot] ?? "Snack",
    image: entry.visualUrl ?? "",
    calories: entry.macros.calories,
  };
}

/** Keep the cached dashboard in sync after a toggle on another page. */
export function patchCachedExerciseCompletion(
  dateKey: string,
  itemId: string,
  completed: boolean,
): void {
  const cache = getOverviewCache();
  const cached = cache?.get(dateKey);
  if (!cache || !cached) return;
  if (!cached.data.exercise.items.some((item) => item.id === itemId)) return;
  cache.set(dateKey, {
    ...cached,
    data: {
      ...cached.data,
      exercise: {
        ...cached.data.exercise,
        items: cached.data.exercise.items.map((item) =>
          item.id === itemId ? { ...item, completed } : item,
        ),
      },
    },
  });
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
    return {
      ...json,
      exercise: {
        ...(json.exercise ?? EMPTY_EXERCISE),
        items: json.exercise?.items ?? [],
        activities: json.exercise?.activities ?? [],
      },
    };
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
  const [data, setDataState] = useState<DashboardData | null>(cachedAtMount);
  const [loading, setLoading] = useState(!cachedAtMount);
  const [error, setError] = useState<string | null>(null);
  const [busyExerciseIds, setBusyExerciseIds] = useState<Set<string>>(
    () => new Set(),
  );
  const dataRef = useRef<DashboardData | null>(cachedAtMount);
  const dataDateKeyRef = useRef<string | null>(
    cachedAtMount ? dateKey : null,
  );
  const dateKeyRef = useRef(dateKey);
  dateKeyRef.current = dateKey;
  const busyExerciseRef = useRef<Set<string>>(new Set());
  const requestSeqRef = useRef(0);

  const setExerciseBusy = useCallback((itemId: string, busy: boolean) => {
    const next = new Set(busyExerciseRef.current);
    if (busy) next.add(itemId);
    else next.delete(itemId);
    busyExerciseRef.current = next;
    setBusyExerciseIds(next);
  }, []);

  const commitData = useCallback((next: DashboardData | null, forDateKey: string) => {
    dataRef.current = next;
    dataDateKeyRef.current = next ? forDateKey : null;
    setDataState(next);
  }, []);

  /** Update the rendered dashboard and its SPA cache atomically. */
  const updateOptimistically = useCallback(
    (
      updater: (current: DashboardData) => DashboardData,
      forDateKey: string = dateKeyRef.current,
    ) => {
      const current = dataRef.current;
      if (!current || dataDateKeyRef.current !== forDateKey) return;
      // Invalidate any in-flight overview response that predates this local
      // change so a slow revalidation can't overwrite the optimistic state.
      requestSeqRef.current += 1;
      const next = updater(current);
      dataRef.current = next;
      setDataState(next);
      const cache = getOverviewCache();
      const cached = cache?.get(forDateKey);
      cache?.set(forDateKey, {
        data: next,
        ts: cached?.ts ?? Date.now(),
      });
    },
    [],
  );

  const fetchDashboard = useCallback(
    async (showLoader = true, options?: { force?: boolean }) => {
      const targetDateKey = dateKey;
      const requestId = ++requestSeqRef.current;
      const cache = getOverviewCache();
      const cached = cache?.get(targetDateKey);
      if (showLoader) {
        if (cached) {
          // Show cached dashboard immediately; revalidate silently below.
          commitData(cached.data, targetDateKey);
          setLoading(false);
        } else {
          if (dataDateKeyRef.current !== targetDateKey) {
            commitData(null, targetDateKey);
          }
          setLoading(true);
        }
      }
      setError(null);

      try {
        const json = await fetchOverviewData(targetDateKey, options);
        if (
          requestId !== requestSeqRef.current ||
          targetDateKey !== dateKeyRef.current
        ) {
          return;
        }
        commitData(json, targetDateKey);
        cache?.set(targetDateKey, { data: json, ts: Date.now() });
      } catch (err) {
        if (
          requestId !== requestSeqRef.current ||
          targetDateKey !== dateKeyRef.current
        ) {
          return;
        }
        const message = err instanceof Error ? err.message : "Unknown error";
        setError(message);
      } finally {
        if (showLoader && requestId === requestSeqRef.current) {
          setLoading(false);
        }
      }
    },
    [commitData, dateKey],
  );

  useEffect(() => {
    void fetchDashboard(true);
  }, [fetchDashboard]);

  const refetch = useCallback(async () => {
    await fetchDashboard(false, { force: true });
  }, [fetchDashboard]);

  useEffect(() => {
    const onMiuDataChanged = () => {
      void refetch();
    };
    window.addEventListener(MIU_DATA_CHANGED_EVENT, onMiuDataChanged);
    return () =>
      window.removeEventListener(MIU_DATA_CHANGED_EVENT, onMiuDataChanged);
  }, [refetch]);

  const applySavedMeal = useCallback(
    (entry: MealEntryView) => {
      updateOptimistically((current) =>
        withMeals(current, dateKeyRef.current, (meals) => {
          const without = meals.filter((meal) => meal.id !== entry.id);
          if (entry.date !== dateKeyRef.current) return without;
          return [...without, toDashboardMeal(entry)];
        }),
      );
    },
    [updateOptimistically],
  );

  const applyOptimisticToggle = useCallback(
    (mealId: string, completed: boolean) => {
      updateOptimistically((current) =>
        withMeals(current, dateKeyRef.current, (meals) =>
          meals.map((meal) =>
            meal.id === mealId ? { ...meal, completed } : meal,
          ),
        ),
      );
    },
    [updateOptimistically],
  );

  const removeMealsOptimistically = useCallback(
    (ids: string[]) => {
      const idSet = new Set(ids);
      updateOptimistically((current) =>
        withMeals(current, dateKeyRef.current, (meals) =>
          meals.filter((meal) => !idSet.has(meal.id)),
        ),
      );
    },
    [updateOptimistically],
  );

  const { toggle: toggleMealMutation, remove: removeMealMutation } =
    useMealMutations({
      onUpdated: applySavedMeal,
      onToggleStart: applyOptimisticToggle,
      onToggleError: applyOptimisticToggle,
      onRemoveStart: removeMealsOptimistically,
      onRemoveError: () => {
        // Revalidate in the background to restore any removed rows.
        void fetchDashboard(false, { force: true });
      },
    });

  const toggleMeal = useCallback(
    async (mealId: string): Promise<boolean> => {
      const current = dataRef.current?.todayMeals.find(
        (meal) => meal.id === mealId,
      );
      if (!current) return false;
      const nextCompleted = !current.completed;
      const timestamp =
        nextCompleted &&
        current.date === toLocalDateKey(new Date()) &&
        isLocalSlotAnchor(current.timestamp, current.slot)
          ? new Date().toISOString()
          : current.timestamp;
      return toggleMealMutation(mealId, nextCompleted, {
        title: current.name,
        slotLabel: current.type,
        timestamp,
      });
    },
    [toggleMealMutation],
  );

  const removeMeal = useCallback(
    async (mealId: string): Promise<boolean> => removeMealMutation(mealId),
    [removeMealMutation],
  );

  const toggleExercise = useCallback(
    async (planId: string, itemId: string, completed: boolean) => {
      if (busyExerciseRef.current.has(itemId)) return;
      setExerciseBusy(itemId, true);
      setError(null);
      // Optimistic: flip the row immediately (state + SPA cache), keep the
      // server sync silent.
      updateOptimistically((current) => ({
        ...current,
        exercise: {
          ...current.exercise,
          items: current.exercise.items.map((item) =>
            item.id === itemId ? { ...item, completed } : item,
          ),
        },
      }));

      try {
        await enqueueDashboardExerciseToggle(() =>
          updateExercisePlanItem(planId, itemId, {
            completed,
            date: dateKey,
          }),
        );
      } catch (err) {
        logger.warn("dashboard", "Failed to toggle exercise item", err);
        const message =
          err instanceof Error ? err.message : "Failed to update exercise";
        updateOptimistically((current) => ({
          ...current,
          exercise: {
            ...current.exercise,
            items: current.exercise.items.map((item) =>
              item.id === itemId
                ? { ...item, completed: !completed }
                : item,
            ),
          },
        }));
        setError(message);
      } finally {
        setExerciseBusy(itemId, false);
      }
    },
    [setExerciseBusy, dateKey, updateOptimistically],
  );

  const saveActivity = useCallback(
    async (
      input: CreateExerciseActivityInput,
      activityId?: string,
    ): Promise<ExerciseActivityView> => {
      let saved: ExerciseActivityView;
      if (activityId) {
        const patch: ExerciseActivityPatch = {
          title: input.title,
          durationMinutes: input.durationMinutes,
          intensity: input.intensity ?? null,
          replacesPlan: input.replacesPlan,
        };
        saved = await updateExerciseActivity(activityId, patch);
      } else {
        saved = await createExerciseActivity(input);
      }
      updateOptimistically((current) => {
        const existing = current.exercise.activities ?? [];
        const nextActivities = existing.some((item) => item.id === saved.id)
          ? existing.map((item) => (item.id === saved.id ? saved : item))
          : [...existing, saved];
        return {
          ...current,
          exercise: { ...current.exercise, activities: nextActivities },
        };
      });
      return saved;
    },
    [updateOptimistically],
  );

  const removeActivity = useCallback(
    async (activityId: string): Promise<boolean> => {
      const previous =
        dataRef.current?.exercise.activities?.find(
          (item) => item.id === activityId,
        ) ?? null;
      updateOptimistically((current) => ({
        ...current,
        exercise: {
          ...current.exercise,
          activities: (current.exercise.activities ?? []).filter(
            (item) => item.id !== activityId,
          ),
        },
      }));
      try {
        await deleteExerciseActivity(activityId);
        return true;
      } catch (err) {
        logger.warn("dashboard", "Failed to delete activity", err);
        if (previous) {
          updateOptimistically((current) => {
            if (
              (current.exercise.activities ?? []).some(
                (item) => item.id === previous.id,
              )
            ) {
              return current;
            }
            return {
              ...current,
              exercise: {
                ...current.exercise,
                activities: [
                  ...(current.exercise.activities ?? []),
                  previous,
                ],
              },
            };
          });
        }
        setError(
          err instanceof Error ? err.message : "Failed to delete activity",
        );
        return false;
      }
    },
    [updateOptimistically],
  );

  // Avoid one frame of the previous date's data when navigating dates before
  // the fetch effect commits the new state.
  const dateMatches = dataDateKeyRef.current === dateKey;
  const viewData = dateMatches
    ? data
    : (getOverviewCache()?.get(dateKey)?.data ?? null);
  const viewLoading = dateMatches ? loading : viewData === null;

  return {
    data: viewData,
    loading: viewLoading,
    error: dateMatches ? error : null,
    refetch,
    toggleMeal,
    removeMeal,
    toggleExercise,
    saveActivity,
    removeActivity,
    applySavedMeal,
    busyExerciseIds,
  };
}
