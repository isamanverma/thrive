"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, Check, Circle, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { toggleExercisePlanItem } from "@/lib/exercisePlansClient";
import { notifyMiuDataChanged } from "@/lib/miu/events";

import { MiuInputHeader } from "./MiuInputHeader";

export interface MiuWorkoutToggledItem {
  planId: string;
  itemId: string;
  name: string;
}

interface WorkoutItem {
  id: string;
  planId: string;
  name: string;
  completed: boolean;
  durationMinutes?: number | null;
}

function readError(payload: unknown, fallback: string): string {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "error" in payload &&
    typeof (payload as { error?: unknown }).error === "string"
  ) {
    return (payload as { error: string }).error;
  }
  return fallback;
}

export function MiuWorkoutPanel({
  todayKey,
  onBack,
  onSaved,
  onSwitchToActivity,
}: {
  todayKey: string;
  onBack: () => void;
  onSaved: (items: MiuWorkoutToggledItem[]) => void;
  onSwitchToActivity: () => void;
}) {
  const [items, setItems] = useState<WorkoutItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const mountedRef = useRef(true);
  const requestSeq = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const loadWorkout = useCallback(async () => {
    const seq = ++requestSeq.current;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/dashboard/overview?date=${encodeURIComponent(todayKey)}`,
      );
      const payload: unknown = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(readError(payload, "Couldn't load today's workout"));
      }
      if (!mountedRef.current || seq !== requestSeq.current) return;
      const record =
        typeof payload === "object" && payload !== null
          ? (payload as {
              exercise?: { items?: unknown };
            })
          : {};
      const rawItems = Array.isArray(record.exercise?.items)
        ? (record.exercise?.items as WorkoutItem[])
        : [];
      setItems(
        rawItems.filter(
          (item) =>
            item &&
            typeof item.id === "string" &&
            typeof item.planId === "string" &&
            typeof item.name === "string",
        ),
      );
    } catch (loadError) {
      if (!mountedRef.current || seq !== requestSeq.current) return;
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Couldn't load today's workout",
      );
    } finally {
      if (mountedRef.current && seq === requestSeq.current) setLoading(false);
    }
  }, [todayKey]);

  useEffect(() => {
    void loadWorkout();
  }, [loadWorkout]);

  const pending = items.filter((item) => !item.completed);

  const save = async () => {
    if (saving || loading || pending.length === 0) return;
    setSaving(true);
    setError(null);
    const toggled: MiuWorkoutToggledItem[] = [];
    try {
      for (const item of pending) {
        await toggleExercisePlanItem(item.planId, item.id, true, todayKey);
        toggled.push({ planId: item.planId, itemId: item.id, name: item.name });
      }
      if (!mountedRef.current) return;
      onSaved(toggled);
    } catch (saveError) {
      if (!mountedRef.current) return;
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Couldn't check off every item. Try again.",
      );
      if (toggled.length > 0) {
        notifyMiuDataChanged();
        void loadWorkout();
      }
    } finally {
      if (mountedRef.current) setSaving(false);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace" && !saving) {
      event.preventDefault();
      onBack();
    }
  };

  const placeholder = loading
    ? "Loading today's workout…"
    : error && items.length === 0
      ? "Couldn't load today's workout"
      : pending.length > 0
        ? `Press ↵ to mark ${pending.length} ${pending.length === 1 ? "item" : "items"} done`
        : items.length > 0
          ? "Today's workout is already checked off"
          : "No workout scheduled today";

  return (
    <>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {error && (
          <div
            role="alert"
            className="mx-3 mt-3 flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive sm:mx-3.5"
          >
            <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div
            className="flex items-center justify-center gap-2 px-4 py-10 text-xs text-muted-foreground"
            aria-live="polite"
          >
            <Loader2 className="size-4 animate-spin text-primary" aria-hidden="true" />
            Loading today&apos;s workout…
          </div>
        ) : error && items.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-4 py-8 text-center text-xs text-muted-foreground">
            <button
              type="button"
              onClick={() => void loadWorkout()}
              className="rounded-full border border-border/70 bg-background px-3 py-1.5 font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Try again
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="space-y-3 px-4 py-8 text-center">
            <p className="text-sm font-medium text-foreground">
              No workout scheduled today.
            </p>
            <p className="text-xs text-muted-foreground">
              Add an exercise plan, or log a standalone activity instead.
            </p>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onSwitchToActivity}
              className="h-8 rounded-full px-3.5 text-xs"
            >
              Log an activity instead
            </Button>
          </div>
        ) : (
          <section
            aria-label="Confirm workout"
            className="mx-3 my-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:mx-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Today&apos;s workout
              </p>
              <p className="text-xs text-muted-foreground">
                {items.length - pending.length}/{items.length} done
              </p>
            </div>
            <ul className="mt-3 space-y-1.5">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center gap-2 text-sm text-foreground"
                >
                  {item.completed ? (
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                      <Check className="size-3" aria-hidden="true" />
                    </span>
                  ) : (
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground">
                      <Circle className="size-2 fill-current" aria-hidden="true" />
                    </span>
                  )}
                  <span className="min-w-0 flex-1 truncate">{item.name}</span>
                  {typeof item.durationMinutes === "number" &&
                    item.durationMinutes > 0 && (
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {item.durationMinutes} min
                      </span>
                    )}
                </li>
              ))}
            </ul>
            {pending.length > 0 ? (
              <div className="mt-4 flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  disabled={saving}
                  onClick={() => void save()}
                  className="h-9 flex-1 rounded-full px-4 text-xs font-semibold"
                >
                  {saving && (
                    <Loader2
                      className="size-3.5 animate-spin"
                      aria-hidden="true"
                    />
                  )}
                  {saving
                    ? "Saving…"
                    : `Mark ${pending.length} ${pending.length === 1 ? "item" : "items"} done`}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={saving}
                  onClick={onSwitchToActivity}
                  className="h-9 rounded-full px-3 text-xs text-muted-foreground"
                >
                  Activity instead
                </Button>
              </div>
            ) : (
              <div className="mt-4 space-y-2">
                <p className="text-xs text-muted-foreground">
                  Everything scheduled for today is checked off.
                </p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={onSwitchToActivity}
                  className="h-8 rounded-full px-3.5 text-xs"
                >
                  Log an activity instead
                </Button>
              </div>
            )}
          </section>
        )}
      </div>
      <MiuInputHeader
        inputRef={inputRef}
        value=""
        onChange={() => undefined}
        onSubmit={() => void save()}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        ariaLabel="Today's workout"
        icon="dumbbell"
        onBack={onBack}
        backLabel="Back to commands"
        readOnly
      />

    </>
  );
}
