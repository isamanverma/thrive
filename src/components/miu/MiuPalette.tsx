"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { motion, useReducedMotion } from "motion/react";
import { Dialog as DialogPrimitive } from "radix-ui";

import { MealComposerModal } from "@/components/meals";
import type { ComposerInitialDraft } from "@/components/meals/types";
import { useMiuSettings } from "@/hooks/useMiuSettings";
import { useUserPreferences } from "@/hooks/useUserPreferences";
import { getModKey, isShortcutOverlayOpen } from "@/lib/keyboardShortcuts";
import { toLocalDateKey } from "@/lib/mealDate";
import type { Slot } from "@/lib/mealEntry";
import {
  computeMiuSurfaceWidths,
  MIU_BAR_EXPAND_MS,
  MIU_PANEL_EXPAND_MS,
  MIU_PANEL_MINIMIZE_MS,
} from "@/lib/miu/animation";
import { MIU_IDLE_MINIMIZE_MS, MIU_NAME } from "@/lib/miu/constants";
import { notifyMiuDataChanged, requestShortcutsDialog } from "@/lib/miu/events";
import { addMiuRecent, readMiuSettings } from "@/lib/miu/settings";
import type { MiuAction, MiuPreferences, MiuRow } from "@/lib/miu/types";

import { MiuActivityPanel } from "./MiuActivityPanel";
import { MiuChatView } from "./MiuChatView";
import { MiuCommandsPanel } from "./MiuCommandsPanel";
import { MiuInputHeader } from "./MiuInputHeader";
import { MiuMealPanel } from "./MiuMealPanel";
import { MiuMealSearchPanel } from "./MiuMealSearchPanel";
import { MiuPill } from "./MiuPill";
import { MiuWeekStartPanel } from "./MiuWeekStartPanel";
import { MiuWeightPanel } from "./MiuWeightPanel";
import { MiuWorkoutPanel } from "./MiuWorkoutPanel";
import { useMiuActions } from "./hooks/useMiuActions";
import { useMiuChat } from "./hooks/useMiuChat";

type MiuView =
  | { kind: "commands" }
  | { kind: "meal"; mode: "log" | "plan" }
  | { kind: "meal-search" }
  | { kind: "activity" }
  | { kind: "workout" }
  | { kind: "weight" }
  | { kind: "chat" }
  | { kind: "week-start" };

interface ComposerLaunch {
  date: string;
  slot: Slot;
  initialDraft: ComposerInitialDraft;
}

type MiuPhase = "closed" | "bar" | "open";

const DESKTOP_QUERY = "(min-width: 768px)";

function subscribeDesktop(listener: () => void): () => void {
  const mql = window.matchMedia(DESKTOP_QUERY);
  mql.addEventListener("change", listener);
  return () => mql.removeEventListener("change", listener);
}

function getDesktopSnapshot(): boolean {
  return window.matchMedia(DESKTOP_QUERY).matches;
}

function getDesktopServerSnapshot(): boolean | null {
  return null;
}

export function MiuPalette({ isAdmin = false }: { isAdmin?: boolean }) {
  const router = useRouter();
  const { setTheme } = useTheme();
  const { preferences, updatePreferences } = useUserPreferences();
  const { settings } = useMiuSettings();
  const { turns, isStreaming, ask, stop, reset, retryLast } = useMiuChat();

  const [phase, setPhase] = useState<MiuPhase>("closed");
  const [minimizing, setMinimizing] = useState(false);
  const [barGeometry, setBarGeometry] = useState<{
    startWidth: number;
    targetWidth: number;
    startHeight: number;
  } | null>(null);
  const [commandQuery, setCommandQuery] = useState("");
  const [menuInitialNav, setMenuInitialNav] = useState<"first" | "last">(
    "first",
  );
  const [view, setView] = useState<MiuView>({ kind: "commands" });
  const [todayKey, setTodayKey] = useState(() =>
    toLocalDateKey(new Date()),
  );
  const [nowHour, setNowHour] = useState(() => new Date().getHours());
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    getDesktopSnapshot,
    getDesktopServerSnapshot,
  );
  const [composerLaunch, setComposerLaunch] = useState<ComposerLaunch | null>(
    null,
  );
  const modKey =
    typeof navigator === "undefined"
      ? "⌘"
      : getModKey(navigator.platform).symbol;

  const reduceMotion = Boolean(useReducedMotion() || preferences.reduceMotion);
  const phaseRef = useRef<MiuPhase>("closed");
  const pillRef = useRef<HTMLButtonElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const minimizeTimerRef = useRef<number | null>(null);
  const minimizingRef = useRef(false);
  const streamingRef = useRef(isStreaming);
  const setPhaseValue = useCallback((next: MiuPhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const prefs = useMemo<MiuPreferences>(
    () => ({
      theme: preferences.theme,
      textSize: preferences.textSize,
      highContrast: preferences.highContrast,
      reduceMotion: preferences.reduceMotion,
      underlineLinks: preferences.underlineLinks,
      strongFocus: preferences.strongFocus,
      emailRecap: preferences.emailRecap,
      emailReminders: preferences.emailReminders,
      weekStartDay: preferences.weekStartDay,
    }),
    [preferences],
  );

  const closePalette = useCallback(() => {
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
    if (minimizeTimerRef.current !== null) {
      window.clearTimeout(minimizeTimerRef.current);
      minimizeTimerRef.current = null;
    }
    minimizingRef.current = false;
    setMinimizing(false);
    setPhaseValue("closed");
    setBarGeometry(null);
    setCommandQuery("");
    reset();
    setView({ kind: "commands" });
  }, [reset, setPhaseValue]);

  const minimizePalette = useCallback(() => {
    if (phaseRef.current === "closed" || minimizingRef.current) return;
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
    if (reduceMotion) {
      closePalette();
      return;
    }
    minimizingRef.current = true;
    setMinimizing(true);
    if (
      typeof document !== "undefined" &&
      document.activeElement instanceof HTMLElement
    ) {
      document.activeElement.blur();
    }
    if (phaseRef.current === "bar") {
      // The Motion island shrinks to the pill and closes on animation end.
      return;
    }
    if (minimizeTimerRef.current !== null) {
      window.clearTimeout(minimizeTimerRef.current);
    }
    minimizeTimerRef.current = window.setTimeout(() => {
      minimizeTimerRef.current = null;
      closePalette();
    }, MIU_PANEL_MINIMIZE_MS);
  }, [closePalette, reduceMotion]);

  const bumpIdle = useCallback(() => {
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
    if (phaseRef.current === "closed" || minimizingRef.current) return;
    idleTimerRef.current = window.setTimeout(() => {
      idleTimerRef.current = null;
      if (
        phaseRef.current === "closed" ||
        minimizingRef.current ||
        streamingRef.current
      ) {
        return;
      }
      minimizePalette();
    }, MIU_IDLE_MINIMIZE_MS);
  }, [minimizePalette]);

  useEffect(() => {
    streamingRef.current = isStreaming;
    if (!isStreaming && phaseRef.current !== "closed" && !minimizingRef.current) {
      bumpIdle();
    }
  }, [isStreaming, bumpIdle]);

  useEffect(() => {
    if (phase === "closed") return;
    bumpIdle();
    const onKeyDown = () => bumpIdle();
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
    };
  }, [phase, bumpIdle]);

  useEffect(() => {
    if (phase !== "bar") return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest("[data-miu-search-island]")
      ) {
        return;
      }
      minimizePalette();
    };
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [phase, minimizePalette]);

  const openPalette = useCallback(() => {
    const now = new Date();
    setTodayKey(toLocalDateKey(now));
    setNowHour(now.getHours());
    setView({ kind: "commands" });
    setCommandQuery("");
    const pillRect = pillRef.current?.getBoundingClientRect();
    const widths = computeMiuSurfaceWidths(
      window.innerWidth,
      pillRect?.width ?? 108,
    );
    setBarGeometry({
      ...widths,
      startHeight: Math.round(pillRect?.height ?? 38),
    });
    setPhaseValue("bar");
  }, [setPhaseValue]);

  useEffect(() => {
    if (phase !== "bar") return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        minimizePalette();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, minimizePalette]);

  const openMenu = useCallback(() => {
    setMenuInitialNav("first");
    setPhaseValue("open");
  }, [setPhaseValue]);

  const handleSearchChange = useCallback(
    (value: string) => {
      setCommandQuery(value);
      if (value.trim().length > 0 && phaseRef.current === "bar") {
        setMenuInitialNav("first");
        setPhaseValue("open");
      }
    },
    [setPhaseValue],
  );

  const handleSearchKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLInputElement>) => {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      if (phaseRef.current !== "bar") return;
      event.preventDefault();
      setMenuInitialNav(event.key === "ArrowDown" ? "first" : "last");
      setPhaseValue("open");
      bumpIdle();
    },
    [bumpIdle, setPhaseValue],
  );

  const {
    applySetting,
    handleMealSaved,
    handleWeightSaved,
    handleActivitySaved,
    handleWorkoutSaved,
  } = useMiuActions({
    closePalette,
    todayKey,
    preferences,
    updatePreferences,
    setTheme,
  });

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || event.altKey || event.shiftKey) {
        return;
      }
      if (!(event.metaKey || event.ctrlKey)) return;
      if (event.key.toLowerCase() !== "k") return;

      const desktop = window.matchMedia("(min-width: 768px)").matches;
      const enabled = desktop || readMiuSettings().enabledOnMobile;
      if (!enabled) return;

      if (phaseRef.current !== "closed") {
        event.preventDefault();
        if (minimizingRef.current) closePalette();
        else minimizePalette();
        return;
      }
      if (isShortcutOverlayOpen()) return;
      event.preventDefault();
      openPalette();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [openPalette, closePalette, minimizePalette]);

  const runAction = useCallback(
    async (action: MiuAction, recentId?: string) => {
      if (recentId) addMiuRecent(recentId);
      switch (action.type) {
        case "navigate":
          closePalette();
          router.push(action.href);
          break;
        case "open-meal":
          setView({ kind: "meal", mode: action.mode });
          break;
        case "open-search-meals":
          setView({ kind: "meal-search" });
          break;
        case "open-activity":
          setView({ kind: "activity" });
          break;
        case "open-workout":
          setView({ kind: "workout" });
          break;
        case "open-weight":
          setView({ kind: "weight" });
          break;
        case "open-week-start":
          setView({ kind: "week-start" });
          break;
        case "ask":
          setView({ kind: "chat" });
          break;
        case "setting":
          void applySetting(action.key, action.value, action.label);
          break;
        case "open-shortcuts":
          closePalette();
          window.setTimeout(() => requestShortcutsDialog(), 80);
          break;
      }
    },
    [applySetting, closePalette, router],
  );

  const runRow = useCallback(
    (row: MiuRow) => {
      void runAction(row.action, row.recentId);
    },
    [runAction],
  );

  const goBack = useCallback(() => {
    setCommandQuery("");
    setView({ kind: "commands" });
  }, []);

  const handleOpenComposer = useCallback(
    (payload: ComposerLaunch) => {
      closePalette();
      setComposerLaunch(payload);
    },
    [closePalette],
  );

  const handleOpenChange = (next: boolean) => {
    if (!next) minimizePalette();
  };

  const showPill =
    phase === "closed" &&
    (isDesktop === true
      ? settings.showPill
      : isDesktop === false
        ? settings.enabledOnMobile
        : false);

  return (
    <>
      {showPill && (
        <MiuPill
          onClick={openPalette}
          modKey={modKey}
          buttonRef={pillRef}
        />
      )}
      {phase === "bar" && barGeometry && (
        <motion.div
          key="miu-search-island"
          data-miu-search-island
          onPointerDown={bumpIdle}
          onAnimationComplete={() => {
            if (minimizingRef.current && phaseRef.current === "bar") {
              closePalette();
            }
          }}
          initial={
            reduceMotion
              ? {
                  width: barGeometry.targetWidth,
                  height: 60,
                  borderRadius: 30,
                  opacity: 1,
                }
              : {
                  width: barGeometry.startWidth,
                  height: barGeometry.startHeight,
                  borderRadius: 999,
                  opacity: 0.9,
                }
          }
          animate={
            minimizing
              ? {
                  width: barGeometry.startWidth,
                  height: barGeometry.startHeight,
                  borderRadius: 999,
                  opacity: 0.7,
                }
              : {
                  width: barGeometry.targetWidth,
                  height: 60,
                  borderRadius: 30,
                  opacity: 1,
                }
          }
          transition={
            reduceMotion
              ? { duration: 0 }
              : minimizing
                ? { type: "spring", duration: 0.32, bounce: 0.08 }
                : {
                    type: "spring",
                    duration: MIU_BAR_EXPAND_MS / 1000,
                    bounce: 0.16,
                  }
          }
          className={`miu-glow-island fixed bottom-[max(0.5rem,env(safe-area-inset-bottom))] left-1/2 z-50 flex -translate-x-1/2 items-center overflow-hidden bg-popover text-popover-foreground md:bottom-[max(1rem,env(safe-area-inset-bottom))] ${
            minimizing ? "pointer-events-none" : ""
          }`}
        >
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{
              opacity: minimizing ? 0 : 1,
              scale: minimizing ? 0.94 : 1,
            }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : minimizing
                  ? { duration: 0.14, ease: [0.23, 1, 0.32, 1] }
                  : {
                      delay: 0.05,
                      duration: 0.18,
                      ease: [0.23, 1, 0.32, 1],
                    }
            }
            className="w-full"
          >
            <MiuInputHeader
              inputRef={searchInputRef}
              value={commandQuery}
              onChange={handleSearchChange}
              onSubmit={openMenu}
              placeholder="Search navigation, actions and settings…"
              ariaLabel="miu command search"
              disabled={minimizing}
              onKeyDown={handleSearchKeyDown}
            />
          </motion.div>
        </motion.div>
      )}
      <DialogPrimitive.Root
        open={phase === "open"}
        onOpenChange={handleOpenChange}
      >
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay
            className={
              minimizing
                ? "miu-overlay-minimizing fixed inset-0 z-50 bg-black/35 backdrop-blur-[2px]"
                : "fixed inset-0 z-50 bg-black/35 backdrop-blur-[2px] duration-150 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0"
            }
          />
          <DialogPrimitive.Content
            data-slot="miu-palette"
            onPointerDown={bumpIdle}
            className={`miu-glow-panel fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-50 w-[min(720px,calc(100vw-2rem))] -translate-x-1/2 outline-none max-md:bottom-[max(0.5rem,env(safe-area-inset-bottom))] max-md:left-2 max-md:right-2 max-md:w-auto max-md:translate-x-0 ${
              minimizing ? "pointer-events-none" : ""
            }`}
          >
            <DialogPrimitive.Title className="sr-only">
              {MIU_NAME} command palette
            </DialogPrimitive.Title>
            <DialogPrimitive.Description className="sr-only">
              Search commands, log meals and workouts, change settings, or
              ask {MIU_NAME} about your last 30 days.
            </DialogPrimitive.Description>

            <div
              className={`${
                minimizing ? "miu-panel-minimizing" : "miu-panel-expand"
              } flex max-h-[min(660px,78dvh)] flex-col overflow-hidden rounded-[28px] bg-popover text-popover-foreground max-md:max-h-[88dvh]`}
              style={
                {
                  "--miu-panel-duration": `${MIU_PANEL_EXPAND_MS}ms`,
                  "--miu-panel-minimize-duration": `${MIU_PANEL_MINIMIZE_MS}ms`,
                  "--miu-min-x": `${
                    barGeometry
                      ? Math.max(
                          0,
                          (barGeometry.targetWidth - barGeometry.startWidth) / 2,
                        )
                      : 0
                  }px`,
                  "--miu-min-h": `${barGeometry?.startHeight ?? 38}px`,
                } as CSSProperties
              }
            >
            <div
              className={`flex min-h-0 flex-1 flex-col ${
                minimizing ? "miu-panel-content-fade" : ""
              }`}
            >
            {view.kind === "commands" && (
              <MiuCommandsPanel
                isAdmin={isAdmin}
                prefs={prefs}
                query={commandQuery}
                onQueryChange={setCommandQuery}
                initialNav={menuInitialNav}
                onRun={runRow}
              />
            )}
            {view.kind === "meal" && (
              <MiuMealPanel
                mode={view.mode}
                todayKey={todayKey}
                nowHour={nowHour}
                onBack={goBack}
                onSaved={handleMealSaved}
                onOpenComposer={handleOpenComposer}
              />
            )}
            {view.kind === "meal-search" && (
              <MiuMealSearchPanel
                todayKey={todayKey}
                onBack={goBack}
                onSaved={handleMealSaved}
                onOpenComposer={handleOpenComposer}
              />
            )}
            {view.kind === "activity" && (
              <MiuActivityPanel
                todayKey={todayKey}
                onBack={goBack}
                onSaved={handleActivitySaved}
              />
            )}
            {view.kind === "workout" && (
              <MiuWorkoutPanel
                todayKey={todayKey}
                onBack={goBack}
                onSaved={handleWorkoutSaved}
                onSwitchToActivity={() => setView({ kind: "activity" })}
              />
            )}
            {view.kind === "weight" && (
              <MiuWeightPanel
                todayKey={todayKey}
                onBack={goBack}
                onSaved={handleWeightSaved}
              />
            )}
            {view.kind === "chat" && (
              <MiuChatView
                turns={turns}
                isStreaming={isStreaming}
                onAsk={(question) => void ask(question)}
                onStop={stop}
                onRetry={() => void retryLast()}
                onBack={goBack}
              />
            )}
            {view.kind === "week-start" && (
              <MiuWeekStartPanel
                prefs={prefs}
                onBack={goBack}
                onPick={(action, recentId) => {
                  void runAction(action, recentId);
                }}
              />
            )}
            </div>
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>

      {composerLaunch && (
        <MealComposerModal
          open
          date={composerLaunch.date}
          slot={composerLaunch.slot}
          initialDraft={composerLaunch.initialDraft}
          onClose={() => setComposerLaunch(null)}
          onCommitted={() => {
            notifyMiuDataChanged();
          }}
        />
      )}
    </>
  );
}
