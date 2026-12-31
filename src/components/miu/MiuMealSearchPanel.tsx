"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";

import type { ComposerInitialDraft } from "@/components/meals/types";
import { addDays } from "@/lib/mealDate";
import type { MealEntryView, Slot } from "@/lib/mealEntry";
import { formatMiuDateLabel, formatMiuKcal, MIU_SLOT_LABELS } from "@/lib/miu/format";
import {
  buildMealCreatePayload,
  draftFromEntry,
  toComposerInitialDraft,
  type MiuMealDraft,
} from "@/lib/miu/mealDraft";
import { filterPastMeals } from "@/lib/miu/mealSearch";
import { MIU_MEAL_SEARCH_DAYS } from "@/lib/miu/constants";
import { createMeal, fetchMeals } from "@/lib/mealsClient";
import { cn } from "@/lib/utils";

import { MiuInputHeader } from "./MiuInputHeader";
import { MiuMealConfirmCard } from "./MiuMealConfirmCard";
import { useRowPointerHover } from "./hooks/useRowPointerHover";

export function MiuMealSearchPanel({
  todayKey,
  onBack,
  onSaved,
  onOpenComposer,
}: {
  todayKey: string;
  onBack: () => void;
  onSaved: (entry: MealEntryView, action: "log" | "plan") => void;
  onOpenComposer: (payload: {
    date: string;
    slot: Slot;
    initialDraft: ComposerInitialDraft;
  }) => void;
}) {
  const [query, setQuery] = useState("");
  const [entries, setEntries] = useState<MealEntryView[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [selected, setSelected] = useState<MiuMealDraft | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const requestSeq = useRef(0);
  const mountedRef = useRef(true);
  const activeRef = useRef<HTMLButtonElement | null>(null);
  const handleRowPointerMove = useRowPointerHover(setActiveIndex);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const loadMeals = useCallback(async () => {
    const seq = ++requestSeq.current;
    setLoading(true);
    setLoadError(null);
    const data = await fetchMeals(
      addDays(todayKey, -(MIU_MEAL_SEARCH_DAYS - 1)),
      todayKey,
      { force: true },
    );
    if (!mountedRef.current || seq !== requestSeq.current) return;
    if (!data) {
      setLoadError("Couldn't load past meals. Check your connection and try again.");
      setEntries([]);
    } else {
      setEntries(data.entries);
    }
    setLoading(false);
  }, [todayKey]);

  useEffect(() => {
    void loadMeals();
  }, [loadMeals]);

  const results = useMemo(
    () => filterPastMeals(entries ?? [], query, 8),
    [entries, query],
  );

  const activeRowIndex =
    results.length === 0 ? 0 : Math.min(activeIndex, results.length - 1);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest" });
  }, [activeRowIndex, results]);

  const selectEntry = (entry: MealEntryView) => {
    if (saving) return;
    setSelected(
      draftFromEntry(entry, { dateKey: todayKey, completed: true }),
    );
    setQuery("");
    setSaveError(null);
    inputRef.current?.focus();
  };

  const save = async (completed: boolean) => {
    if (!selected || saving) return;
    setSaving(true);
    setSaveError(null);
    try {
      const payload = buildMealCreatePayload(
        { ...selected, completed },
        { todayKey },
      );
      const saved = await createMeal(payload);
      if (!mountedRef.current) return;
      onSaved(saved, completed ? "log" : "plan");
    } catch (error) {
      if (!mountedRef.current) return;
      setSaveError(
        error instanceof Error ? error.message : "Failed to save meal",
      );
    } finally {
      if (mountedRef.current) setSaving(false);
    }
  };

  const handleChange = (value: string) => {
    setQuery(value);
    setActiveIndex(0);
    if (selected) {
      setSelected(null);
      setSaveError(null);
    }
  };

  const handleSubmit = () => {
    if (saving) return;
    if (selected) {
      void save(selected.completed);
      return;
    }
    const entry = results[activeRowIndex];
    if (entry) selectEntry(entry);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (results.length === 0) return;
      setActiveIndex((activeRowIndex + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (results.length === 0) return;
      setActiveIndex((activeRowIndex - 1 + results.length) % results.length);
    } else if (
      event.key === "Backspace" &&
      query === "" &&
      !selected &&
      !saving
    ) {
      event.preventDefault();
      onBack();
    }
  };

  return (
    <>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {saveError && (
          <div
            role="alert"
            className="mx-3 mt-3 flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive sm:mx-3.5"
          >
            <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            <span>{saveError}</span>
          </div>
        )}

        {selected ? (
          <MiuMealConfirmCard
            draft={selected}
            todayKey={todayKey}
            saving={saving}
            onSave={(completed) => void save(completed)}
            onSlotChange={(slot) =>
              setSelected((previous) =>
                previous ? { ...previous, slot } : previous,
              )
            }
            onEditInComposer={() =>
              onOpenComposer({
                date: selected.date,
                slot: selected.slot,
                initialDraft: toComposerInitialDraft(selected, todayKey),
              })
            }
            onStartOver={() => {
              setSelected(null);
              setQuery("");
              setSaveError(null);
              inputRef.current?.focus();
            }}
          />
        ) : loading ? (
          <div
            className="flex items-center justify-center gap-2 px-4 py-10 text-xs text-muted-foreground"
            aria-live="polite"
          >
            <Loader2 className="size-4 animate-spin text-primary" aria-hidden="true" />
            Loading your meals…
          </div>
        ) : loadError ? (
          <div
            role="alert"
            className="flex flex-col items-center gap-3 px-4 py-8 text-center text-xs text-muted-foreground"
          >
            <span>{loadError}</span>
            <button
              type="button"
              onClick={() => void loadMeals()}
              className="rounded-full border border-border/70 bg-background px-3 py-1.5 font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Try again
            </button>
          </div>
        ) : results.length === 0 ? (
          <div className="px-4 py-10 text-center text-xs text-muted-foreground">
            {entries && entries.length === 0
              ? "No meals logged in the last 90 days yet."
              : `No meals match “${query.trim()}” in the last 90 days.`}
          </div>
        ) : (
          <div className="space-y-1 p-1.5" role="listbox" aria-label="Past meals">
            <div className="px-2.5 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              {query.trim() ? "Matches" : "Recent meals"}
            </div>
            {results.map((entry, index) => {
              const active = index === activeRowIndex;
              return (
                <button
                  key={entry.id}
                  ref={active ? activeRef : undefined}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onPointerMove={(event) => handleRowPointerMove(index, event)}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => selectEntry(entry)}
                  className={cn(
                    "flex w-full items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-left transition-colors focus-visible:outline-none",
                    active
                      ? "bg-accent text-accent-foreground"
                      : "hover:bg-muted/60",
                  )}
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">
                      {entry.title}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {MIU_SLOT_LABELS[entry.slot]} ·{" "}
                      {formatMiuDateLabel(entry.date, todayKey)}
                      {entry.completed ? "" : " · planned"}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs font-medium text-muted-foreground">
                    {formatMiuKcal(entry.macros.calories)}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
      <MiuInputHeader
        inputRef={inputRef}
        value={query}
        onChange={handleChange}
        onSubmit={handleSubmit}
        onKeyDown={handleKeyDown}
        placeholder={
          selected
            ? "Press ↵ to log, or type to search again…"
            : "Search meals from the last 90 days…"
        }
        ariaLabel="Search past meals"
        icon="search"
        onBack={onBack}
        backLabel="Back to commands"
        readOnly={saving}
        showSubmit
        submitLabel="Select meal"
      />

    </>
  );
}
