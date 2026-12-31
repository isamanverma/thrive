"use client";

import { logger } from "@/lib/logger";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { MIU_DATA_CHANGED_EVENT } from "@/lib/miu/constants";

import { useUserPreferences } from "@/hooks/useUserPreferences";
import { toLocalDateKey } from "@/lib/mealDate";
import { MEAL_SLOT_OPTIONS } from "@/lib/profileOptions";
import {
  createMeal,
  duplicateMeal,
  fetchMeals,
  peekMealsCache,
  updateMeal,
  type GetMealsResponse,
  type MealEntryView,
} from "@/lib/mealsClient";
import {
  planSlotDuplicate,
  planSlotEat,
  planSlotMove,
  removeEntryIds,
  upsertEntries,
  type PlannedCopyDraft,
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

function buildWeeklyMeals(
  entries: MealEntryView[],
  dayKeys: string[],
): WeeklyMeals {
  const next: WeeklyMeals = {};
  for (let i = 0; i < dayKeys.length; i++) next[i] = {};

  for (const entry of entries) {
    const dayIndex = dayKeys.indexOf(entry.date);
    if (dayIndex < 0) continue;
    const day = next[dayIndex];
    const list = [...(day[entry.slot] ?? [])];
    list.push(entry);
    day[entry.slot] = list;
  }
  for (let i = 0; i < dayKeys.length; i++) {
    MEAL_TYPES.forEach((slot) => {
      const slotEntries = next[i][slot];
      if (slotEntries) {
        next[i][slot] = [...slotEntries].sort((a, b) =>
          a.timestamp.localeCompare(b.timestamp),
        );
      }
    });
  }
  return next;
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
  const hasLoadedRef = useRef(Boolean(initialSnapshot));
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
  const weeklyMealsRef = useRef(weeklyMeals);
  weeklyMealsRef.current = weeklyMeals;
  const mutationSeqRef = useRef(0);

  const commitWeeklyMeals = useCallback(
    (updater: (previous: WeeklyMeals) => WeeklyMeals) => {
      const next = updater(weeklyMealsRef.current);
      if (next === weeklyMealsRef.current) return next;
      weeklyMealsRef.current = next;
      setWeeklyMeals(next);
      return next;
    },
    [],
  );

  const { preferences, isLoading: preferencesLoading } = useUserPreferences();
  const weekStartDay = preferencesLoading ? 1 : (preferences.weekStartDay ?? 1);
  const mealSlots = preferencesLoading
    ? [...MEAL_SLOT_OPTIONS]
    : preferences.mealSlots;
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
  /**
   * Dates the planning actions operate on: the selected range in Multi-Day
   * view, and only the selected day in Day view (so planning never silently
   * touches hidden days from the week window).
   */
  const planningDates = useMemo(
    () => (isMultiDay ? dayDates : [normalizeLocalDate(currentDate)]),
    [isMultiDay, dayDates, currentDate],
  );
  const planningDayKeys = useMemo(
    () => planningDates.map(toLocalDateKey),
    [planningDates],
  );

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
    async (options?: {
      preserveUI?: boolean;
      silent?: boolean;
      force?: boolean;
    }) => {
      const from = dayKeys[0];
      const to = dayKeys[dayKeys.length - 1];
      if (!from || !to) return;
      const requestId = ++requestIdRef.current;
      const mutationSeq = mutationSeqRef.current;
      const preserveUI = Boolean(options?.preserveUI);
      const silent = Boolean(options?.silent);
      const force = Boolean(options?.force);

      const applyData = (data: GetMealsResponse): boolean => {
        if (requestId !== requestIdRef.current) return false;
        if (mutationSeqRef.current !== mutationSeq) return false;
        const next = buildWeeklyMeals(data.entries, dayKeys);
        weeklyMealsRef.current = next;
        setWeeklyMeals(next);
        setTargets(data.targets ?? FALLBACK_TARGETS);
        setLoadError(null);
        return true;
      };

      // Cache-first range switches: paint the cached range immediately, then
      // revalidate silently so navigations never flash an overlay.
      const cached = preserveUI && !force ? peekMealsCache(from, to) : null;
      if (cached) {
        applyData(cached);
        hasLoadedRef.current = true;
        setIsLoading(false);
        setIsRefreshing(false);
        void (async () => {
          try {
            const fresh = await fetchMeals(from, to, { force: true });
            if (!fresh) return;
            if (requestId !== requestIdRef.current) return;
            if (mutationSeqRef.current !== mutationSeq) return;
            applyData(fresh);
          } catch {
            // Keep the cached range on a failed background revalidation.
          }
        })();
        return;
      }

      if (preserveUI) {
        if (!silent) setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      try {
        const data = await fetchMeals(
          from,
          to,
          force ? { force: true } : undefined,
        );
        if (requestId !== requestIdRef.current) return;

        if (!data) {
          if (!preserveUI) {
            setWeeklyMeals({});
            setLoadError("Failed to load meals for this range.");
          }
          return;
        }

        if (mutationSeqRef.current !== mutationSeq) return;
        applyData(data);
      } catch (error) {
        if (requestId !== requestIdRef.current) return;
        logger.warn("meal-plans", "Failed to load meals", error);
        if (!preserveUI) {
          setWeeklyMeals({});
          setLoadError("Failed to load meals for this range.");
        }
      } finally {
        hasLoadedRef.current = true;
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
      hasLoadedRef.current = true;
      void loadMeals({ preserveUI: true, silent: true, force: true });
      return;
    }
    if (hasLoadedRef.current) {
      // Range / view changes keep the current UI mounted (no full-page
      // skeleton or header remount) and show the inline refreshing state.
      void loadMeals({ preserveUI: true });
      return;
    }
    void loadMeals();
  }, [isViewReady, loadMeals]);

  const refresh = useCallback(async () => {
    await loadMeals({ preserveUI: true, force: true });
  }, [loadMeals]);

  useEffect(() => {
    const onMiuDataChanged = () => {
      void refresh();
    };
    window.addEventListener(MIU_DATA_CHANGED_EVENT, onMiuDataChanged);
    return () =>
      window.removeEventListener(MIU_DATA_CHANGED_EVENT, onMiuDataChanged);
  }, [refresh]);

  const revalidateSilently = useCallback(() => {
    void loadMeals({ preserveUI: true, silent: true, force: true });
  }, [loadMeals]);

  const duplicateSlot = useCallback(
    async (
      dayIndex: number,
      slot: MealType,
      options?: { asPlanned?: boolean },
    ): Promise<MealEntryView[]> => {
      const previous = weeklyMealsRef.current;
      const sourceEntries = previous[dayIndex]?.[slot] ?? [];
      if (sourceEntries.length === 0) return [];

      const asPlanned = options?.asPlanned === true;
      const now = Date.now();
      const tempPrefix = `temp-duplicate-${dayIndex}-${slot}-${now}`;
      const tempIds = sourceEntries.map((_, index) => `${tempPrefix}-${index}`);
      mutationSeqRef.current += 1;
      commitWeeklyMeals(() =>
        planSlotDuplicate(previous, dayIndex, slot, now, tempPrefix, {
          asPlanned,
        }),
      );
      setIsMutating(true);
      try {
        const copies = await Promise.all(
          sourceEntries.map((entry) =>
            duplicateMeal(entry.id, asPlanned ? { asPlanned: true } : undefined),
          ),
        );
        commitWeeklyMeals((current) =>
          upsertEntries(removeEntryIds(current, tempIds), dayKeys, copies),
        );
        return copies;
      } catch (error) {
        commitWeeklyMeals(() => previous);
        void loadMeals({ preserveUI: true, silent: true, force: true });
        throw error;
      } finally {
        setIsMutating(false);
      }
    },
    [commitWeeklyMeals, dayKeys, loadMeals],
  );

  /** Mark every entry in a cell as eaten (same-cell drop or menu action). */
  const markSlotEaten = useCallback(
    async (dayIndex: number, slot: MealType): Promise<number> => {
      const targetDateKey = dayKeys[dayIndex];
      if (!targetDateKey) return 0;
      const todayKey = toLocalDateKey(new Date());
      const previous = weeklyMealsRef.current;
      const plan = planSlotEat(
        previous,
        dayIndex,
        slot,
        dayIndex,
        slot,
        targetDateKey,
        todayKey,
        new Date(),
      );
      if (!plan || plan.updates.length === 0) return 0;

      mutationSeqRef.current += 1;
      commitWeeklyMeals(() => plan.weeklyMeals);
      setIsMutating(true);
      try {
        const updated = await Promise.all(
          plan.updates.map((update) =>
            updateMeal(update.id, {
              date: update.date,
              slot: update.slot,
              timestamp: update.timestamp,
              completed: true,
            }),
          ),
        );
        commitWeeklyMeals((current) => upsertEntries(current, dayKeys, updated));
        return plan.updates.length;
      } catch (error) {
        commitWeeklyMeals(() => previous);
        void loadMeals({ preserveUI: true, silent: true, force: true });
        throw error;
      } finally {
        setIsMutating(false);
      }
    },
    [commitWeeklyMeals, dayKeys, loadMeals],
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
      const previous = weeklyMealsRef.current;
      const plan = planSlotEat(
        previous,
        sourceDayIndex,
        sourceSlot,
        targetDayIndex,
        targetSlot,
        targetDateKey,
        todayKey,
        new Date(),
      );
      if (!plan || plan.updates.length === 0) return 0;

      mutationSeqRef.current += 1;
      commitWeeklyMeals(() => plan.weeklyMeals);
      setIsMutating(true);
      try {
        const updated = await Promise.all(
          plan.updates.map((update) =>
            updateMeal(update.id, {
              date: update.date,
              slot: update.slot,
              timestamp: update.timestamp,
              completed: true,
            }),
          ),
        );
        commitWeeklyMeals((current) => upsertEntries(current, dayKeys, updated));
        return plan.updates.length;
      } catch (error) {
        commitWeeklyMeals(() => previous);
        void loadMeals({ preserveUI: true, silent: true, force: true });
        throw error;
      } finally {
        setIsMutating(false);
      }
    },
    [commitWeeklyMeals, dayKeys, loadMeals],
  );

  /** Move every eaten entry in a cell back to planned (menu action). */
  const unplanSlot = useCallback(
    async (dayIndex: number, slot: MealType): Promise<number> => {
      const previous = weeklyMealsRef.current;
      const entries = (previous[dayIndex]?.[slot] ?? []).filter(
        (entry) => entry.completed,
      );
      if (entries.length === 0) return 0;

      const next = { ...previous };
      const day = { ...(next[dayIndex] ?? {}) };
      const remaining = (day[slot] ?? []).filter((entry) => !entry.completed);
      const unplanned = entries.map((entry) => ({
        ...entry,
        completed: false,
      }));
      day[slot] = [...remaining, ...unplanned].sort((a, b) => {
        const byTime = a.timestamp.localeCompare(b.timestamp);
        return byTime !== 0 ? byTime : a.id.localeCompare(b.id);
      });
      next[dayIndex] = day;
      mutationSeqRef.current += 1;
      commitWeeklyMeals(() => next);
      setIsMutating(true);
      try {
        const updated = await Promise.all(
          unplanned.map((entry) =>
            updateMeal(entry.id, {
              completed: false,
              timestamp: entry.timestamp,
            }),
          ),
        );
        commitWeeklyMeals((current) => upsertEntries(current, dayKeys, updated));
        return unplanned.length;
      } catch (error) {
        commitWeeklyMeals(() => previous);
        void loadMeals({ preserveUI: true, silent: true, force: true });
        throw error;
      } finally {
        setIsMutating(false);
      }
    },
    [commitWeeklyMeals, dayKeys, loadMeals],
  );

  /** Create already-previewed planned copy drafts and merge them locally. */
  const applyPlannedDrafts = useCallback(
    async (drafts: PlannedCopyDraft[]): Promise<MealEntryView[]> => {
      if (drafts.length === 0) return [];
      mutationSeqRef.current += 1;
      setIsMutating(true);
      try {
        const created = await Promise.all(
          drafts.map((draft) => createMeal(draft)),
        );
        commitWeeklyMeals((current) =>
          upsertEntries(current, dayKeys, created),
        );
        return created;
      } catch (error) {
        // A multi-create may partially succeed; refresh so the board reflects
        // whatever was saved before surfacing the error.
        void loadMeals({ preserveUI: true, silent: true, force: true });
        throw error;
      } finally {
        setIsMutating(false);
      }
    },
    [commitWeeklyMeals, dayKeys, loadMeals],
  );

  const moveSlot = useCallback(
    async (
      sourceDayIndex: number,
      sourceSlot: MealType,
      targetDayIndex: number,
      targetSlot: MealType,
      targetDateKey: string,
      entryIds?: string[],
    ) => {
      const previous = weeklyMealsRef.current;
      const plan = planSlotMove(
        previous,
        sourceDayIndex,
        sourceSlot,
        targetDayIndex,
        targetSlot,
        targetDateKey,
        entryIds ? { entryIds } : undefined,
      );
      if (!plan) return;

      mutationSeqRef.current += 1;
      commitWeeklyMeals(() => plan.weeklyMeals);
      setIsMutating(true);
      try {
        const updated = await Promise.all(
          plan.updates.map((update) =>
            updateMeal(update.id, {
              date: targetDateKey,
              slot: targetSlot,
              timestamp: update.timestamp,
            }),
          ),
        );
        commitWeeklyMeals((current) => upsertEntries(current, dayKeys, updated));
      } catch (error) {
        commitWeeklyMeals(() => previous);
        void loadMeals({ preserveUI: true, silent: true, force: true });
        throw error;
      } finally {
        setIsMutating(false);
      }
    },
    [commitWeeklyMeals, dayKeys, loadMeals],
  );

  const applySavedEntry = useCallback(
    (entry: MealEntryView) => {
      mutationSeqRef.current += 1;
      commitWeeklyMeals((current) =>
        upsertEntries(current, dayKeys, [entry]),
      );
    },
    [commitWeeklyMeals, dayKeys],
  );

  const setEntryCompleted = useCallback(
    (id: string, completed: boolean) => {
      mutationSeqRef.current += 1;
      commitWeeklyMeals((previous) => {
        let found = false;
        const next: WeeklyMeals = {};
        for (const key of Object.keys(previous)) {
          const dayIndex = Number(key);
          const day = previous[dayIndex];
          if (!day) {
            next[dayIndex] = day;
            continue;
          }
          const nextDay = { ...day };
          for (const slot of MEAL_TYPES) {
            const entries = day[slot];
            if (entries?.some((entry) => entry.id === id)) {
              found = true;
              nextDay[slot] = entries.map((entry) =>
                entry.id === id ? { ...entry, completed } : entry,
              );
            }
          }
          next[dayIndex] = nextDay;
        }
        return found ? next : previous;
      });
    },
    [commitWeeklyMeals],
  );

  const removeEntriesLocal = useCallback(
    (ids: string[]) => {
      mutationSeqRef.current += 1;
      commitWeeklyMeals((previous) => removeEntryIds(previous, ids));
    },
    [commitWeeklyMeals],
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

  /** Jump to Multi-Day view showing the exact inclusive date range. */
  const focusRange = useCallback((from: Date, to: Date) => {
    const start = normalizeLocalDate(from);
    const rawEnd = normalizeLocalDate(to);
    const end = rawEnd < start ? start : rawEnd;
    const clampedEnd =
      daysBetweenInclusive(start, end) > MAX_RANGE_DAYS
        ? addLocalDays(start, MAX_RANGE_DAYS - 1)
        : end;
    setViewModeState("weekly");
    setRangeStart(start);
    setRangeEnd(clampedEnd);
    setRangeIsCustom(true);
    setCurrentDate(start);
  }, []);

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
    mealSlots,
    dayCount,
    dayKeys,
    dayDates,
    planningDayKeys,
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
    focusRange,
    refresh,
    revalidateSilently,
    duplicateSlot,
    moveSlot,
    markSlotEaten,
    unplanSlot,
    eatSlot,
    applyPlannedDrafts,
    applySavedEntry,
    setEntryCompleted,
    removeEntriesLocal,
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
