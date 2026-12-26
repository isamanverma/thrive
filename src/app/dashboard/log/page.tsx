"use client";

import { logger } from "@/lib/logger";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import {
  AlertCircle,
  Check,
  Clock,
  Flame,
  Loader2,
  Plus,
  Target,
  Trash2,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";

import { BlurFade } from "@/components/magicui/blur-fade";
import { NumberTicker } from "@/components/magicui/number-ticker";
import { MealComposerModal } from "@/components/meals";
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
import { cn } from "@/lib/utils";

const SLOT_LABELS: Record<string, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  snack: "Snack",
  dinner: "Dinner",
};

const SLOT_STYLES: Record<string, { text: string; dot: string }> = {
  breakfast: {
    text: "text-orange-700 dark:text-orange-300",
    dot: "bg-orange-400",
  },
  lunch: {
    text: "text-sky-700 dark:text-sky-300",
    dot: "bg-sky-400",
  },
  snack: {
    text: "text-amber-700 dark:text-amber-300",
    dot: "bg-amber-400",
  },
  dinner: {
    text: "text-rose-700 dark:text-rose-300",
    dot: "bg-rose-400",
  },
};

function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function LogStatTile({
  label,
  icon: Icon,
  iconClass,
  children,
}: {
  label: string;
  icon: LucideIcon;
  iconClass: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 sm:border-l sm:border-border/60 sm:px-4 sm:first:border-l-0 sm:first:pl-0">
      <Icon className={cn("h-4 w-4 shrink-0", iconClass)} />
      <div className="min-w-0">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
          {children}
        </div>
      </div>
    </div>
  );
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
      logger.warn("log-page", "Failed to toggle meal", toggleError);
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
      logger.warn("log-page", "Failed to delete meal", deleteError);
      setError("Failed to delete meal.");
    } finally {
      setBusyId(null);
    }
  };

  const entries = data?.entries ?? [];
  const targets = data?.targets;
  const totals = data?.dailyTotals[today];

  const targetCalories = targets?.calories ?? 0;
  const loggedCalories = totals?.calories ?? 0;
  const remainingCalories = targetCalories - loggedCalories;
  const remainingIsPositive = remainingCalories >= 0;

  return (
    <div className="mx-auto flex h-full min-h-0 w-full max-w-3xl flex-col overflow-hidden bg-background">
      {/* Header */}
      <div className="shrink-0 border-b border-border/60 pb-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              Log meal
            </h1>
          </div>
          <Button
            type="button"
            size="lg"
            onClick={() => openCreate()}
            className="shrink-0 gap-1.5 rounded-full px-4"
          >
            <Plus className="h-4 w-4" />
            Log meal
          </Button>
        </div>
      </div>

      {/* Internal scroll region: stats, errors and meal list */}
      <div className="mt-4 min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain pb-8 pr-0.5 [scrollbar-width:thin]">
        {targets && (
          <div className="grid grid-cols-2 gap-y-3 sm:grid-cols-4">
            <LogStatTile
              label="Daily target"
              icon={Target}
              iconClass="text-primary"
            >
              <NumberTicker
                value={targetCalories}
                className="text-lg font-bold leading-none tracking-tight text-primary"
              />
              <span className="text-[10px] font-medium text-muted-foreground">
                kcal
              </span>
            </LogStatTile>
            <LogStatTile
              label="Logged"
              icon={Flame}
              iconClass="text-orange-600 dark:text-orange-400"
            >
              <NumberTicker
                value={loggedCalories}
                className="text-lg font-bold leading-none tracking-tight text-orange-600 dark:text-orange-400"
              />
              <span className="text-[10px] font-medium text-muted-foreground">
                kcal
              </span>
            </LogStatTile>
            <LogStatTile
              label="Remaining"
              icon={Target}
              iconClass={cn(
                remainingIsPositive
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-rose-600 dark:text-rose-400",
              )}
            >
              <NumberTicker
                value={remainingCalories}
                className={cn(
                  "text-lg font-bold leading-none tracking-tight",
                  remainingIsPositive
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-rose-600 dark:text-rose-400",
                )}
              />
              <span className="text-[10px] font-medium text-muted-foreground">
                kcal
              </span>
            </LogStatTile>
            <LogStatTile
              label="Macros"
              icon={Flame}
              iconClass="text-sky-600 dark:text-sky-400"
            >
              <span className="text-[11px] font-semibold tabular-nums text-sky-600 dark:text-sky-400">
                P{" "}
                <NumberTicker
                  value={totals?.protein ?? 0}
                  className="text-[11px] font-semibold tracking-normal text-sky-600 dark:text-sky-400"
                />
                g
              </span>
              <span className="text-[10px] text-muted-foreground">·</span>
              <span className="text-[11px] font-semibold tabular-nums text-orange-600 dark:text-orange-400">
                C{" "}
                <NumberTicker
                  value={totals?.carbs ?? 0}
                  className="text-[11px] font-semibold tracking-normal text-orange-600 dark:text-orange-400"
                />
                g
              </span>
              <span className="text-[10px] text-muted-foreground">·</span>
              <span className="text-[11px] font-semibold tabular-nums text-rose-600 dark:text-rose-400">
                F{" "}
                <NumberTicker
                  value={totals?.fat ?? 0}
                  className="text-[11px] font-semibold tracking-normal text-rose-600 dark:text-rose-400"
                />
                g
              </span>
            </LogStatTile>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 px-1 text-sm text-destructive animate-in fade-in-0"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-y-3 sm:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton
                  key={`loading-stat-${index}`}
                  className="h-10 rounded-lg"
                />
              ))}
            </div>
            <div className="divide-y divide-border/60">
              {Array.from({ length: 2 }).map((_, index) => (
                <div
                  key={`loading-entry-${index}`}
                  className="space-y-2 py-4"
                >
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-3 w-16 rounded-md" />
                    <Skeleton className="h-3 w-12 rounded-md" />
                  </div>
                  <Skeleton className="h-4 w-2/3 rounded-md" />
                  <Skeleton className="h-3 w-1/2 rounded-md" />
                </div>
              ))}
            </div>
          </div>
        ) : entries.length === 0 ? (
          <div className="flex flex-col items-center gap-4 px-6 py-16 text-center">
            <UtensilsCrossed className="h-8 w-8 text-primary" />
            <div>
              <p className="text-base font-semibold tracking-tight">
                No meals logged for today yet
              </p>
            </div>
            <Button
              type="button"
              size="lg"
              onClick={() => openCreate()}
              className="gap-1.5 rounded-full px-4"
            >
              <Plus className="h-4 w-4" />
              Log your first meal
            </Button>
          </div>
        ) : (
          <div role="list" className="divide-y divide-border/60">
            {entries.map((entry, index) => {
              const slotStyle = SLOT_STYLES[entry.slot] ?? SLOT_STYLES.snack;
              return (
                <BlurFade
                  key={entry.id}
                  delay={Math.min(index * 0.05, 0.3)}
                  duration={0.35}
                  offset={6}
                >
                  <div role="listitem" className="py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 text-[11px] font-semibold",
                              slotStyle.text,
                            )}
                          >
                            <span
                              className={cn(
                                "h-1.5 w-1.5 rounded-full",
                                slotStyle.dot,
                              )}
                            />
                            {SLOT_LABELS[entry.slot] ?? entry.slot}
                          </span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Clock className="h-3 w-3" />
                            {formatTime(entry.timestamp)}
                          </span>
                          {entry.completed && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                              <Check className="h-3 w-3" />
                              Completed
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => openEdit(entry)}
                          className="mt-1.5 block max-w-full truncate rounded-md text-left text-base font-semibold tracking-tight text-foreground outline-none transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                          {entry.title}
                        </button>
                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] tabular-nums text-muted-foreground">
                          <span className="inline-flex items-center gap-1 font-semibold text-orange-700 dark:text-orange-300">
                            <Flame className="h-3 w-3" />
                            {entry.macros.calories} kcal
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
                            P {entry.macros.protein}g
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
                            C {entry.macros.carbs}g
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                            F {entry.macros.fat}g
                          </span>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          disabled={busyId === entry.id}
                          onClick={() =>
                            void handleToggleCompleted(entry)
                          }
                          aria-label={
                            entry.completed
                              ? "Mark meal as not completed"
                              : "Mark meal as completed"
                          }
                          aria-pressed={entry.completed}
                          title="Toggle completed"
                          className={cn(
                            "rounded-full",
                            entry.completed
                              ? "bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/20 hover:text-emerald-700 dark:text-emerald-400"
                              : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                          )}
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
                          className="rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    {entry.ingredients.length > 0 && (
                      <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1 border-t border-border/40 pt-3 text-[11px] text-muted-foreground">
                        {entry.ingredients.map((ingredient, index) => (
                          <li key={`${ingredient.name}-${index}`}>
                            <span className="font-medium text-foreground/75">
                              {ingredient.amount} {ingredient.unit}
                            </span>{" "}
                            {ingredient.name}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </BlurFade>
              );
            })}
          </div>
        )}
      </div>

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
