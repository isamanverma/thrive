"use client";

import { useSyncExternalStore } from "react";
import { MotionConfig } from "motion/react";

import {
  ACCESSIBILITY_CHANGE_EVENT,
  readStoredAccessibilityPreferences,
} from "@/lib/accessibilityPreferences";

function subscribe(listener: () => void) {
  window.addEventListener(ACCESSIBILITY_CHANGE_EVENT, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(ACCESSIBILITY_CHANGE_EVENT, listener);
    window.removeEventListener("storage", listener);
  };
}

function getSnapshot() {
  return readStoredAccessibilityPreferences()?.reduceMotion === true;
}

function getServerSnapshot() {
  return false;
}

/** Respects the device reduced-motion setting and the in-app preference. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  const reduceMotion = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  return (
    <MotionConfig reducedMotion={reduceMotion ? "always" : "user"}>
      {children}
    </MotionConfig>
  );
}
