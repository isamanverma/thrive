"use client";

import { useEffect, useRef } from "react";

interface UseTodayShortcutOptions {
  enabled?: boolean;
  /**
   * Allow the shortcut inside modal surfaces (Radix sets
   * `body.style.pointerEvents = "none"` while a modal is open).
   */
  allowInModal?: boolean;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  );
}

/**
 * Global `T` shortcut: jump any calendar/date navigation surface back to today.
 * Ignores shortcuts while typing in form fields or when a modal is open.
 */
export function useTodayShortcut(
  onToday: () => void,
  options: UseTodayShortcutOptions = {},
) {
  const handlerRef = useRef(onToday);
  const { enabled = true, allowInModal = false } = options;

  useEffect(() => {
    handlerRef.current = onToday;
  }, [onToday]);

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat) return;
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) {
        return;
      }
      if (event.key.toLowerCase() !== "t") return;
      if (isEditableTarget(event.target)) return;
      if (!allowInModal && document.body.style.pointerEvents === "none") {
        return;
      }
      event.preventDefault();
      handlerRef.current();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [allowInModal, enabled]);
}
