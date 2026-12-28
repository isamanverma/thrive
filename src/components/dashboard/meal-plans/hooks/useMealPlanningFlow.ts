"use client";

import { useCallback, useMemo, useState } from "react";

import {
  buildCopyDayDraftsToDates,
  collectBoardEntries,
  type PlannedCopyDraft,
} from "../mealPlanMutations";
import type { MealEntryView, WeeklyMeals } from "../types";

export type PlanningBusy = "copy-day" | null;

interface CopyDaySnapshot {
  dateKey: string;
  entries: MealEntryView[];
}

interface UseMealPlanningFlowOptions {
  planningDayKeys: string[];
  weeklyMeals: WeeklyMeals;
  disabled?: boolean;
  applyPlannedDrafts: (
    drafts: PlannedCopyDraft[],
  ) => Promise<number | null>;
}

export function useMealPlanningFlow({
  planningDayKeys,
  weeklyMeals,
  disabled = false,
  applyPlannedDrafts,
}: UseMealPlanningFlowOptions) {
  const [copiedDay, setCopiedDay] = useState<CopyDaySnapshot | null>(null);
  const [busy, setBusy] = useState<PlanningBusy>(null);

  const boardEntries = useMemo(
    () => collectBoardEntries(weeklyMeals),
    [weeklyMeals],
  );

  /** Snapshot one day's meals so they can be pasted in any visible day later. */
  const copyDay = useCallback(
    (dayIndex: number): { dateKey: string; count: number } | null => {
      if (disabled || busy) return null;
      const dateKey = planningDayKeys[dayIndex];
      if (!dateKey) return null;
      const entries = boardEntries.filter((entry) => entry.date === dateKey);
      if (entries.length === 0) {
        setCopiedDay(null);
        return { dateKey, count: 0 };
      }
      setCopiedDay({ dateKey, entries });
      return { dateKey, count: entries.length };
    },
    [boardEntries, busy, disabled, planningDayKeys],
  );

  /** Paste the copied day's meals onto a visible day as planned. */
  const pasteDay = useCallback(
    async (dayIndex: number): Promise<number | null> => {
      if (disabled || busy || !copiedDay) return null;
      const targetDateKey = planningDayKeys[dayIndex];
      if (!targetDateKey) return null;
      const drafts = buildCopyDayDraftsToDates(
        copiedDay.entries,
        [targetDateKey],
        boardEntries,
      );
      if (drafts.length === 0) return 0;
      setBusy("copy-day");
      try {
        return await applyPlannedDrafts(drafts);
      } finally {
        setBusy(null);
      }
    },
    [
      applyPlannedDrafts,
      boardEntries,
      busy,
      copiedDay,
      disabled,
      planningDayKeys,
    ],
  );

  return {
    busy,
    copiedDayKey: copiedDay?.dateKey ?? null,
    copiedDayMealCount: copiedDay?.entries.length ?? 0,
    copyDay,
    pasteDay,
  };
}
