"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { patchCachedExerciseCompletion } from "@/hooks/useDashboardData";
import { MIU_DATA_CHANGED_EVENT } from "@/lib/miu/constants";
import { logger } from "@/lib/logger";
import { exerciseWeekKeys, normalizeExerciseDay } from "@/lib/exercisePlans";
import { addDays } from "@/lib/mealDate";
import {
  addExercisePlanItem,
  createExercisePlan,
  createExercisePlanFromTemplate,
  deleteExercisePlan,
  deleteExercisePlanItem,
  fetchExercisePlans,
  peekCachedExercisePlans,
  setCachedExercisePlans,
  toggleExercisePlanItem,
  updateExercisePlan,
  updateExercisePlanItem,
  updateExerciseSchedule,
} from "@/lib/exercisePlansClient";

import { computeExerciseScheduleMove } from "../exerciseScheduleMove";
import type {
  ExercisePlanDraft,
  ExercisePlanItemDraft,
  ExercisePlanItemPatch,
  ExercisePlanItemView,
  ExercisePlanPatch,
  ExercisePlanTemplate,
  ExercisePlanView,
} from "../types";

const LOAD_ERROR_MESSAGE = "Failed to load exercise plans.";

function toErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

function sortPlans(plans: ExercisePlanView[]): ExercisePlanView[] {
  return [...plans].sort((a, b) => {
    if (a.isActive !== b.isActive) return a.isActive ? -1 : 1;
    const byCreatedAt = a.createdAt.localeCompare(b.createdAt);
    if (byCreatedAt !== 0) return byCreatedAt;
    return a.id.localeCompare(b.id);
  });
}

function replacePlan(
  plans: ExercisePlanView[],
  updated: ExercisePlanView,
): ExercisePlanView[] {
  let found = false;
  const next = plans.map((plan) => {
    if (plan.id !== updated.id) return plan;
    found = true;
    return updated;
  });
  return found ? next : [...next, updated];
}

function upsertPlan(
  plans: ExercisePlanView[],
  updated: ExercisePlanView,
): ExercisePlanView[] {
  let found = false;
  const next = plans.map((plan) => {
    if (plan.id === updated.id) {
      found = true;
      return updated;
    }
    if (updated.isActive && plan.isActive) {
      return { ...plan, isActive: false };
    }
    return plan;
  });
  if (!found) next.push(updated);
  return sortPlans(next);
}

/** Recompute the optimistic weekly counts for one completion toggle. */
function applyCompletion(
  plan: ExercisePlanView,
  itemId: string,
  dateKey: string,
  completed: boolean,
  referenceDateKey: string,
): ExercisePlanView {
  const items = plan.items.map((item) => {
    if (item.id !== itemId) return item;
    const dates = new Set(item.completedDates);
    if (completed) dates.add(dateKey);
    else dates.delete(dateKey);
    const completedDates = Array.from(dates).sort();
    const completedOnRef = completedDates.includes(referenceDateKey);
    return {
      ...item,
      completedDates,
      completed: completedOnRef,
      completedAt: completedOnRef ? (item.completedAt ?? new Date().toISOString()) : null,
    };
  });

  const weekStart = exerciseWeekKeys(referenceDateKey).weekStartKey;
  let completedItemCount = 0;
  for (const item of items) {
    const scheduled = addDays(weekStart, normalizeExerciseDay(item.dayOfWeek));
    if (item.completedDates.includes(scheduled)) completedItemCount += 1;
  }
  const itemCount = items.length;
  return {
    ...plan,
    items,
    itemCount,
    completedItemCount,
    progress:
      itemCount > 0 ? Math.round((completedItemCount / itemCount) * 100) : 0,
  };
}

function prefetchNeighborWeeks(dateKey: string): void {
  for (const offset of [-7, 7]) {
    void fetchExercisePlans({ date: addDays(dateKey, offset) }).catch(() => null);
  }
}

export function useExercisePlansData(referenceDateKey?: string) {
  const [initialCachedPlans] = useState<ExercisePlanView[] | null>(() => {
    const cached = peekCachedExercisePlans(referenceDateKey, {
      memoryOnly: true,
    });
    return cached ? sortPlans(cached) : null;
  });
  const [plans, setPlans] = useState<ExercisePlanView[]>(
    initialCachedPlans ?? [],
  );
  const [isLoading, setIsLoading] = useState(initialCachedPlans === null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyPlanId, setBusyPlanId] = useState<string | null>(null);
  const mountedRef = useRef(true);
  const requestIdRef = useRef(0);
  const hasLoadedRef = useRef(initialCachedPlans !== null);
  const plansRef = useRef<ExercisePlanView[]>(plans);
  const toggleSeqRef = useRef<Map<string, number>>(new Map());
  plansRef.current = plans;

  const commitPlans = useCallback(
    (next: ExercisePlanView[], cacheDateKey?: string) => {
      // Guard against an older in-flight load overwriting a newer mutation.
      requestIdRef.current += 1;
      plansRef.current = next;
      setPlans(next);
      if (mountedRef.current) {
        setIsLoading(false);
        setIsRefreshing(false);
      }
      if (cacheDateKey) setCachedExercisePlans(next, cacheDateKey);
    },
    [],
  );

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const loadPlans = useCallback(
    async (options?: { preserveUI?: boolean }) => {
      const requestId = ++requestIdRef.current;
      const force = Boolean(options?.preserveUI);

      // Paint an already-cached week immediately without toggling an overlay.
      if (!force) {
        const cached = peekCachedExercisePlans(referenceDateKey);
        if (cached) {
          const nextPlans = sortPlans(cached);
          plansRef.current = nextPlans;
          setPlans(nextPlans);
          setError(null);
          hasLoadedRef.current = true;
          if (mountedRef.current) {
            setIsLoading(false);
            setIsRefreshing(false);
          }
          return;
        }
      }

      const firstLoad = !hasLoadedRef.current;

      if (mountedRef.current) {
        if (firstLoad) setIsLoading(true);
        else setIsRefreshing(true);
      }

      try {
        const data = await fetchExercisePlans({
          ...(force ? { force: true } : {}),
          ...(referenceDateKey ? { date: referenceDateKey } : {}),
        });
        if (requestId !== requestIdRef.current || !mountedRef.current) return;

        if (!data) {
          if (force && plansRef.current.length > 0) {
            setError(LOAD_ERROR_MESSAGE);
            return;
          }
          hasLoadedRef.current = false;
          plansRef.current = [];
          setPlans([]);
          setError(LOAD_ERROR_MESSAGE);
          return;
        }

        hasLoadedRef.current = true;
        const nextPlans = sortPlans(data.plans);
        plansRef.current = nextPlans;
        setPlans(nextPlans);
        setError(null);
        if (referenceDateKey) prefetchNeighborWeeks(referenceDateKey);
      } catch (err) {
        if (requestId !== requestIdRef.current || !mountedRef.current) return;
        logger.warn("exercise-plans", "Failed to load exercise plans", err);
        if (force && plansRef.current.length > 0) {
          setError(toErrorMessage(err, LOAD_ERROR_MESSAGE));
          return;
        }
        hasLoadedRef.current = false;
        plansRef.current = [];
        setPlans([]);
        setError(toErrorMessage(err, LOAD_ERROR_MESSAGE));
      } finally {
        if (requestId === requestIdRef.current && mountedRef.current) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [referenceDateKey],
  );

  useEffect(() => {
    void loadPlans();
  }, [loadPlans]);

  const refresh = useCallback(async (): Promise<void> => {
    await loadPlans({ preserveUI: true });
  }, [loadPlans]);

  useEffect(() => {
    const onMiuDataChanged = () => {
      void refresh();
    };
    window.addEventListener(MIU_DATA_CHANGED_EVENT, onMiuDataChanged);
    return () =>
      window.removeEventListener(MIU_DATA_CHANGED_EVENT, onMiuDataChanged);
  }, [refresh]);

  const createPlan = useCallback(
    async (draft: ExercisePlanDraft): Promise<ExercisePlanView | null> => {
      try {
        const created = await createExercisePlan(draft);
        if (mountedRef.current) {
          commitPlans(
            upsertPlan(plansRef.current, created),
            referenceDateKey,
          );
          setError(null);
        }
        if (referenceDateKey) prefetchNeighborWeeks(referenceDateKey);
        return created;
      } catch (err) {
        logger.warn("exercise-plans", "Failed to create exercise plan", err);
        if (mountedRef.current) {
          setError(toErrorMessage(err, "Failed to create exercise plan."));
        }
        return null;
      }
    },
    [commitPlans, referenceDateKey],
  );

  const createFromTemplate = useCallback(
    async (template: ExercisePlanTemplate): Promise<ExercisePlanView | null> => {
      try {
        const created = await createExercisePlanFromTemplate(template);
        if (mountedRef.current) {
          commitPlans(
            upsertPlan(plansRef.current, created),
            referenceDateKey,
          );
          setError(null);
        }
        if (referenceDateKey) prefetchNeighborWeeks(referenceDateKey);
        return created;
      } catch (err) {
        logger.warn(
          "exercise-plans",
          "Failed to create exercise plan from template",
          err,
        );
        if (mountedRef.current) {
          setError(
            toErrorMessage(
              err,
              "Failed to create exercise plan from template.",
            ),
          );
        }
        return null;
      }
    },
    [commitPlans, referenceDateKey],
  );

  const updatePlan = useCallback(
    async (
      id: string,
      patch: ExercisePlanPatch,
    ): Promise<ExercisePlanView | null> => {
      if (mountedRef.current) setBusyPlanId(id);
      try {
        const updated = await updateExercisePlan(
          id,
          patch,
          referenceDateKey ? { date: referenceDateKey } : undefined,
        );
        if (mountedRef.current) {
          commitPlans(
            upsertPlan(plansRef.current, updated),
            referenceDateKey,
          );
          setError(null);
        }
        if (referenceDateKey) prefetchNeighborWeeks(referenceDateKey);
        return updated;
      } catch (err) {
        logger.warn("exercise-plans", "Failed to update exercise plan", err);
        if (mountedRef.current) {
          setError(toErrorMessage(err, "Failed to update exercise plan."));
        }
        return null;
      } finally {
        if (mountedRef.current) {
          setBusyPlanId((current) => (current === id ? null : current));
        }
      }
    },
    [commitPlans, referenceDateKey],
  );

  const deletePlan = useCallback(
    async (id: string): Promise<boolean> => {
      const previous = plansRef.current;
      commitPlans(
        previous.filter((plan) => plan.id !== id),
        referenceDateKey,
      );
      try {
        await deleteExercisePlan(id);
        setError(null);
        if (referenceDateKey) prefetchNeighborWeeks(referenceDateKey);
        return true;
      } catch (err) {
        logger.warn("exercise-plans", "Failed to delete exercise plan", err);
        commitPlans(previous, referenceDateKey);
        setError(toErrorMessage(err, "Failed to delete exercise plan."));
        return false;
      }
    },
    [commitPlans, referenceDateKey],
  );

  const toggleItem = useCallback(
    async (
      planId: string,
      itemId: string,
      completed: boolean,
      date?: string,
    ): Promise<boolean> => {
      const targetDate = date ?? referenceDateKey;
      if (!targetDate) return false;

      const seqKey = `${itemId}:${targetDate}`;
      const seq = (toggleSeqRef.current.get(seqKey) ?? 0) + 1;
      toggleSeqRef.current.set(seqKey, seq);

      const currentPlan = plansRef.current.find((plan) => plan.id === planId);
      const currentItem = currentPlan?.items.find((item) => item.id === itemId);
      const previousCompleted = currentItem
        ? currentItem.completedDates.includes(targetDate)
        : !completed;

      // Optimistic: flip the checkbox immediately, before any request.
      commitPlans(
        plansRef.current.map((plan) =>
          plan.id === planId
            ? applyCompletion(
                plan,
                itemId,
                targetDate,
                completed,
                referenceDateKey ?? targetDate,
              )
            : plan,
        ),
        referenceDateKey,
      );
      patchCachedExerciseCompletion(targetDate, itemId, completed);

      try {
        const updated = await toggleExercisePlanItem(
          planId,
          itemId,
          completed,
          targetDate,
          { invalidateCache: false },
        );
        if (toggleSeqRef.current.get(seqKey) !== seq) return true;
        commitPlans(
          upsertPlan(plansRef.current, updated),
          referenceDateKey,
        );
        setError(null);
        return true;
      } catch (err) {
        if (toggleSeqRef.current.get(seqKey) !== seq) return false;
        logger.warn("exercise-plans", "Failed to update exercise item", err);
        commitPlans(
          plansRef.current.map((plan) =>
            plan.id === planId
              ? applyCompletion(
                  plan,
                  itemId,
                  targetDate,
                  previousCompleted,
                  referenceDateKey ?? targetDate,
                )
              : plan,
          ),
          referenceDateKey,
        );
        patchCachedExerciseCompletion(targetDate, itemId, previousCompleted);
        setError(toErrorMessage(err, "Failed to update exercise item."));
        return false;
      }
    },
    [commitPlans, referenceDateKey],
  );

  const setActivePlan = useCallback(
    async (id: string): Promise<boolean> => {
      const previous = plansRef.current;
      commitPlans(
        sortPlans(
          previous.map((plan) =>
            plan.id === id
              ? { ...plan, isActive: true }
              : plan.isActive
                ? { ...plan, isActive: false }
                : plan,
          ),
        ),
        referenceDateKey,
      );
      try {
        const updated = await updateExercisePlan(
          id,
          { isActive: true },
          referenceDateKey ? { date: referenceDateKey } : undefined,
        );
        commitPlans(
          upsertPlan(plansRef.current, updated),
          referenceDateKey,
        );
        setError(null);
        if (referenceDateKey) prefetchNeighborWeeks(referenceDateKey);
        return true;
      } catch (err) {
        logger.warn("exercise-plans", "Failed to set active plan", err);
        commitPlans(previous, referenceDateKey);
        setError(toErrorMessage(err, "Failed to set active plan."));
        return false;
      }
    },
    [commitPlans, referenceDateKey],
  );

  const markCompleted = useCallback(
    async (id: string, completed: boolean): Promise<boolean> => {
      const previous = plansRef.current;
      commitPlans(
        previous.map((plan) =>
          plan.id === id
            ? {
                ...plan,
                completed,
                completedAt: completed ? new Date().toISOString() : null,
              }
            : plan,
        ),
        referenceDateKey,
      );
      try {
        const updated = await updateExercisePlan(
          id,
          { completed },
          referenceDateKey ? { date: referenceDateKey } : undefined,
        );
        commitPlans(
          upsertPlan(plansRef.current, updated),
          referenceDateKey,
        );
        setError(null);
        if (referenceDateKey) prefetchNeighborWeeks(referenceDateKey);
        return true;
      } catch (err) {
        logger.warn(
          "exercise-plans",
          "Failed to update plan completion",
          err,
        );
        commitPlans(previous, referenceDateKey);
        setError(
          toErrorMessage(
            err,
            completed
              ? "Failed to mark plan complete."
              : "Failed to reopen plan.",
          ),
        );
        return false;
      }
    },
    [commitPlans, referenceDateKey],
  );

  const moveItem = useCallback(
    async (
      itemId: string,
      targetDayOfWeek: number,
      targetIndex: number,
    ): Promise<boolean> => {
      const previous = plansRef.current;
      const result = computeExerciseScheduleMove(
        previous,
        itemId,
        targetDayOfWeek,
        targetIndex,
      );
      if (!result) return false;
      if (result.updates.length === 0) return true;

      commitPlans(result.plans, referenceDateKey);
      try {
        await updateExerciseSchedule(result.updates);
        setError(null);
        return true;
      } catch (err) {
        logger.warn("exercise-plans", "Failed to move exercise item", err);
        commitPlans(previous, referenceDateKey);
        setError(toErrorMessage(err, "Failed to update exercise schedule."));
        return false;
      }
    },
    [commitPlans, referenceDateKey],
  );

  const addItem = useCallback(
    async (
      planId: string,
      draft: ExercisePlanItemDraft,
    ): Promise<{ planId: string; itemId: string } | null> => {
      try {
        const result = await addExercisePlanItem(
          planId,
          draft,
          referenceDateKey ? { date: referenceDateKey } : undefined,
        );
        if (mountedRef.current) {
          commitPlans(sortPlans(result.plans), referenceDateKey);
          setError(null);
        }
        if (referenceDateKey) prefetchNeighborWeeks(referenceDateKey);
        return result.itemId
          ? { planId, itemId: result.itemId }
          : null;
      } catch (err) {
        logger.warn("exercise-plans", "Failed to add exercise item", err);
        if (mountedRef.current) {
          setError(toErrorMessage(err, "Failed to add exercise."));
        }
        return null;
      }
    },
    [commitPlans, referenceDateKey],
  );

  const deleteItem = useCallback(
    async (planId: string, itemId: string): Promise<boolean> => {
      const previous = plansRef.current;
      const targetPlan = previous.find((plan) => plan.id === planId);
      if (!targetPlan?.items.some((item) => item.id === itemId)) return false;

      commitPlans(
        previous.map((plan) =>
          plan.id === planId
            ? {
                ...plan,
                items: plan.items.filter((item) => item.id !== itemId),
              }
            : plan,
        ),
        referenceDateKey,
      );

      try {
        const result = await deleteExercisePlanItem(
          planId,
          itemId,
          referenceDateKey ? { date: referenceDateKey } : undefined,
        );
        commitPlans(sortPlans(result.plans), referenceDateKey);
        setError(null);
        if (referenceDateKey) prefetchNeighborWeeks(referenceDateKey);
        return true;
      } catch (err) {
        logger.warn("exercise-plans", "Failed to delete exercise item", err);
        commitPlans(previous, referenceDateKey);
        setError(toErrorMessage(err, "Failed to delete exercise."));
        return false;
      }
    },
    [commitPlans, referenceDateKey],
  );

  const updateItem = useCallback(
    async (
      planId: string,
      itemId: string,
      patch: ExercisePlanItemPatch,
    ): Promise<boolean> => {
      const previous = plansRef.current;
      const optimisticPatch: Partial<ExercisePlanItemView> = {};
      if (patch.name !== undefined) optimisticPatch.name = patch.name;
      if (patch.sets !== undefined) optimisticPatch.sets = patch.sets;
      if (patch.reps !== undefined) optimisticPatch.reps = patch.reps;
      if (patch.durationMinutes !== undefined) {
        optimisticPatch.durationMinutes = patch.durationMinutes;
      }
      if (patch.notes !== undefined) optimisticPatch.notes = patch.notes;
      if (patch.dayOfWeek !== undefined) {
        optimisticPatch.dayOfWeek = patch.dayOfWeek;
      }
      if (patch.order !== undefined) optimisticPatch.order = patch.order;

      commitPlans(
        previous.map((plan) =>
          plan.id === planId
            ? {
                ...plan,
                items: plan.items.map((item) =>
                  item.id === itemId
                    ? { ...item, ...optimisticPatch }
                    : item,
                ),
              }
            : plan,
        ),
        referenceDateKey,
      );

      try {
        const updated = await updateExercisePlanItem(
          planId,
          itemId,
          {
            ...patch,
            ...(referenceDateKey ? { date: referenceDateKey } : {}),
          },
          { invalidateCache: false },
        );
        commitPlans(
          replacePlan(plansRef.current, updated),
          referenceDateKey,
        );
        setError(null);
        if (referenceDateKey) prefetchNeighborWeeks(referenceDateKey);
        return true;
      } catch (err) {
        logger.warn("exercise-plans", "Failed to update exercise item", err);
        commitPlans(previous, referenceDateKey);
        setError(toErrorMessage(err, "Failed to update exercise."));
        return false;
      }
    },
    [commitPlans, referenceDateKey],
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    plans,
    isLoading,
    isRefreshing,
    error,
    refresh,
    createPlan,
    createFromTemplate,
    updatePlan,
    deletePlan,
    addItem,
    deleteItem,
    updateItem,
    toggleItem,
    setActivePlan,
    markCompleted,
    moveItem,
    busyPlanId,
    busyItemId: null as string | null,
    clearError,
  };
}
