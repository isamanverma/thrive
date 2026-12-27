"use client";

import { logger } from "@/lib/logger";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useUserPreferences } from "@/hooks/useUserPreferences";
import { addDays, toLocalDateKey, toLocalSlotTimestamp } from "@/lib/mealDate";
import {
  createMeal,
  duplicateMeal,
  fetchMeals,
  updateMeal,
  type MealEntryView,
} from "@/lib/mealsClient";
import {
  buildCopyDayDrafts,
  buildPlanLikeLastWeekDrafts,
  collectBoardEntries,
  planSlotDuplicate,
  planSlotEat,
  planSlotMove,
} from "../mealPlanMutations";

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

const MAX_RANGE_DAYS = 7;
const DESKTOP_DEFAULT_RANGE_DAYS = 7;
const PHONE_DEFAULT_RANGE_DAYS = 3;
const PHONE_VIEWPORT_QUERY = "(max-width: 767px)";
const DEFAULT_RANGE_VERSION = 2;
const VIEW_STATE_STORAGE_KEY = "thrive:meal-plans-view-state";

function isPhoneViewport(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia(PHONE_VIEWPORT_QUERY).matches;
}

function defaultRangeDays(): number {
  return isPhoneViewport()
    ? PHONE_DEFAULT_RANGE_DAYS
    : DESKTOP_DEFAULT_RANGE_DAYS;
}

/**
 * Default multi-day window for the given anchor date.
 * - Desktop: the full week containing the anchor date.
 * - Phone: a 3-day window inside that week that includes the anchor date.
 *   If the anchor is near the end of the week, the window shifts back so it
 *   still fits within the same week and always includes the current day.
 */
function resolveDefaultRange(
  baseDate: Date,
  weekStartDay: number,
  phone = isPhoneViewport(),
): { start: Date; end: Date } {
  const weekStart = startOfWeekLocal(baseDate, weekStartDay);
  if (!phone) {
    return {
      start: weekStart,
      end: addLocalDays(weekStart, DESKTOP_DEFAULT_RANGE_DAYS - 1),
    };
  }

  const normalized = normalizeLocalDate(baseDate);
  const dayOffset = Math.min(
    MAX_RANGE_DAYS - 1,
    Math.max(0, daysBetweenInclusive(weekStart, normalized) - 1),
  );
  const startOffset = Math.min(
    dayOffset,
    MAX_RANGE_DAYS - PHONE_DEFAULT_RANGE_DAYS,
  );
  const start = addLocalDays(weekStart, startOffset);
  return {
    start,
    end: addLocalDays(start, PHONE_DEFAULT_RANGE_DAYS - 1),
  };
}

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

function normalizeLocalDate(date: Date): Date {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function addLocalDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function startOfWeekLocal(date: Date, weekStartDay: number): Date {
  const start = normalizeLocalDate(date);
  const offset = (start.getDay() - weekStartDay + 7) % 7;
  start.setDate(start.getDate() - offset);
  return start;
}

function daysBetweenInclusive(start: Date, end: Date): number {
  const a = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  const b = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());
  return Math.max(1, Math.round(Math.abs(b - a) / 86_400_000) + 1);
}

function buildDateRange(start: Date, end: Date): Date[] {
  const from = normalizeLocalDate(start);
  const to = normalizeLocalDate(end);
  const first = from <= to ? from : to;
  const last = from <= to ? to : from;
  const dates: Date[] = [];
  let cursor = first;

  while (cursor <= last && dates.length < MAX_RANGE_DAYS) {
    dates.push(new Date(cursor));
    cursor = addLocalDays(cursor, 1);
  }

  return dates.length > 0 ? dates : [normalizeLocalDate(new Date())];
}

interface PersistedMealPlanViewState {
  viewMode: ViewMode;
  currentDate: Date;
  rangeStart: Date;
  rangeEnd: Date;
  rangeIsCustom: boolean;
  defaultRangeVersion: number;
}

function parseLocalDateKey(value: unknown): Date | null {
  if (typeof value !== "string") return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const date = normalizeLocalDate(
    new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])),
  );
  if (Number.isNaN(date.getTime())) return null;
  return toLocalDateKey(date) === value ? date : null;
}

function readPersistedViewState(): PersistedMealPlanViewState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(VIEW_STATE_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    const record = parsed as Record<string, unknown>;

    const viewMode =
      record.viewMode === "weekly" || record.viewMode === "daily"
        ? record.viewMode
        : null;
    const currentDate = parseLocalDateKey(record.currentDate);
    const rangeStart = parseLocalDateKey(record.rangeStart);
    const rangeEnd = parseLocalDateKey(record.rangeEnd);

    if (!viewMode || !currentDate || !rangeStart || !rangeEnd) return null;

    const orderedStart = rangeEnd < rangeStart ? rangeEnd : rangeStart;
    const orderedEnd = rangeEnd < rangeStart ? rangeStart : rangeEnd;
    const clampedEnd =
      daysBetweenInclusive(orderedStart, orderedEnd) > MAX_RANGE_DAYS
        ? addLocalDays(orderedStart, MAX_RANGE_DAYS - 1)
        : orderedEnd;

    return {
      viewMode,
      currentDate,
      rangeStart: orderedStart,
      rangeEnd: clampedEnd,
      rangeIsCustom: record.rangeIsCustom === true,
      defaultRangeVersion:
        typeof record.defaultRangeVersion === "number"
          ? record.defaultRangeVersion
          : 0,
    };
  } catch {
    return null;
  }
}

function writePersistedViewState(state: PersistedMealPlanViewState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      VIEW_STATE_STORAGE_KEY,
      JSON.stringify({
        viewMode: state.viewMode,
        currentDate: toLocalDateKey(state.currentDate),
        rangeStart: toLocalDateKey(state.rangeStart),
        rangeEnd: toLocalDateKey(state.rangeEnd),
        rangeIsCustom: state.rangeIsCustom,
        defaultRangeVersion: state.defaultRangeVersion,
      }),
    );
  } catch {
    // Storage unavailable/full — keep in-memory view state only.
  }
}

interface MealPlanSnapshot {
  viewMode: ViewMode;
  currentDate: Date;
  rangeStart: Date;
  rangeEnd: Date;
  rangeIsCustom: boolean;
  weeklyMeals: WeeklyMeals;
  targets: MacroTargets;
}

/**
 * In-memory snapshot for instant back/forward navigation between Dashboard
 * and Meal Plans. Stored on window (browser only) so route chunks share it.
 * The board renders cached data immediately and revalidates silently.
 */
type WindowWithMealPlanSnapshot = Window & {
  __thriveMealPlanSnapshot?: MealPlanSnapshot;
};

function readMealPlanSnapshot(): MealPlanSnapshot | null {
  if (typeof window === "undefined") return null;
  return (window as WindowWithMealPlanSnapshot).__thriveMealPlanSnapshot ?? null;
}

function writeMealPlanSnapshot(snapshot: MealPlanSnapshot): void {
  if (typeof window === "undefined") return;
  (window as WindowWithMealPlanSnapshot).__thriveMealPlanSnapshot = snapshot;
}

export function useMealPlanData() {
  const initialSnapshotRef = useRef<MealPlanSnapshot | null>(
    readMealPlanSnapshot(),
  );
  const initialSnapshot = initialSnapshotRef.current;
  const hasSnapshotRef = useRef(Boolean(initialSnapshot));
  const [viewMode, setViewModeState] = useState<ViewMode>(
    initialSnapshot?.viewMode ?? "daily",
  );
  const [currentDate, setCurrentDate] = useState<Date>(() =>
    initialSnapshot
      ? new Date(initialSnapshot.currentDate)
      : normalizeLocalDate(new Date()),
  );
  const [rangeStart, setRangeStart] = useState<Date>(() =>
    initialSnapshot
      ? new Date(initialSnapshot.rangeStart)
      : normalizeLocalDate(new Date()),
  );
  const [rangeEnd, setRangeEnd] = useState<Date>(() =>
    initialSnapshot
      ? new Date(initialSnapshot.rangeEnd)
      : addLocalDays(
          normalizeLocalDate(new Date()),
          defaultRangeDays() - 1,
        ),
  );
  const [rangeIsCustom, setRangeIsCustom] = useState(
    initialSnapshot?.rangeIsCustom ?? false,
  );
  const [weeklyMeals, setWeeklyMeals] = useState<WeeklyMeals>(
    initialSnapshot?.weeklyMeals ?? {},
  );
  const [targets, setTargets] = useState<MacroTargets>(
    initialSnapshot?.targets ?? FALLBACK_TARGETS,
  );
  const [isLoading, setIsLoading] = useState(!initialSnapshot);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isViewReady, setIsViewReady] = useState(Boolean(initialSnapshot));
  const requestIdRef = useRef(0);

  const { preferences, isLoading: preferencesLoading } = useUserPreferences();
  const weekStartDay = preferencesLoading ? 1 : (preferences.weekStartDay ?? 1);
  const isMultiDay = viewMode === "weekly";

  // Restore the last Day/Multi-Day view and selected date/range after route
  // changes (e.g. Meal Plans → Dashboard → Meal Plans).
  useEffect(() => {
    if (hasSnapshotRef.current) return;
    let active = true;
    const saved = readPersistedViewState();
    queueMicrotask(() => {
      if (!active) return;
      if (saved) {
        setViewModeState(saved.viewMode);

        let restoredCurrentDate = saved.currentDate;
        let restoredStart = saved.rangeStart;
        let restoredEnd = saved.rangeEnd;

        // Migrate old persisted default ranges (7 days, or the first version
        // of the phone default) to the current phone default window that is
        // guaranteed to include today. Custom ranges and newer saved ranges
        // are restored exactly as the user left them.
        if (
          saved.viewMode === "weekly" &&
          !saved.rangeIsCustom &&
          isPhoneViewport() &&
          saved.defaultRangeVersion < DEFAULT_RANGE_VERSION
        ) {
          const today = normalizeLocalDate(new Date());
          const weekStartsOn = saved.rangeStart.getDay();
          const nextRange = resolveDefaultRange(today, weekStartsOn, true);
          restoredCurrentDate = nextRange.start;
          restoredStart = nextRange.start;
          restoredEnd = nextRange.end;
        }

        setCurrentDate(restoredCurrentDate);
        setRangeStart(restoredStart);
        setRangeEnd(restoredEnd);
        setRangeIsCustom(saved.rangeIsCustom);
      }
      setIsViewReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isViewReady) return;
    writePersistedViewState({
      viewMode,
      currentDate,
      rangeStart,
      rangeEnd,
      rangeIsCustom,
      defaultRangeVersion: DEFAULT_RANGE_VERSION,
    });
    writeMealPlanSnapshot({
      viewMode,
      currentDate: new Date(currentDate),
      rangeStart: new Date(rangeStart),
      rangeEnd: new Date(rangeEnd),
      rangeIsCustom,
      weeklyMeals,
      targets,
    });
  }, [
    isViewReady,
    viewMode,
    currentDate,
    rangeStart,
    rangeEnd,
    rangeIsCustom,
    weeklyMeals,
    targets,
  ]);

  /**
   * Daily view keeps a 7-day week window so the nutrition summary chart can
   * show the surrounding week. Multi-day view renders exactly the dates the
   * user selected on the calendar.
   */
  const dayDates = useMemo(() => {
    if (isMultiDay) return buildDateRange(rangeStart, rangeEnd);
    const weekStart = startOfWeekLocal(currentDate, weekStartDay);
    return Array.from({ length: 7 }, (_, index) =>
      addLocalDays(weekStart, index),
    );
  }, [isMultiDay, rangeStart, rangeEnd, currentDate, weekStartDay]);

  const dayCount = dayDates.length;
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
    async (options?: { preserveUI?: boolean; silent?: boolean }) => {
      const from = dayKeys[0];
      const to = dayKeys[dayKeys.length - 1];
      const requestId = ++requestIdRef.current;

      if (options?.preserveUI) {
        if (!options.silent) setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      try {
        const data = await fetchMeals(from, to);
        if (requestId !== requestIdRef.current) return;

        if (!data) {
          setWeeklyMeals({});
          setLoadError("Failed to load meals for this range.");
          return;
        }

        const next: WeeklyMeals = {};
        for (let i = 0; i < dayKeys.length; i++) next[i] = {};

        for (const entry of data.entries) {
          const dayIndex = dayKeys.indexOf(entry.date);
          if (dayIndex < 0) continue;
          const day = next[dayIndex];
          const slot = entry.slot;
          const list = [...(day[slot] ?? [])];
          list.push(entry);
          day[slot] = list;
        }
        for (let i = 0; i < dayKeys.length; i++) {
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
        setLoadError(null);
      } catch (error) {
        if (requestId !== requestIdRef.current) return;
        logger.warn("meal-plans", "Failed to load meals", error);
        if (!options?.preserveUI) {
          setWeeklyMeals({});
          setLoadError("Failed to load meals for this range.");
        }
      } finally {
        if (requestId === requestIdRef.current) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [dayKeys],
  );

  useEffect(() => {
    if (!isViewReady) return;
    if (hasSnapshotRef.current) {
      // Snapshot is already rendered; refresh quietly without a skeleton.
      hasSnapshotRef.current = false;
      void loadMeals({ preserveUI: true, silent: true });
      return;
    }
    void loadMeals();
  }, [isViewReady, loadMeals]);

  const refresh = useCallback(async () => {
    await loadMeals({ preserveUI: true });
  }, [loadMeals]);

  const duplicateSlot = useCallback(
    async (
      dayIndex: number,
      slot: MealType,
      options?: { asPlanned?: boolean },
    ) => {
      const sourceEntries = weeklyMeals[dayIndex]?.[slot] ?? [];
      if (sourceEntries.length === 0) return;

      const asPlanned = options?.asPlanned === true;
      const previous = weeklyMeals;
      setWeeklyMeals(
        planSlotDuplicate(previous, dayIndex, slot, Date.now(), undefined, {
          asPlanned,
        }),
      );
      setIsMutating(true);
      try {
        await Promise.all(
          sourceEntries.map((entry) =>
            duplicateMeal(entry.id, asPlanned ? { asPlanned: true } : undefined),
          ),
        );
        await loadMeals({ preserveUI: true });
      } catch (error) {
        setWeeklyMeals(previous);
        await loadMeals({ preserveUI: true });
        throw error;
      } finally {
        setIsMutating(false);
      }
    },
    [weeklyMeals, loadMeals],
  );

  /** Mark every entry in a cell as eaten (same-cell drop or menu action). */
  const markSlotEaten = useCallback(
    async (dayIndex: number, slot: MealType): Promise<number> => {
      const targetDateKey = dayKeys[dayIndex];
      if (!targetDateKey) return 0;
      const todayKey = toLocalDateKey(new Date());
      const plan = planSlotEat(
        weeklyMeals,
        dayIndex,
        slot,
        dayIndex,
        slot,
        targetDateKey,
        todayKey,
        new Date(),
      );
      if (!plan || plan.updates.length === 0) return 0;

      const previous = weeklyMeals;
      setWeeklyMeals(plan.weeklyMeals);
      setIsMutating(true);
      try {
        await Promise.all(
          plan.updates.map((update) =>
            updateMeal(update.id, {
              date: update.date,
              slot: update.slot,
              timestamp: update.timestamp,
              completed: true,
            }),
          ),
        );
        await loadMeals({ preserveUI: true });
        return plan.updates.length;
      } catch (error) {
        setWeeklyMeals(previous);
        await loadMeals({ preserveUI: true });
        throw error;
      } finally {
        setIsMutating(false);
      }
    },
    [dayKeys, weeklyMeals, loadMeals],
  );

  /**
   * Drop a planned card onto an "Ate it ✓" strip: move it into the target
   * day/slot and mark it eaten (same-cell drops work too).
   */
  const eatSlot = useCallback(
    async (
      sourceDayIndex: number,
      sourceSlot: MealType,
      targetDayIndex: number,
      targetSlot: MealType,
    ): Promise<number> => {
      const targetDateKey = dayKeys[targetDayIndex];
      if (!targetDateKey) return 0;
      const todayKey = toLocalDateKey(new Date());
      const plan = planSlotEat(
        weeklyMeals,
        sourceDayIndex,
        sourceSlot,
        targetDayIndex,
        targetSlot,
        targetDateKey,
        todayKey,
        new Date(),
      );
      if (!plan || plan.updates.length === 0) return 0;

      const previous = weeklyMeals;
      setWeeklyMeals(plan.weeklyMeals);
      setIsMutating(true);
      try {
        await Promise.all(
          plan.updates.map((update) =>
            updateMeal(update.id, {
              date: update.date,
              slot: update.slot,
              timestamp: update.timestamp,
              completed: true,
            }),
          ),
        );
        await loadMeals({ preserveUI: true });
        return plan.updates.length;
      } catch (error) {
        setWeeklyMeals(previous);
        await loadMeals({ preserveUI: true });
        throw error;
      } finally {
        setIsMutating(false);
      }
    },
    [dayKeys, weeklyMeals, loadMeals],
  );

  /** Move every eaten entry in a cell back to planned (menu action). */
  const unplanSlot = useCallback(
    async (dayIndex: number, slot: MealType): Promise<number> => {
      const entries = (weeklyMeals[dayIndex]?.[slot] ?? []).filter(
        (entry) => entry.completed,
      );
      if (entries.length === 0) return 0;

      const previous = weeklyMeals;
      const next = { ...weeklyMeals };
      const day = { ...(next[dayIndex] ?? {}) };
      const remaining = (day[slot] ?? []).filter((entry) => !entry.completed);
      const unplanned = entries.map((entry) => ({
        ...entry,
        completed: false,
        timestamp: toLocalSlotTimestamp(entry.date, entry.slot),
      }));
      day[slot] = [...remaining, ...unplanned].sort((a, b) => {
        const byTime = a.timestamp.localeCompare(b.timestamp);
        return byTime !== 0 ? byTime : a.id.localeCompare(b.id);
      });
      next[dayIndex] = day;
      setWeeklyMeals(next);
      setIsMutating(true);
      try {
        await Promise.all(
          unplanned.map((entry) =>
            updateMeal(entry.id, {
              completed: false,
              timestamp: entry.timestamp,
            }),
          ),
        );
        await loadMeals({ preserveUI: true });
        return unplanned.length;
      } catch (error) {
        setWeeklyMeals(previous);
        await loadMeals({ preserveUI: true });
        throw error;
      } finally {
        setIsMutating(false);
      }
    },
    [weeklyMeals, loadMeals],
  );

  /** Copy previous week's meals into this board as planned (skipping existing). */
  const planLikeLastWeek = useCallback(async (): Promise<number> => {
    const from = addDays(dayKeys[0], -7);
    const to = addDays(dayKeys[dayKeys.length - 1], -7);
    setIsMutating(true);
    try {
      const previousData = await fetchMeals(from, to, { force: true });
      if (!previousData) throw new Error("Failed to load last week's meals");
      const drafts = buildPlanLikeLastWeekDrafts(
        previousData.entries,
        dayKeys,
        collectBoardEntries(weeklyMeals),
      );
      if (drafts.length === 0) return 0;
      await Promise.all(drafts.map((draft) => createMeal(draft)));
      await loadMeals({ preserveUI: true });
      return drafts.length;
    } finally {
      setIsMutating(false);
    }
  }, [dayKeys, weeklyMeals, loadMeals]);

  /** Copy a day's meals to another date as planned (idempotent). */
  const copyDayToDate = useCallback(
    async (sourceDateKey: string, targetDateKey: string): Promise<number> => {
      const sourceEntries = collectBoardEntries(weeklyMeals).filter(
        (entry) => entry.date === sourceDateKey,
      );
      if (sourceEntries.length === 0) return 0;
      setIsMutating(true);
      try {
        let targetExisting = collectBoardEntries(weeklyMeals).filter(
          (entry) => entry.date === targetDateKey,
        );
        if (!dayKeys.includes(targetDateKey)) {
          const targetData = await fetchMeals(
            targetDateKey,
            targetDateKey,
            { force: true },
          );
          targetExisting = targetData?.entries ?? targetExisting;
        }
        const drafts = buildCopyDayDrafts(
          sourceEntries,
          targetDateKey,
          targetExisting,
        );
        if (drafts.length === 0) return 0;
        await Promise.all(drafts.map((draft) => createMeal(draft)));
        await loadMeals({ preserveUI: true });
        return drafts.length;
      } finally {
        setIsMutating(false);
      }
    },
    [weeklyMeals, dayKeys, loadMeals],
  );

  const moveSlot = useCallback(
    async (
      sourceDayIndex: number,
      sourceSlot: MealType,
      targetDayIndex: number,
      targetSlot: MealType,
      targetDateKey: string,
    ) => {
      const plan = planSlotMove(
        weeklyMeals,
        sourceDayIndex,
        sourceSlot,
        targetDayIndex,
        targetSlot,
        targetDateKey,
      );
      if (!plan) return;

      const previous = weeklyMeals;
      setWeeklyMeals(plan.weeklyMeals);
      setIsMutating(true);
      try {
        await Promise.all(
          plan.updates.map((update) =>
            updateMeal(update.id, {
              date: targetDateKey,
              slot: targetSlot,
              timestamp: update.timestamp,
            }),
          ),
        );
        await loadMeals({ preserveUI: true });
      } catch (error) {
        setWeeklyMeals(previous);
        await loadMeals({ preserveUI: true });
        throw error;
      } finally {
        setIsMutating(false);
      }
    },
    [weeklyMeals, loadMeals],
  );

  const dailyEntries = useMemo(() => {
    const day = weeklyMeals[currentDayIndex] ?? {};
    return MEAL_TYPES.flatMap((slot) => day[slot] ?? []).sort((a, b) =>
      a.timestamp.localeCompare(b.timestamp),
    );
  }, [weeklyMeals, currentDayIndex]);

  const dailyStats: DailyStats = useMemo(() => {
    const eaten = dailyEntries.filter((entry) => entry.completed);
    const totals = eaten.reduce(
      (acc, entry) => ({
        calories: acc.calories + entry.macros.calories,
        protein: acc.protein + entry.macros.protein,
        carbs: acc.carbs + entry.macros.carbs,
        fat: acc.fat + entry.macros.fat,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 },
    );
    const plannedCalories = dailyEntries
      .filter((entry) => !entry.completed)
      .reduce((sum, entry) => sum + entry.macros.calories, 0);
    return {
      totalCalories: totals.calories,
      plannedCalories,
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
    let plannedCalories = 0;

    for (let i = 0; i < dayCount; i++) {
      const day = weeklyMeals[i] ?? {};
      const entries = MEAL_TYPES.flatMap((slot) => day[slot] ?? []);
      const eaten = entries.filter((entry) => entry.completed);
      plannedCalories += entries
        .filter((entry) => !entry.completed)
        .reduce((sum, entry) => sum + entry.macros.calories, 0);
      if (eaten.length === 0) continue;
      daysWithData++;
      for (const entry of eaten) {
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
      plannedCalories,
    };
  }, [weeklyMeals, dayCount]);

  const setViewMode = useCallback(
    (mode: ViewMode) => {
      if (mode === viewMode) return;
      setViewModeState(mode);
      if (mode === "weekly") {
        // Start multi-day view on the week containing the selected date.
        // Phone gets a 3-day window that includes the selected day; wider
        // screens get the full week.
        const nextRange = resolveDefaultRange(currentDate, weekStartDay);
        setRangeStart(nextRange.start);
        setRangeEnd(nextRange.end);
        setCurrentDate(nextRange.start);
        setRangeIsCustom(false);
      } else {
        // Returning to Day view should always land on today.
        setCurrentDate(normalizeLocalDate(new Date()));
      }
    },
    [currentDate, viewMode, weekStartDay],
  );

  const navigateDate = useCallback(
    (
      direction: "prev" | "next" | "today" | "date",
      date?: Date,
      newRangeEnd?: Date,
    ) => {
      if (direction === "today") {
        const today = normalizeLocalDate(new Date());
        if (viewMode === "weekly") {
          const nextRange = resolveDefaultRange(today, weekStartDay);
          setRangeStart(nextRange.start);
          setRangeEnd(nextRange.end);
          setCurrentDate(nextRange.start);
          setRangeIsCustom(false);
        } else {
          setCurrentDate(today);
        }
        return;
      }

      if (direction === "date" && date) {
        const from = normalizeLocalDate(date);
        if (viewMode === "weekly") {
          const rawTo = newRangeEnd
            ? normalizeLocalDate(newRangeEnd)
            : from;
          const start = rawTo < from ? rawTo : from;
          const rawEnd = rawTo < from ? from : rawTo;
          const end =
            daysBetweenInclusive(start, rawEnd) > MAX_RANGE_DAYS
              ? addLocalDays(start, MAX_RANGE_DAYS - 1)
              : rawEnd;
          setRangeStart(start);
          setRangeEnd(end);
          setCurrentDate(start);
          setRangeIsCustom(true);
        } else {
          setCurrentDate(from);
        }
        return;
      }

      if (viewMode === "weekly") {
        // Move the whole selected range by its own span.
        const span = daysBetweenInclusive(rangeStart, rangeEnd);
        const delta = direction === "next" ? span : -span;
        const nextStart = addLocalDays(rangeStart, delta);
        const nextEnd = addLocalDays(rangeEnd, delta);
        setRangeStart(nextStart);
        setRangeEnd(nextEnd);
        setCurrentDate(nextStart);
      } else {
        setCurrentDate((prev) =>
          addLocalDays(prev, direction === "next" ? 1 : -1),
        );
      }
    },
    [viewMode, weekStartDay, rangeStart, rangeEnd],
  );

  return {
    viewMode,
    setViewMode,
    currentDate,
    rangeEnd: isMultiDay ? rangeEnd : currentDate,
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
    isMutating,
    loadError,
    navigateDate,
    refresh,
    duplicateSlot,
    moveSlot,
    markSlotEaten,
    unplanSlot,
    eatSlot,
    planLikeLastWeek,
    copyDayToDate,
  };
}

export type { MealEntryView };

export function groupDayEntries(
  day: Partial<Record<MealType, MealEntryView[]>>,
) {
  return {
    Breakfast: day.breakfast ?? [],
    Lunch: day.lunch ?? [],
    Snack: day.snack ?? [],
    Dinner: day.dinner ?? [],
  };
}
