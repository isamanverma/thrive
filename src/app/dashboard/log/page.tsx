"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Loader2, Plus, Trash2 } from "lucide-react";

import { MealComposerModal } from "@/components/meals";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toLocalDateKey } from "@/lib/mealDate";
import type { MealEntryView } from "@/lib/mealEntry";
import {
  deleteMeal,
  fetchMeals,
  updateMeal,
  type GetMealsResponse,
} from "@/lib/mealsClient";

const SLOT_LABELS: Record<string, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  snack: "Snack",
  dinner: "Dinner",
};

function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export default function LogMealTestPage() {
  const [today] = useState(() => toLocalDateKey(new Date()));
  const [data, setData] = useState<GetMealsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [composerOpen, setComposerOpen] = useState(false);
  const [composerSlot, setComposerSlot] = useState<
    "breakfast" | "lunch" | "snack" | "dinner" | undefined
  >(undefined);
  const [editingEntry, setEditingEntry] = useState<MealEntryView | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await fetchMeals(today, today, { force: true });
    if (!result) {
      setError("Failed to load today's meals.");
    }
    setData(result);
    setLoading(false);
  }, [today]);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = (slot?: typeof composerSlot) => {
    setEditingEntry(null);
    setComposerSlot(slot);
    setComposerOpen(true);
  };

  const openEdit = (entry: MealEntryView) => {
    setEditingEntry(entry);
    setComposerSlot(entry.slot);
    setComposerOpen(true);
  };

  const handleToggleCompleted = async (entry: MealEntryView) => {
    setBusyId(entry.id);
    try {
      await updateMeal(entry.id, { completed: !entry.completed });
      await load();
    } catch (toggleError) {
      console.error(toggleError);
      setError("Failed to update meal.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (entry: MealEntryView) => {
    setBusyId(entry.id);
    try {
      await deleteMeal(entry.id);
      await load();
    } catch (deleteError) {
      console.error(deleteError);
      setError("Failed to delete meal.");
    } finally {
      setBusyId(null);
    }
  };

  const entries = data?.entries ?? [];
  const targets = data?.targets;
  const totals = data?.dailyTotals[today];

  return (
    <div className="mx-auto w-full max-w-2xl space-y-5 py-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Log meal</h1>
          <p className="text-sm text-muted-foreground">
            Phase 2 test surface for the conversational composer.
          </p>
        </div>
        <Button type="button" size="lg" onClick={() => openCreate()}>
          <Plus className="h-4 w-4" />
          Log meal
        </Button>
      </div>

      {targets && (
        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
          <Badge variant="secondary">
            Target: {targets.calories} kcal
          </Badge>
          <Badge variant="secondary">
            Today: {totals?.calories ?? 0} kcal
          </Badge>
          <Badge variant="secondary">
            P {totals?.protein ?? 0}g · C {totals?.carbs ?? 0}g · F{" "}
            {totals?.fat ?? 0}g
          </Badge>
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {error}
        </p>
      )}

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
      ) : entries.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border py-12 text-center">
          <p className="text-sm text-muted-foreground">
            No meals logged for today yet.
          </p>
          <Button type="button" variant="outline" onClick={() => openCreate()}>
            <Plus className="h-4 w-4" />
            Log your first meal
          </Button>
        </div>
      ) : (
        <ul className="space-y-3">
          {entries.map((entry) => (
            <li
              key={entry.id}
              className="rounded-2xl border border-border bg-card p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <Badge variant="outline">
                      {SLOT_LABELS[entry.slot] ?? entry.slot}
                    </Badge>
                    <span>{formatTime(entry.timestamp)}</span>
                    {entry.completed && (
                      <span className="text-emerald-600">Completed</span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => openEdit(entry)}
                    className="mt-1 block max-w-full truncate text-left text-base font-semibold text-foreground hover:text-primary"
                  >
                    {entry.title}
                  </button>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {entry.macros.calories} kcal · P {entry.macros.protein}g · C{" "}
                    {entry.macros.carbs}g · F {entry.macros.fat}g
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    disabled={busyId === entry.id}
                    onClick={() => void handleToggleCompleted(entry)}
                    aria-label={
                      entry.completed
                        ? "Mark meal as not completed"
                        : "Mark meal as completed"
                    }
                    title="Toggle completed"
                  >
                    {busyId === entry.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Check className="h-4 w-4" />
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    disabled={busyId === entry.id}
                    onClick={() => void handleDelete(entry)}
                    aria-label="Delete meal"
                    title="Delete meal"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              {entry.ingredients.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {entry.ingredients.map((ingredient, index) => (
                    <li
                      key={`${ingredient.name}-${index}`}
                      className="rounded-full bg-muted px-2.5 py-1 text-[11px] text-muted-foreground"
                    >
                      {ingredient.amount} {ingredient.unit} {ingredient.name}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}

      <MealComposerModal
        open={composerOpen}
        onClose={() => setComposerOpen(false)}
        date={today}
        slot={composerSlot}
        initialDraft={editingEntry}
        editingId={editingEntry?.id ?? null}
        onCommitted={() => {
          void load();
        }}
      />
    </div>
  );
}
