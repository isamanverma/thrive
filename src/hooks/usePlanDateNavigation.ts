"use client";

import { useCallback, useEffect, useRef } from "react";

import { resolveExerciseNavigationShortcut } from "@/lib/exerciseShortcuts";
import { isEditableTarget } from "@/lib/keyboardShortcuts";

interface UsePlanDateNavigationOptions {
  enabled?: boolean;
  onNavigate: (direction: "prev" | "next") => void;
}

const HISTORY_TRAP_KEY = "__planDateNavTrap";
const RECENT_KEY_NAV_MS = 350;

interface TrapState {
  id: string;
  kind: "left" | "center" | "right";
}

function readTrapState(state: unknown): TrapState | null {
  if (!state || typeof state !== "object") return null;
  const trap = (state as Record<string, unknown>)[HISTORY_TRAP_KEY];
  if (!trap || typeof trap !== "object") return null;
  const record = trap as { id?: unknown; kind?: unknown };
  if (
    typeof record.id !== "string" ||
    (record.kind !== "left" &&
      record.kind !== "center" &&
      record.kind !== "right")
  ) {
    return null;
  }
  return { id: record.id, kind: record.kind };
}

/**
 * Shared prev/next date navigation for plan pages.
 *
 * - Intercepts Ctrl/Cmd + Left/Right on keydown and keyup so browsers and
 *   WKWebView hosts don't treat it as history back/forward.
 * - Seeds a small same-URL history buffer (left/center/right) and converts
 *   native history traversal into date navigation. This keeps the shortcut
 *   working in apps/browsers that handle Cmd+←/→ natively before the page
 *   ever receives the key event.
 */
export function usePlanDateNavigation({
  enabled = true,
  onNavigate,
}: UsePlanDateNavigationOptions) {
  const onNavigateRef = useRef(onNavigate);
  const recentKeyNavigateRef = useRef<{
    direction: "prev" | "next";
    at: number;
  } | null>(null);

  useEffect(() => {
    onNavigateRef.current = onNavigate;
  }, [onNavigate]);

  const attemptNavigate = useCallback(
    (direction: "prev" | "next", source: "key" | "history"): boolean => {
      if (source === "key") {
        recentKeyNavigateRef.current = { direction, at: Date.now() };
      } else {
        const recent = recentKeyNavigateRef.current;
        if (
          recent &&
          recent.direction === direction &&
          Date.now() - recent.at < RECENT_KEY_NAV_MS
        ) {
          // The keydown handler already moved the date in this browser; the
          // native history traversal still fired, so only restore history.
          return false;
        }
      }
      onNavigateRef.current(direction);
      return true;
    },
    [],
  );

  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (isEditableTarget(event.target)) return;
      const navigation = resolveExerciseNavigationShortcut(event);
      if (!navigation) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      attemptNavigate(navigation, "key");
    };

    // Safari/WebKit applies Cmd+←/→ history navigation on keyup.
    const handleKeyUp = (event: KeyboardEvent) => {
      if (isEditableTarget(event.target)) return;
      const navigation = resolveExerciseNavigationShortcut(event);
      if (!navigation) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };

    const options: AddEventListenerOptions = {
      capture: true,
      passive: false,
    };
    window.addEventListener("keydown", handleKeyDown, options);
    document.addEventListener("keydown", handleKeyDown, options);
    window.addEventListener("keyup", handleKeyUp, options);
    document.addEventListener("keyup", handleKeyUp, options);

    // Fallback for navigations that bypass keydown (some WKWebView hosts).
    interface NavigationLike {
      currentEntry?: { index?: number };
      addEventListener?: (
        type: string,
        listener: (event: {
          navigationType?: string;
          cancelable?: boolean;
          preventDefault?: () => void;
          destination?: { index?: number };
        }) => void,
      ) => void;
      removeEventListener?: (
        type: string,
        listener: (event: {
          navigationType?: string;
          cancelable?: boolean;
          preventDefault?: () => void;
          destination?: { index?: number };
        }) => void,
      ) => void;
    }
    const navigation = (
      window as unknown as { navigation?: NavigationLike }
    ).navigation;
    const handleNavigate = (event: {
      navigationType?: string;
      cancelable?: boolean;
      preventDefault?: () => void;
      destination?: { index?: number };
    }) => {
      if (event.navigationType !== "traverse") return;
      const recent = recentKeyNavigateRef.current;
      if (!recent || Date.now() - recent.at > RECENT_KEY_NAV_MS) return;
      const currentIndex = navigation?.currentEntry?.index;
      const destinationIndex = event.destination?.index;
      if (
        typeof currentIndex === "number" &&
        typeof destinationIndex === "number" &&
        destinationIndex !== currentIndex
      ) {
        const traverseDirection: "prev" | "next" =
          destinationIndex < currentIndex ? "prev" : "next";
        if (traverseDirection !== recent.direction) return;
      }
      if (event.cancelable !== false) event.preventDefault?.();
    };
    navigation?.addEventListener?.("navigate", handleNavigate);

    return () => {
      window.removeEventListener("keydown", handleKeyDown, options);
      document.removeEventListener("keydown", handleKeyDown, options);
      window.removeEventListener("keyup", handleKeyUp, options);
      document.removeEventListener("keyup", handleKeyUp, options);
      navigation?.removeEventListener?.("navigate", handleNavigate);
    };
  }, [attemptNavigate, enabled]);

  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;

    let cancelled = false;
    let removePopListener: (() => void) | null = null;

    // Defer so React StrictMode's immediate cleanup cancels the first seed.
    const seedTimer = window.setTimeout(() => {
      if (cancelled) return;
      const history = window.history;
      const markerId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const baseState =
        history.state && typeof history.state === "object"
          ? { ...(history.state as Record<string, unknown>) }
          : {};
      const makeState = (kind: TrapState["kind"]) => ({
        ...baseState,
        [HISTORY_TRAP_KEY]: { id: markerId, kind },
      });
      const url = window.location.href;

      history.pushState(makeState("left"), "", url);
      history.pushState(makeState("center"), "", url);
      history.pushState(makeState("right"), "", url);

      let suppressPop = false;

      const onPopState = (event: PopStateEvent) => {
        const trap = readTrapState(event.state);
        if (!trap || trap.id !== markerId) return;
        if (trap.kind === "center") {
          suppressPop = false;
          return;
        }
        if (suppressPop) return;
        const direction = trap.kind === "left" ? "prev" : "next";
        attemptNavigate(direction, "history");
        suppressPop = true;
        if (trap.kind === "left") {
          history.forward();
        } else {
          history.back();
        }
      };

      window.addEventListener("popstate", onPopState);
      removePopListener = () =>
        window.removeEventListener("popstate", onPopState);
      // Move from the top "right" entry into "center" so both directions exist.
      history.back();
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(seedTimer);
      removePopListener?.();
    };
  }, [attemptNavigate, enabled]);
}
