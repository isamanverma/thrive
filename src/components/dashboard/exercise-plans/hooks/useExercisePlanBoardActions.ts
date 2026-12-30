"use client";

import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";

import type { ExerciseWeekShortcut } from "@/lib/exerciseShortcuts";
import type {
  ExerciseCategory,
  ExercisePlanItemDraft,
  ExercisePlanItemPatch,
  ExercisePlanItemView,
  ExercisePlanView,
} from "@/lib/exercisePlans";
import { dayOfWeek as dateKeyDayOfWeek } from "@/lib/mealDate";

interface ItemSnapshot {
  name: string;
  exerciseId: string | null;
  category: ExerciseCategory;
  muscleGroup: string | null;
  sets: number | null;
  reps: number | null;
  durationMinutes: number | null;
  calories: number | null;
  notes: string | null;
}

interface CopiedExercise {
  snapshot: ItemSnapshot;
  sourcePlanId: string;
}

type UndoEntry =
  | { kind: "add"; planId: string; itemId: string }
  | {
      kind: "delete";
      planId: string;
      snapshot: ItemSnapshot;
      dayOfWeek: number;
      index: number;
    }
  | { kind: "move"; itemId: string; fromDay: number; fromIndex: number }
  | {
      kind: "edit";
      planId: string;
      itemId: string;
      previousSets: number | null;
      previousReps: number | null;
    };

const MAX_UNDO = 25;

function snapshotFromItem(item: ExercisePlanItemView): ItemSnapshot {
  return {
    name: item.name,
    exerciseId: item.exerciseId,
    category: item.category,
    muscleGroup: item.muscleGroup,
    sets: item.sets,
    reps: item.reps,
    durationMinutes: item.durationMinutes,
    calories: item.calories,
    notes: item.notes,
  };
}

function dayItemsSorted(
  allItems: ExercisePlanItemView[],
  dayOfWeek: number,
): ExercisePlanItemView[] {
  return allItems
    .filter((item) => item.dayOfWeek === dayOfWeek)
    .sort((a, b) => a.order - b.order);
}

export interface UseExercisePlanBoardActionsOptions {
  plans: ExercisePlanView[];
  allItems: ExercisePlanItemView[];
  selectedItemId: string | null;
  setSelectedItemId: (itemId: string | null) => void;
  currentDateKey: string;
  addItem: (
    planId: string,
    draft: ExercisePlanItemDraft,
  ) => Promise<{ planId: string; itemId: string } | null>;
  deleteItem: (planId: string, itemId: string) => Promise<boolean>;
  updateItem: (
    planId: string,
    itemId: string,
    patch: ExercisePlanItemPatch,
  ) => Promise<boolean>;
  moveItem: (
    itemId: string,
    targetDayOfWeek: number,
    targetIndex: number,
  ) => Promise<boolean>;
}

/**
 * Week-board actions with clipboard + undo support. Used by keyboard shortcuts
 * and the detail sheet's per-exercise sets/reps editor.
 */
export function useExercisePlanBoardActions({
  plans,
  allItems,
  selectedItemId,
  setSelectedItemId,
  currentDateKey,
  addItem,
  deleteItem,
  updateItem,
  moveItem,
}: UseExercisePlanBoardActionsOptions) {
  const [copied, setCopied] = useState<CopiedExercise | null>(null);
  const [undoCount, setUndoCount] = useState(0);
  const undoStackRef = useRef<UndoEntry[]>([]);
  const busyRef = useRef(false);

  const selectedItem = selectedItemId
    ? allItems.find((item) => item.id === selectedItemId) ?? null
    : null;

  const pushUndo = useCallback((entry: UndoEntry) => {
    undoStackRef.current.push(entry);
    if (undoStackRef.current.length > MAX_UNDO) {
      undoStackRef.current.shift();
    }
    setUndoCount(undoStackRef.current.length);
  }, []);

  const syncUndoCount = useCallback(() => {
    setUndoCount(undoStackRef.current.length);
  }, []);

  const runExclusive = useCallback(async (task: () => Promise<void>) => {
    if (busyRef.current) return;
    busyRef.current = true;
    try {
      await task();
    } finally {
      busyRef.current = false;
    }
  }, []);

  const copyItem = useCallback(
    (item: ExercisePlanItemView | null): CopiedExercise | null => {
      if (!item) return null;
      const next: CopiedExercise = {
        snapshot: snapshotFromItem(item),
        sourcePlanId: item.planId,
      };
      setCopied(next);
      toast.info("Exercise copied — press Ctrl+V to paste");
      return next;
    },
    [],
  );

  const copySelected = useCallback(
    () => copyItem(selectedItem),
    [copyItem, selectedItem],
  );

  const duplicateItem = useCallback(
    async (item: ExercisePlanItemView) => {
      const dayItems = dayItemsSorted(allItems, item.dayOfWeek);
      const sourceIndex = dayItems.findIndex((entry) => entry.id === item.id);
      const result = await addItem(item.planId, {
        ...snapshotFromItem(item),
        dayOfWeek: item.dayOfWeek,
        order: Math.max(0, sourceIndex + 1),
      });
      if (!result) {
        toast.error("Couldn't duplicate that exercise. Try again.");
        return;
      }
      pushUndo({ kind: "add", planId: result.planId, itemId: result.itemId });
      setSelectedItemId(result.itemId);
      toast.success("Exercise duplicated");
    },
    [addItem, allItems, pushUndo, setSelectedItemId],
  );

  const duplicateSelected = useCallback(async () => {
    if (!selectedItem) return;
    await duplicateItem(selectedItem);
  }, [duplicateItem, selectedItem]);

  const deleteSelected = useCallback(
    async (options?: { cut?: boolean }) => {
      if (!selectedItem) return;
      const snapshot = snapshotFromItem(selectedItem);
      const dayItems = dayItemsSorted(allItems, selectedItem.dayOfWeek);
      const index = Math.max(
        0,
        dayItems.findIndex((item) => item.id === selectedItem.id),
      );
      if (options?.cut) {
        setCopied({
          snapshot,
          sourcePlanId: selectedItem.planId,
        });
      }
      const ok = await deleteItem(selectedItem.planId, selectedItem.id);
      if (!ok) {
        toast.error("Couldn't delete that exercise. Try again.");
        return;
      }
      pushUndo({
        kind: "delete",
        planId: selectedItem.planId,
        snapshot,
        dayOfWeek: selectedItem.dayOfWeek,
        index,
      });
      setSelectedItemId(null);
      if (options?.cut) {
        toast.info("Exercise cut — press Ctrl+V to paste");
      } else {
        toast.success("Exercise deleted — press Ctrl+Z to undo");
      }
    },
    [
      allItems,
      deleteItem,
      pushUndo,
      selectedItem,
      setSelectedItemId,
    ],
  );

  const pasteClipboard = useCallback(async () => {
    if (!copied) return;
    const targetDay = selectedItem?.dayOfWeek ?? null;
    const normalizedDay =
      targetDay ?? (dateKeyDayOfWeek(currentDateKey) + 6) % 7;
    const targetPlanId =
      selectedItem?.planId ??
      plans.find((plan) => plan.isActive)?.id ??
      plans[0]?.id;
    if (!targetPlanId) {
      toast.error("Add a plan before pasting exercises.");
      return;
    }
    const dayItems = dayItemsSorted(allItems, normalizedDay);
    let insertionIndex = dayItems.length;
    if (selectedItem && selectedItem.dayOfWeek === normalizedDay) {
      const selectedIndex = dayItems.findIndex(
        (item) => item.id === selectedItem.id,
      );
      if (selectedIndex >= 0) insertionIndex = selectedIndex + 1;
    }
    const result = await addItem(targetPlanId, {
      ...copied.snapshot,
      dayOfWeek: normalizedDay,
      order: insertionIndex,
    });
    if (!result) {
      toast.error("Couldn't paste that exercise. Try again.");
      return;
    }
    pushUndo({ kind: "add", planId: result.planId, itemId: result.itemId });
    setSelectedItemId(result.itemId);
    toast.success("Exercise pasted");
  }, [
    addItem,
    allItems,
    copied,
    currentDateKey,
    plans,
    pushUndo,
    selectedItem,
    setSelectedItemId,
  ]);

  const runUndo = useCallback(async () => {
    const entry = undoStackRef.current.pop();
    syncUndoCount();
    if (!entry) return;
    let ok = false;
    if (entry.kind === "add") {
      ok = await deleteItem(entry.planId, entry.itemId);
    } else if (entry.kind === "delete") {
      const created = await addItem(entry.planId, {
        ...entry.snapshot,
        dayOfWeek: entry.dayOfWeek,
        order: entry.index,
      });
      ok = Boolean(created);
      if (created) setSelectedItemId(created.itemId);
    } else if (entry.kind === "move") {
      ok = await moveItem(entry.itemId, entry.fromDay, entry.fromIndex);
    } else if (entry.kind === "edit") {
      ok = await updateItem(entry.planId, entry.itemId, {
        sets: entry.previousSets,
        reps: entry.previousReps,
      });
    }
    if (ok) {
      toast.success("Undone");
      return;
    }
    undoStackRef.current.push(entry);
    syncUndoCount();
    toast.error("Couldn't undo that. Try again.");
  }, [
    addItem,
    deleteItem,
    moveItem,
    setSelectedItemId,
    syncUndoCount,
    updateItem,
  ]);

  const runWeekAction = useCallback(
    (action: ExerciseWeekShortcut) => {
      if (action === "copy") {
        copySelected();
        return;
      }
      if (action === "undo") {
        void runExclusive(runUndo);
        return;
      }
      if (action === "duplicate") {
        void runExclusive(duplicateSelected);
        return;
      }
      if (action === "delete") {
        void runExclusive(() => deleteSelected());
        return;
      }
      if (action === "cut") {
        void runExclusive(() => deleteSelected({ cut: true }));
        return;
      }
      if (action === "paste") {
        void runExclusive(pasteClipboard);
      }
    },
    [
      copySelected,
      deleteSelected,
      duplicateSelected,
      pasteClipboard,
      runExclusive,
      runUndo,
    ],
  );

  const moveItemWithUndo = useCallback(
    async (
      item: ExercisePlanItemView,
      targetDayOfWeek: number,
      targetIndex: number,
    ): Promise<boolean> => {
      const dayItems = dayItemsSorted(allItems, item.dayOfWeek);
      const fromIndex = Math.max(
        0,
        dayItems.findIndex((entry) => entry.id === item.id),
      );
      const ok = await moveItem(item.id, targetDayOfWeek, targetIndex);
      if (ok) {
        pushUndo({
          kind: "move",
          itemId: item.id,
          fromDay: item.dayOfWeek,
          fromIndex,
        });
      }
      return ok;
    },
    [allItems, moveItem, pushUndo],
  );

  const saveSetsReps = useCallback(
    async (
      planId: string,
      itemId: string,
      sets: number | null,
      reps: number | null,
    ): Promise<boolean> => {
      const item = allItems.find((entry) => entry.id === itemId);
      if (!item) return false;
      const ok = await updateItem(planId, itemId, { sets, reps });
      if (!ok) {
        toast.error("Couldn't save sets and reps. Try again.");
        return false;
      }
      pushUndo({
        kind: "edit",
        planId,
        itemId,
        previousSets: item.sets,
        previousReps: item.reps,
      });
      toast.success("Sets and reps updated");
      return true;
    },
    [allItems, pushUndo, updateItem],
  );

  const deleteItemWithUndo = useCallback(
    async (item: ExercisePlanItemView): Promise<boolean> => {
      const snapshot = snapshotFromItem(item);
      const dayItems = dayItemsSorted(allItems, item.dayOfWeek);
      const index = Math.max(
        0,
        dayItems.findIndex((entry) => entry.id === item.id),
      );
      const ok = await deleteItem(item.planId, item.id);
      if (!ok) {
        toast.error("Couldn't delete that exercise. Try again.");
        return false;
      }
      pushUndo({
        kind: "delete",
        planId: item.planId,
        snapshot,
        dayOfWeek: item.dayOfWeek,
        index,
      });
      toast.success("Exercise deleted — press Ctrl+Z to undo");
      return true;
    },
    [allItems, deleteItem, pushUndo],
  );

  const duplicateItemWithUndo = useCallback(
    (item: ExercisePlanItemView) => {
      void runExclusive(() => duplicateItem(item));
    },
    [duplicateItem, runExclusive],
  );

  return {
    selectedItem,
    canUndo: undoCount > 0,
    hasClipboard: copied !== null,
    runWeekAction,
    moveItemWithUndo,
    saveSetsReps,
    deleteItemWithUndo,
    duplicateItemWithUndo,
    copyItem,
  };
}
