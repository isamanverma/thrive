"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useUserPreferences } from "@/hooks/useUserPreferences";
import { toLocalDateKey } from "@/lib/mealDate";
import {
  deleteMeal,
  fetchMeals,
  updateMeal,
  type MealEntryView,
  type MealUpdate,
} from "@/lib/mealsClient";

import type {
  DailyStats,
  MacroTargets,
  MealType,
  MealTypeCapitalized,
  ViewMode,
  WeeklyMeals,
  WeeklyStats,
} from "../types";

const MEAL_TYPES: MealType[] = ["breakfast", "lunch", "snack", "dinner"];

const FALLBACK_TARGETS: MacroTargets = {
  calories: 2000,
  protein: 150,
  carbs: 250,
  fat: 65,
};

export function slotToCapitalized(slot: MealType): MealTypeCapitalized {
  switch (slot) {
    case "breakfast":
      return "Breakfast";
    case "lunch":
      return "Lunch";
    case "dinner":
      return "Dinner";
    default:
      return "Snack";
  }
}

export function capitalizeToSlot(type: string): MealType {
  const lower = type.toLowerCase();
  return MEAL_TYPES.includes(lower as MealType)
    ? (lower as MealType)
    : "snack";
}

function addLocalDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function startOfWeekLocal(date: Date, weekStartDay: number): Date {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const offset = (start.getDay() - weekStartDay + 7) % 7;
  start.setDate(start.getDate() - offset);
  return start;
}

export function useMealPlanData() {
  const [viewMode, setViewMode] = useState<ViewMode>("daily");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [weeklyMeals, setWeeklyMeals] = useState<WeeklyMeals>({});
  const [targets, setTargets] = useState<MacroTargets>(FALLBACK_TARGETS);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const loadingRef = useRef(false);

  const { preferences, isLoading: preferencesLoading } = useUserPreferences();
  const weekStartDay = preferencesLoading ? 1 : (preferences.weekStartDay ?? 1);
  const dayCount = preferencesLoading
    ? 7
    : Math.max(1, preferences.dayCount ?? 7);

  const gridStart = useMemo(
    () => startOfWeekLocal(currentDate, weekStartDay),
    [currentDate, weekStartDay],
  );
  const dayDates = useMemo(
    () => Array.from({ length: dayCount }, (_, index) => addLocalDays(gridStart, index)),
    [gridStart, dayCount],
  );
  const dayKeys = useMemo(() => dayDates.map(toLocalDateKey), [dayDates]);

  const currentDayIndex = useMemo(() => {
    const key = toLocalDateKey(currentDate);
    const index = dayKeys.indexOf(key);
    return index >= 0 ? index : 0;
  }, [currentDate, dayKeys]);

  const todayInCurrentWeek = useMemo(() => {
    const index = dayKeys.indexOf(toLocalDateKey(new Date()));
    return index >= 0 ? index : null;
  }, [dayKeys]);

  const loadMeals = useCallback(
    async (options?: { preserveUI?: boolean }) => {
      if (loadingRef.current) return;
      loadingRef.current = true;
      const from = dayKeys[0];
      const to = dayKeys[dayKeys.length - 1];

      try {
        if (options?.preserveUI) {
          setIsRefreshing(true);
        } else {
          setIsLoading(true);
        }

        const data = await fetchMeals(from, to);
        if (!data) {
          setWeeklyMeals({});
          return;
        }

        const next: WeeklyMeals = {};
        for (let i = 0; i < dayCount; i++) next[i] = {};

        for (const entry of data.entries) {
          const dayIndex = dayKeys.indexOf(entry.date);
          if (dayIndex < 0) continue;
          const day = next[dayIndex];
          const slot = entry.slot;
          const list = [...(day[slot] ?? [])];
          list.push(entry);
          day[slot] = list;
        }
        for (let i = 0; i < dayCount; i++) {
          MEAL_TYPES.forEach((slot) => {
            const entries = next[i][slot];
            if (entries) {
              next[i][slot] = [...entries].sort((a, b) =>
                a.timestamp.localeCompare(b.timestamp),
              );
            }
          });
        }

        setWeeklyMeals(next);
        setTargets(data.targets ?? FALLBACK_TARGETS);
      } catch (error) {
        console.error("Error loading meals:", error);
        setWeeklyMeals({});
      } finally {
        loadingRef.current = false;
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [dayKeys, dayCount],
  );

  useEffect(() => {
    void loadMeals();
  }, [loadMeals]);

  const refresh = useCallback(async () => {
    await loadMeals({ preserveUI: true });
  }, [loadMeals]);

  const updateEntry = useCallback(
    async (id: string, patch: MealUpdate) => {
      await updateMeal(id, patch);
      await loadMeals({ preserveUI: true });
    },
    [loadMeals],
  );

  const deleteEntry = useCallback(
    async (id: string) => {
      await deleteMeal(id);
      await loadMeals({ preserveUI: true });
    },
    [loadMeals],
  );

  const dailyEntries = useMemo(() => {
    const day = weeklyMeals[currentDayIndex] ?? {};
    return MEAL_TYPES.flatMap((slot) => day[slot] ?? []).sort((a, b) =>
      a.timestamp.localeCompare(b.timestamp),
    );
  }, [weeklyMeals, currentDayIndex]);

  const dailyStats: DailyStats = useMemo(() => {
    const totals = dailyEntries.reduce(
      (acc, entry) => ({
        calories: acc.calories + entry.macros.calories,
        protein: acc.protein + entry.macros.protein,
        carbs: acc.carbs + entry.macros.carbs,
        fat: acc.fat + entry.macros.fat,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 },
    );
    return {
      totalCalories: totals.calories,
      caloriesLeft: targets.calories - totals.calories,
      protein: totals.protein,
      carbs: totals.carbs,
      fat: totals.fat,
      goal: targets.calories,
      targets,
    };
  }, [dailyEntries, targets]);

  const weeklyStats: WeeklyStats = useMemo(() => {
    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFat = 0;
    let daysWithData = 0;

    for (let i = 0; i < dayCount; i++) {
      const day = weeklyMeals[i] ?? {};
      const entries = MEAL_TYPES.flatMap((slot) => day[slot] ?? []);
      if (entries.length === 0) continue;
      daysWithData++;
      for (const entry of entries) {
        totalCalories += entry.macros.calories;
        totalProtein += entry.macros.protein;
        totalCarbs += entry.macros.carbs;
        totalFat += entry.macros.fat;
      }
    }

    const divisor = daysWithData || 1;
    return {
      avgCalories: Math.round(totalCalories / divisor),
      avgProtein: Math.round(totalProtein / divisor),
      avgCarbs: Math.round(totalCarbs / divisor),
      avgFat: Math.round(totalFat / divisor),
    };
  }, [weeklyMeals, dayCount]);

  const navigateDate = useCallback(
    (
      direction: "prev" | "next" | "today" | "date",
      date?: Date,
      _newDayCount?: number,
    ) => {
      if (direction === "today") {
        setCurrentDate(new Date());
        return;
      }
      if (direction === "date" && date) {
        setCurrentDate(new Date(date));
        return;
      }
      setCurrentDate((prev) => {
        const step =
          viewMode === "weekly"
            ? direction === "next"
              ? 7
              : -7
            : direction === "next"
              ? 1
              : -1;
        const next = new Date(prev);
        next.setDate(prev.getDate() + step);
        return next;
      });
    },
    [viewMode],
  );

  return {
    viewMode,
    setViewMode,
    currentDate,
    currentDayIndex,
    todayInCurrentWeek,
    weekStartDay,
    dayCount,
    dayKeys,
    dayDates,
    weeklyMeals,
    dailyEntries,
    targets,
    weeklyStats,
    dailyStats,
    isLoading,
    isRefreshing,
    navigateDate,
    refresh,
    updateEntry,
    deleteEntry,
  };
}

export type { MealEntryView };

export function groupDayEntries(day: Partial<Record<MealType, MealEntryView[]>>) {
  return {
    Breakfast: day.breakfast ?? [],
    Lunch: day.lunch ?? [],
    Snack: day.snack ?? [],
    Dinner: day.dinner ?? [],
  };
}
