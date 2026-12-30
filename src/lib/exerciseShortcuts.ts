import type { ShortcutKeyEvent } from "./keyboardShortcuts";

export type ExerciseWeekShortcut =
  | "duplicate"
  | "copy"
  | "cut"
  | "paste"
  | "delete"
  | "undo";

export interface ExerciseWeekShortcutContext {
  hasSelection: boolean;
  hasClipboard: boolean;
  canUndo: boolean;
}

/**
 * Resolve Ctrl/Cmd + key actions for the exercise week board.
 * Uses Ctrl or Cmd so it works with Control on every platform and Cmd on macOS.
 */
export function resolveExerciseWeekShortcut(
  event: ShortcutKeyEvent,
  context: ExerciseWeekShortcutContext,
): ExerciseWeekShortcut | null {
  if (event.defaultPrevented || event.repeat) return null;
  if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) {
    return null;
  }

  const key = event.key.toLowerCase();
  if (key === "z") {
    return context.canUndo ? "undo" : null;
  }
  if (key === "c") {
    return context.hasSelection ? "copy" : null;
  }
  if (key === "x") {
    return context.hasSelection ? "cut" : null;
  }
  if (key === "v") {
    return context.hasClipboard ? "paste" : null;
  }
  if (key === "d") {
    return context.hasSelection ? "duplicate" : null;
  }
  if ((key === "delete" || key === "backspace") && context.hasSelection) {
    return "delete";
  }
  return null;
}

export type ExerciseNavigationDirection = "prev" | "next";

/** Ctrl/Cmd + Left/Right moves between days (day view) or weeks (week view). */
export function resolveExerciseNavigationShortcut(
  event: ShortcutKeyEvent,
): ExerciseNavigationDirection | null {
  if (event.defaultPrevented) return null;
  if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) {
    return null;
  }
  const isLeft =
    event.key === "ArrowLeft" ||
    event.key === "Left" ||
    event.code === "ArrowLeft" ||
    event.keyCode === 37;
  const isRight =
    event.key === "ArrowRight" ||
    event.key === "Right" ||
    event.code === "ArrowRight" ||
    event.keyCode === 39;
  if (isLeft) return "prev";
  if (isRight) return "next";
  return null;
}
