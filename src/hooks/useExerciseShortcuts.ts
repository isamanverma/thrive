"use client";

import { useEffect, useRef } from "react";

import {
  resolveExerciseWeekShortcut,
  type ExerciseWeekShortcut,
} from "@/lib/exerciseShortcuts";
import {
  isEditableTarget,
  isShortcutOverlayOpen,
} from "@/lib/keyboardShortcuts";
import type { ExerciseViewMode } from "@/components/dashboard/exercise-plans/ExercisePlansHeader";

import { usePlanDateNavigation } from "./usePlanDateNavigation";

interface UseExerciseShortcutsOptions {
  enabled?: boolean;
  viewMode: ExerciseViewMode;
  hasSelection: boolean;
  hasClipboard: boolean;
  canUndo: boolean;
  onWeekAction: (action: ExerciseWeekShortcut) => void;
  onNavigate: (direction: "prev" | "next") => void;
}

/**
 * Exercise-plan keyboard shortcuts:
 * - Ctrl/Cmd + Left/Right navigates prev/next day (or week in week view)
 * - Week view: Ctrl/Cmd + D duplicate, C copy, X cut, V paste,
 *   Delete/Backspace delete, Z undo.
 */
export function useExerciseShortcuts({
  enabled = true,
  viewMode,
  hasSelection,
  hasClipboard,
  canUndo,
  onWeekAction,
  onNavigate,
}: UseExerciseShortcutsOptions) {
  const contextRef = useRef({
    viewMode,
    hasSelection,
    hasClipboard,
    canUndo,
    onWeekAction,
  });

  useEffect(() => {
    contextRef.current = {
      viewMode,
      hasSelection,
      hasClipboard,
      canUndo,
      onWeekAction,
    };
  }, [viewMode, hasSelection, hasClipboard, canUndo, onWeekAction]);

  usePlanDateNavigation({ enabled, onNavigate });

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (isEditableTarget(event.target)) return;
      if (isShortcutOverlayOpen()) return;

      const action = resolveExerciseWeekShortcut(event, {
        hasSelection: contextRef.current.hasSelection,
        hasClipboard: contextRef.current.hasClipboard,
        canUndo: contextRef.current.canUndo,
      });
      if (!action) return;
      if (contextRef.current.viewMode !== "week" && action !== "undo") return;
      event.preventDefault();
      event.stopImmediatePropagation();
      contextRef.current.onWeekAction(action);
    };

    const options: AddEventListenerOptions = {
      capture: true,
      passive: false,
    };
    window.addEventListener("keydown", handleKeyDown, options);
    document.addEventListener("keydown", handleKeyDown, options);
    return () => {
      window.removeEventListener("keydown", handleKeyDown, options);
      document.removeEventListener("keydown", handleKeyDown, options);
    };
  }, [enabled]);
}
