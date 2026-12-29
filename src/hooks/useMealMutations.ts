"use client";

import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";

import { logger } from "@/lib/logger";
import {
  deleteMeal,
  updateMeal,
  type MealEntryView,
  type MealUpdate,
} from "@/lib/mealsClient";

interface ToggleMeta {
  title?: string;
  slotLabel?: string;
  /** Explicit timestamp to persist with the status change. */
  timestamp?: string;
}

interface UseMealMutationsOptions {
  /** Refresh local/server state after a successful mutation. */
  onChanged?: () => void | Promise<void>;
  /** Apply optimistic UI state before the toggle request resolves. */
  onToggleStart?: (id: string, nextCompleted: boolean) => void;
  /** Revert optimistic UI state when a toggle request fails. */
  onToggleError?: (id: string, previousCompleted: boolean) => void;
  /** Reconcile a successful toggle/update from the server response. */
  onUpdated?: (entry: MealEntryView) => void;
  /** Remove rows optimistically before delete requests resolve. */
  onRemoveStart?: (ids: string[]) => void;
  /** Restore rows when a delete request fails. */
  onRemoveError?: (ids: string[]) => void;
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

/**
 * Shared meal mutations (toggle eaten/planned, delete, update) with busy
 * tracking, error logging and toast feedback. Used by the Dashboard and the
 * Meal Plans board so both surfaces behave the same.
 */
export function useMealMutations(options: UseMealMutationsOptions = {}) {
  const {
    onChanged,
    onToggleStart,
    onToggleError,
    onUpdated,
    onRemoveStart,
    onRemoveError,
  } = options;
  const [busyIds, setBusyIds] = useState<Set<string>>(() => new Set());
  const busyRef = useRef<Set<string>>(new Set());

  const markBusy = useCallback((id: string, busy: boolean) => {
    const next = new Set(busyRef.current);
    if (busy) next.add(id);
    else next.delete(id);
    busyRef.current = next;
    setBusyIds(next);
  }, []);

  const toggle = useCallback(
    async (
      id: string,
      nextCompleted: boolean,
      meta?: ToggleMeta,
    ): Promise<boolean> => {
      if (busyRef.current.has(id)) return false;
      markBusy(id, true);
      const previousCompleted = !nextCompleted;
      onToggleStart?.(id, nextCompleted);

      try {
        const updated = await updateMeal(id, {
          completed: nextCompleted,
          ...(meta?.timestamp ? { timestamp: meta.timestamp } : {}),
        });
        if (onUpdated) {
          onUpdated(updated);
        } else {
          await onChanged?.();
        }
        if (nextCompleted) {
          toast.success(
            meta?.slotLabel
              ? `Logged to ${meta.slotLabel.toLowerCase()}`
              : meta?.title
                ? `"${meta.title}" marked eaten`
                : "Meal marked eaten",
          );
        } else {
          toast.success(
            meta?.title
              ? `"${meta.title}" moved to planned`
              : "Meal moved to planned",
          );
        }
        return true;
      } catch (error) {
        logger.warn("meal-mutations", "Failed to toggle meal", error);
        onToggleError?.(id, previousCompleted);
        toast.error(errorMessage(error, "Couldn't update that meal. Try again."));
        return false;
      } finally {
        markBusy(id, false);
      }
    },
    [markBusy, onChanged, onToggleError, onToggleStart, onUpdated],
  );

  const remove = useCallback(
    async (id: string, options?: { successMessage?: string }): Promise<boolean> => {
      if (busyRef.current.has(id)) return false;
      markBusy(id, true);
      onRemoveStart?.([id]);
      try {
        await deleteMeal(id);
        if (!onRemoveStart) await onChanged?.();
        toast.success(options?.successMessage ?? "Meal deleted");
        return true;
      } catch (error) {
        logger.warn("meal-mutations", "Failed to delete meal", error);
        if (onRemoveError) {
          onRemoveError([id]);
        } else {
          await onChanged?.();
        }
        toast.error(errorMessage(error, "Couldn't delete that meal. Try again."));
        return false;
      } finally {
        markBusy(id, false);
      }
    },
    [markBusy, onChanged, onRemoveError, onRemoveStart],
  );

  const removeMany = useCallback(
    async (
      ids: string[],
      options?: { successMessage?: string; showSuccessToast?: boolean },
    ): Promise<boolean> => {
      if (ids.length === 0) return true;
      const freshIds = ids.filter((id) => !busyRef.current.has(id));
      if (freshIds.length === 0) return false;
      const next = new Set(busyRef.current);
      freshIds.forEach((id) => next.add(id));
      busyRef.current = next;
      setBusyIds(next);
      onRemoveStart?.(freshIds);
      try {
        await Promise.all(freshIds.map((id) => deleteMeal(id)));
        if (!onRemoveStart) await onChanged?.();
        if (options?.showSuccessToast !== false) {
          toast.success(
            options?.successMessage ??
              `${freshIds.length} ${freshIds.length === 1 ? "meal" : "meals"} deleted`,
          );
        }
        return true;
      } catch (error) {
        logger.warn("meal-mutations", "Failed to delete meals", error);
        if (onRemoveError) {
          onRemoveError(freshIds);
        } else {
          await onChanged?.();
        }
        toast.error(errorMessage(error, "Couldn't delete those meals. Try again."));
        return false;
      } finally {
        const cleaned = new Set(busyRef.current);
        freshIds.forEach((id) => cleaned.delete(id));
        busyRef.current = cleaned;
        setBusyIds(cleaned);
      }
    },
    [onChanged, onRemoveError, onRemoveStart],
  );

  const update = useCallback(
    async (
      id: string,
      patch: MealUpdate,
      options?: { successMessage?: string },
    ): Promise<MealEntryView | null> => {
      if (busyRef.current.has(id)) return null;
      markBusy(id, true);
      try {
        const updated = await updateMeal(id, patch);
        if (onUpdated) {
          onUpdated(updated);
        } else {
          await onChanged?.();
        }
        if (options?.successMessage) toast.success(options.successMessage);
        return updated;
      } catch (error) {
        logger.warn("meal-mutations", "Failed to update meal", error);
        toast.error(errorMessage(error, "Couldn't update that meal. Try again."));
        return null;
      } finally {
        markBusy(id, false);
      }
    },
    [markBusy, onChanged, onUpdated],
  );

  const isBusy = useCallback((id: string) => busyIds.has(id), [busyIds]);

  return { toggle, remove, removeMany, update, isBusy, busyIds };
}
