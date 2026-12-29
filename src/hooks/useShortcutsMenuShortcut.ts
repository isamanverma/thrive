"use client";

import { useEffect, useRef } from "react";

import {
  isEditableTarget,
  isShortcutOverlayOpen,
  isShortcutsMenuShortcut,
} from "@/lib/keyboardShortcuts";

interface UseShortcutsMenuShortcutOptions {
  enabled?: boolean;
  onOpen: () => void;
}

/**
 * Global `?` shortcut: opens the keyboard shortcuts menu on any page.
 * Ignores editable fields and open modals/popovers.
 */
export function useShortcutsMenuShortcut({
  enabled = true,
  onOpen,
}: UseShortcutsMenuShortcutOptions) {
  const onOpenRef = useRef(onOpen);

  useEffect(() => {
    onOpenRef.current = onOpen;
  }, [onOpen]);

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (isEditableTarget(event.target)) return;
      if (isShortcutOverlayOpen()) return;
      if (!isShortcutsMenuShortcut(event)) return;

      event.preventDefault();
      onOpenRef.current();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [enabled]);
}
