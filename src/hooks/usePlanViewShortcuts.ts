"use client";

import { useEffect, useRef } from "react";

import {
  isEditableTarget,
  isShortcutOverlayOpen,
  resolvePlanViewShortcut,
  type PlanViewMode,
} from "@/lib/keyboardShortcuts";

interface UsePlanViewShortcutsOptions {
  enabled?: boolean;
  onViewChange: (mode: PlanViewMode) => void;
}

/**
 * Plan-view shortcuts shared by meal and exercise plans:
 * `D` day view, `W` weekly view.
 * Ignores editable fields, open modals/popovers, and modified key presses.
 */
export function usePlanViewShortcuts({
  enabled = true,
  onViewChange,
}: UsePlanViewShortcutsOptions) {
  const onViewChangeRef = useRef(onViewChange);

  useEffect(() => {
    onViewChangeRef.current = onViewChange;
  }, [onViewChange]);

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (isEditableTarget(event.target)) return;
      if (isShortcutOverlayOpen()) return;

      const mode = resolvePlanViewShortcut(event);
      if (!mode) return;

      event.preventDefault();
      onViewChangeRef.current(mode);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [enabled]);
}
