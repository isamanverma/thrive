export type PlanViewMode = "day" | "week";

export interface ShortcutKeyEvent {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  defaultPrevented: boolean;
  repeat: boolean;
  code?: string;
  keyCode?: number;
}

function isPlainKeyEvent(event: ShortcutKeyEvent): boolean {
  return (
    !event.defaultPrevented &&
    !event.repeat &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey
  );
}

/**
 * Resolve a plain keydown event to a plan-view shortcut.
 * Letters reject Shift so uppercase typing never triggers navigation.
 */
export function resolvePlanViewShortcut(
  event: ShortcutKeyEvent,
): PlanViewMode | null {
  if (!isPlainKeyEvent(event)) return null;
  if (event.shiftKey) return null;

  const key = event.key.toLowerCase();
  if (key === "d") return "day";
  if (key === "w") return "week";
  return null;
}

/**
 * Resolve the `?` shortcut that opens the keyboard shortcuts menu.
 * `?` is produced with Shift on most layouts, so Shift is allowed.
 */
export function isShortcutsMenuShortcut(event: ShortcutKeyEvent): boolean {
  if (!isPlainKeyEvent(event)) return false;
  return event.key === "?";
}

export function getModKey(platform?: string): { symbol: string; name: string } {
  const isApple = /mac|iphone|ipad|ipod/i.test(platform ?? "");
  return isApple
    ? { symbol: "⌘", name: "Command" }
    : { symbol: "Ctrl", name: "Control" };
}

export function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  );
}

/** Radix modal surfaces disable pointer events on the page body. */
export function isModalSurfaceOpen(): boolean {
  return (
    typeof document !== "undefined" &&
    document.body.style.pointerEvents === "none"
  );
}

/** Modal surfaces plus non-modal popovers (date pickers, selects, menus). */
export function isShortcutOverlayOpen(): boolean {
  if (isModalSurfaceOpen()) return true;
  if (typeof document === "undefined") return false;
  return (
    document.querySelector(
      [
        '[data-slot="popover-content"][data-state="open"]',
        '[data-slot="dropdown-menu-content"][data-state="open"]',
        '[data-slot="select-content"][data-state="open"]',
        '[data-slot="dialog-content"][data-state="open"]',
        '[data-slot="alert-dialog-content"][data-state="open"]',
      ].join(", "),
    ) !== null
  );
}
