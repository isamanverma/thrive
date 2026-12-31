"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { logger } from "@/lib/logger";
import { MIU_DATA_CHANGED_EVENT } from "@/lib/miu/constants";
import type {
  ExerciseActivityPatch,
  ExerciseActivityView,
} from "@/lib/exerciseActivities";
import {
  createExerciseActivity,
  deleteExerciseActivity,
  fetchExerciseActivities,
  updateExerciseActivity,
  type CreateExerciseActivityInput,
} from "@/lib/exerciseActivitiesClient";

export interface ActivityRange {
  from: string;
  to: string;
}

function sortActivities(activities: ExerciseActivityView[]) {
  return [...activities].sort(
    (a, b) =>
      a.date.localeCompare(b.date) ||
      a.createdAt.localeCompare(b.createdAt),
  );
}

export function useExerciseActivities(range: ActivityRange | null) {
  const from = range?.from ?? "";
  const to = range?.to ?? "";
  const [activities, setActivities] = useState<ExerciseActivityView[]>([]);
  const [loading, setLoading] = useState(Boolean(range));
  const [error, setError] = useState<string | null>(null);
  const requestSeqRef = useRef(0);

  const load = useCallback(async () => {
    if (!from || !to) {
      setActivities([]);
      setLoading(false);
      return;
    }
    const requestId = ++requestSeqRef.current;
    setLoading(true);
    try {
      const rows = await fetchExerciseActivities({ from, to });
      if (requestId !== requestSeqRef.current) return;
      setActivities(sortActivities(rows));
      setError(null);
    } catch (err) {
      if (requestId !== requestSeqRef.current) return;
      logger.warn("activities", "Failed to load activities", err);
      setError(
        err instanceof Error ? err.message : "Failed to load activities",
      );
    } finally {
      if (requestId === requestSeqRef.current) setLoading(false);
    }
  }, [from, to]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const onMiuDataChanged = () => {
      void load();
    };
    window.addEventListener(MIU_DATA_CHANGED_EVENT, onMiuDataChanged);
    return () =>
      window.removeEventListener(MIU_DATA_CHANGED_EVENT, onMiuDataChanged);
  }, [load]);

  const createActivity = useCallback(
    async (input: CreateExerciseActivityInput): Promise<ExerciseActivityView> => {
      const created = await createExerciseActivity(input);
      if (from && to && created.date >= from && created.date <= to) {
        setActivities((current) => sortActivities([...current, created]));
      }
      setError(null);
      return created;
    },
    [from, to],
  );

  const updateActivity = useCallback(
    async (
      id: string,
      patch: ExerciseActivityPatch,
    ): Promise<ExerciseActivityView> => {
      const updated = await updateExerciseActivity(id, patch);
      if (from && to && updated.date >= from && updated.date <= to) {
        setActivities((current) =>
          sortActivities(
            current.map((activity) =>
              activity.id === id ? updated : activity,
            ),
          ),
        );
      }
      setError(null);
      return updated;
    },
    [from, to],
  );

  const removeActivity = useCallback(
    async (id: string): Promise<void> => {
      const previous = activities;
      setActivities((current) =>
        current.filter((activity) => activity.id !== id),
      );
      try {
        await deleteExerciseActivity(id);
        setError(null);
      } catch (err) {
        setActivities(previous);
        const message =
          err instanceof Error ? err.message : "Failed to delete activity";
        setError(message);
        throw err;
      }
    },
    [activities],
  );

  return {
    activities,
    loading,
    error,
    refetch: load,
    createActivity,
    updateActivity,
    removeActivity,
    clearError: () => setError(null),
  };
}
