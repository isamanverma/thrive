"use client";

import { useEffect, useRef } from "react";

import { isEditableTarget, isModalSurfaceOpen } from "@/lib/keyboardShortcuts";

interface UseTodayShortcutOptions {
  enabled?: boolean;
  /**
   * Allow the shortcut inside modal surfaces (Radix sets
   * `body.style.pointerEvents = "none"` while a modal is open).
   */
  allowInModal?: boolean;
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
      if (!allowInModal && isModalSurfaceOpen()) return;
      event.preventDefault();
      handlerRef.current();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [allowInModal, enabled]);
}
