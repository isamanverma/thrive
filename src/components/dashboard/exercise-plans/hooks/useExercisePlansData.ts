"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { logger } from "@/lib/logger";
import {
  createExercisePlan,
  createExercisePlanFromTemplate,
  deleteExercisePlan,
  fetchExercisePlans,
  seedStarterExercisePlans,
  toggleExercisePlanItem,
  updateExercisePlan,
} from "@/lib/exercisePlansClient";

import type {
  ExercisePlanDraft,
  ExercisePlanFilter,
  ExercisePlanPatch,
  ExercisePlanSummary,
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

function matchesFilter(
  plan: ExercisePlanView,
  filter: ExercisePlanFilter,
): boolean {
  switch (filter) {
    case "active":
      return !plan.completed;
    case "completed":
      return plan.completed;
    case "strength":
    case "cardio":
    case "flexibility":
      return !plan.completed && plan.focus.toLowerCase().includes(filter);
  }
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

export function useExercisePlansData(referenceDateKey?: string) {
  const [plans, setPlans] = useState<ExercisePlanView[]>([]);
  const [activeFilter, setActiveFilterState] =
    useState<ExercisePlanFilter>("active");
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyPlanId, setBusyPlanId] = useState<string | null>(null);
  const [busyItemId, setBusyItemId] = useState<string | null>(null);
  const mountedRef = useRef(true);
  const requestIdRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const loadPlans = useCallback(async (options?: { preserveUI?: boolean }) => {
    const requestId = ++requestIdRef.current;
    const preserveUI = Boolean(options?.preserveUI);

    if (mountedRef.current) {
      if (preserveUI) setIsRefreshing(true);
      else setIsLoading(true);
    }

    try {
      const data = await fetchExercisePlans({
        ...(preserveUI ? { force: true } : {}),
        ...(referenceDateKey ? { date: referenceDateKey } : {}),
      });
      if (requestId !== requestIdRef.current || !mountedRef.current) return;

      if (!data) {
        setPlans([]);
        setError(LOAD_ERROR_MESSAGE);
        return;
      }

      setPlans(sortPlans(data.plans));
      setError(null);
    } catch (err) {
      if (requestId !== requestIdRef.current || !mountedRef.current) return;
      logger.warn("exercise-plans", "Failed to load exercise plans", err);
      setPlans([]);
      setError(toErrorMessage(err, LOAD_ERROR_MESSAGE));
    } finally {
      if (requestId === requestIdRef.current && mountedRef.current) {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    }
  }, [referenceDateKey]);

  useEffect(() => {
    void loadPlans();
  }, [loadPlans]);

  const refresh = useCallback(async (): Promise<void> => {
    await loadPlans({ preserveUI: true });
  }, [loadPlans]);

  const createPlan = useCallback(
    async (draft: ExercisePlanDraft): Promise<ExercisePlanView | null> => {
      try {
        const created = await createExercisePlan(draft);
        if (mountedRef.current) {
          setPlans((prev) => upsertPlan(prev, created));
          setError(null);
        }
        return created;
      } catch (err) {
        logger.warn("exercise-plans", "Failed to create exercise plan", err);
        if (mountedRef.current) {
          setError(toErrorMessage(err, "Failed to create exercise plan."));
        }
        return null;
      }
    },
    [],
  );

  const createFromTemplate = useCallback(
    async (template: ExercisePlanTemplate): Promise<ExercisePlanView | null> => {
      try {
        const created = await createExercisePlanFromTemplate(template);
        if (mountedRef.current) {
          setPlans((prev) => upsertPlan(prev, created));
          setError(null);
        }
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
    [],
  );

  const seedStarterPlans = useCallback(async (): Promise<number> => {
    try {
      const result = await seedStarterExercisePlans();
      if (mountedRef.current) {
        setPlans(sortPlans(result.plans));
        setError(null);
      }
      return result.created;
    } catch (err) {
      logger.warn("exercise-plans", "Failed to add starter plans", err);
      if (mountedRef.current) {
        setError(toErrorMessage(err, "Failed to add starter plans."));
      }
      return 0;
    }
  }, []);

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
          setPlans((prev) => upsertPlan(prev, updated));
          setError(null);
        }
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
    [referenceDateKey],
  );

  const deletePlan = useCallback(
    async (id: string): Promise<boolean> => {
      if (mountedRef.current) setBusyPlanId(id);
      try {
        await deleteExercisePlan(id);
        if (mountedRef.current) {
          setPlans((prev) => prev.filter((plan) => plan.id !== id));
          setError(null);
        }
        await loadPlans({ preserveUI: true });
        return true;
      } catch (err) {
        logger.warn("exercise-plans", "Failed to delete exercise plan", err);
        if (mountedRef.current) {
          setError(toErrorMessage(err, "Failed to delete exercise plan."));
        }
        return false;
      } finally {
        if (mountedRef.current) {
          setBusyPlanId((current) => (current === id ? null : current));
        }
      }
    },
    [loadPlans],
  );

  const toggleItem = useCallback(
    async (
      planId: string,
      itemId: string,
      completed: boolean,
      date?: string,
    ): Promise<boolean> => {
      if (mountedRef.current) setBusyItemId(itemId);
      try {
        const updated = await toggleExercisePlanItem(
          planId,
          itemId,
          completed,
          date ?? referenceDateKey,
        );
        if (mountedRef.current) {
          setPlans((prev) => upsertPlan(prev, updated));
          setError(null);
        }
        return true;
      } catch (err) {
        logger.warn("exercise-plans", "Failed to update exercise item", err);
        if (mountedRef.current) {
          setError(toErrorMessage(err, "Failed to update exercise item."));
        }
        return false;
      } finally {
        if (mountedRef.current) {
          setBusyItemId((current) => (current === itemId ? null : current));
        }
      }
    },
    [referenceDateKey],
  );

  const setActivePlan = useCallback(
    async (id: string): Promise<boolean> => {
      if (mountedRef.current) setBusyPlanId(id);
      try {
        const updated = await updateExercisePlan(
          id,
          { isActive: true },
          referenceDateKey ? { date: referenceDateKey } : undefined,
        );
        if (mountedRef.current) {
          setPlans((prev) => upsertPlan(prev, updated));
          setError(null);
        }
        await loadPlans({ preserveUI: true });
        return true;
      } catch (err) {
        logger.warn("exercise-plans", "Failed to set active plan", err);
        if (mountedRef.current) {
          setError(toErrorMessage(err, "Failed to set active plan."));
        }
        return false;
      } finally {
        if (mountedRef.current) {
          setBusyPlanId((current) => (current === id ? null : current));
        }
      }
    },
    [loadPlans, referenceDateKey],
  );

  const markCompleted = useCallback(
    async (id: string, completed: boolean): Promise<boolean> => {
      if (mountedRef.current) setBusyPlanId(id);
      try {
        const updated = await updateExercisePlan(
          id,
          { completed },
          referenceDateKey ? { date: referenceDateKey } : undefined,
        );
        if (mountedRef.current) {
          setPlans((prev) => upsertPlan(prev, updated));
          setError(null);
        }
        return true;
      } catch (err) {
        logger.warn(
          "exercise-plans",
          "Failed to update plan completion",
          err,
        );
        if (mountedRef.current) {
          setError(
            toErrorMessage(
              err,
              completed
                ? "Failed to mark plan complete."
                : "Failed to reopen plan.",
            ),
          );
        }
        return false;
      } finally {
        if (mountedRef.current) {
          setBusyPlanId((current) => (current === id ? null : current));
        }
      }
    },
    [referenceDateKey],
  );

  const setActiveFilter = useCallback((filter: ExercisePlanFilter) => {
    setActiveFilterState(filter);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const filteredPlans = useMemo(
    () => plans.filter((plan) => matchesFilter(plan, activeFilter)),
    [plans, activeFilter],
  );

  const counts = useMemo<Record<ExercisePlanFilter, number>>(() => {
    const result: Record<ExercisePlanFilter, number> = {
      active: 0,
      strength: 0,
      cardio: 0,
      flexibility: 0,
      completed: 0,
    };

    for (const plan of plans) {
      if (plan.completed) {
        result.completed += 1;
        continue;
      }
      result.active += 1;
      const focus = plan.focus.toLowerCase();
      if (focus.includes("strength")) result.strength += 1;
      if (focus.includes("cardio")) result.cardio += 1;
      if (focus.includes("flexibility")) result.flexibility += 1;
    }

    return result;
  }, [plans]);

  const summary = useMemo<ExercisePlanSummary>(() => {
    let activeCount = 0;
    let completedCount = 0;
    let weeklyMinutes = 0;

    for (const plan of plans) {
      if (plan.isActive) activeCount += 1;
      if (plan.completed) {
        completedCount += 1;
        continue;
      }
      weeklyMinutes += plan.durationMinutes * plan.frequencyPerWeek;
    }

    return {
      total: plans.length,
      activeCount,
      completedCount,
      totalWeeklyMinutes: Math.round(weeklyMinutes),
    };
  }, [plans]);

  return {
    plans,
    filteredPlans,
    activeFilter,
    setActiveFilter,
    counts,
    summary,
    isLoading,
    isRefreshing,
    error,
    refresh,
    createPlan,
    createFromTemplate,
    seedStarterPlans,
    updatePlan,
    deletePlan,
    toggleItem,
    setActivePlan,
    markCompleted,
    busyPlanId,
    busyItemId,
    clearError,
  };
}
