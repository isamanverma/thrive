"use client";

import { useCallback, useEffect, useRef, type PointerEvent as ReactPointerEvent } from "react";

/**
 * Only switch the active row on real pointer movement. Rows shifting under a
 * stationary cursor (e.g. while typing) must never steal keyboard selection.
 */
export function useRowPointerHover(
  onActiveIndex: (index: number) => void,
) {
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      lastPointerRef.current = { x: event.clientX, y: event.clientY };
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return useCallback(
    (index: number, event: ReactPointerEvent) => {
      const last = lastPointerRef.current;
      if (!last) return;
      if (
        Math.abs(event.clientX - last.x) < 2 &&
        Math.abs(event.clientY - last.y) < 2
      ) {
        return;
      }
      onActiveIndex(index);
    },
    [onActiveIndex],
  );
}
