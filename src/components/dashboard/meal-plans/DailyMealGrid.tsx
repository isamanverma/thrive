import type { MealEntryView, MealType, MealTypeCapitalized } from "./types";

import {
  Coffee,
  Cookie,
  Plus,
  Utensils,
  UtensilsCrossed,
} from "lucide-react";
import React from "react";

import { MealItem } from "./MealItem";
import { cn } from "@/lib/utils";

interface DailyMealGridProps {
  entries: MealEntryView[];
  onAddEntry: (mealType: MealTypeCapitalized) => void;
  onEditEntry: (entry: MealEntryView) => void;
  onToggleEntry: (entry: MealEntryView) => void;
  onDeleteEntry: (entry: MealEntryView) => void;
  busyEntryId?: string | null;
  mealSlots?: MealType[];
}

const mealTypes: MealTypeCapitalized[] = [
  "Breakfast",
  "Lunch",
  "Snack",
  "Dinner",
];

const DAY_START_HOUR = 6;
const DAY_END_HOUR = 22;
const DAY_SPAN_HOURS = DAY_END_HOUR - DAY_START_HOUR;

const HOUR_MARKS = [
  { hour: 8, label: "8 AM" },
  { hour: 10, label: "10 AM" },
  { hour: 12, label: "12 PM" },
  { hour: 14, label: "2 PM" },
  { hour: 16, label: "4 PM" },
  { hour: 18, label: "6 PM" },
  { hour: 20, label: "8 PM" },
] as const;

const mealTypeConfig: Record<
  MealTypeCapitalized,
  {
    timeOfDay: string;
    anchorHour: number;
    text: string;
    softBg: string;
    nodeBorder: string;
    icon: React.ElementType;
  }
> = {
  Breakfast: {
    timeOfDay: "Morning",
    anchorHour: 8.5,
    text: "text-orange-600 dark:text-orange-400",
    softBg: "bg-orange-500/10",
    nodeBorder: "border-orange-500/25",
    icon: Coffee,
  },
  Lunch: {
    timeOfDay: "Midday",
    anchorHour: 13,
    text: "text-sky-600 dark:text-sky-400",
    softBg: "bg-sky-500/10",
    nodeBorder: "border-sky-500/25",
    icon: UtensilsCrossed,
  },
  Snack: {
    timeOfDay: "Afternoon",
    anchorHour: 16.5,
    text: "text-amber-600 dark:text-amber-400",
    softBg: "bg-amber-500/10",
    nodeBorder: "border-amber-500/25",
    icon: Cookie,
  },
  Dinner: {
    timeOfDay: "Evening",
    anchorHour: 20,
    text: "text-rose-600 dark:text-rose-400",
    softBg: "bg-rose-500/10",
    nodeBorder: "border-rose-500/25",
    icon: Utensils,
  },
};

function sumMacros(entries: MealEntryView[]) {
  return entries.reduce(
    (acc, entry) => {
      if (!entry.completed) return acc;
      return {
        calories: acc.calories + entry.macros.calories,
        protein: acc.protein + entry.macros.protein,
        carbs: acc.carbs + entry.macros.carbs,
        fat: acc.fat + entry.macros.fat,
      };
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );
}

function hourToPercent(hour: number): number {
  const clamped = Math.min(DAY_END_HOUR, Math.max(DAY_START_HOUR, hour));
  return ((clamped - DAY_START_HOUR) / DAY_SPAN_HOURS) * 100;
}

function entryHour(entry: MealEntryView): number | null {
  const date = new Date(entry.timestamp);
  if (Number.isNaN(date.getTime())) return null;
  return date.getHours() + date.getMinutes() / 60;
}

export function DailyMealGrid({
  entries,
  onAddEntry,
  onEditEntry,
  onToggleEntry,
  onDeleteEntry,
  busyEntryId,
  mealSlots,
}: DailyMealGridProps) {
  const activeSlots = new Set<MealType>(
    mealSlots && mealSlots.length > 0
      ? mealSlots
      : ["breakfast", "lunch", "snack", "dinner"],
  );
  const visibleMealTypes = mealTypes.filter((type) =>
    activeSlots.has(type.toLowerCase() as MealType),
  );
  const entriesByType = (type: MealTypeCapitalized) =>
    entries
      .filter((entry) => entry.slot === type.toLowerCase())
      .sort((a, b) => a.timestamp.localeCompare(b.timestamp));

  return (
    <div className="flex flex-1 flex-col">
      {/* Wide horizontal day timeline */}
      <div className="hidden min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-border/70 bg-card xl:flex">
        <div className="grid shrink-0 grid-cols-[168px_minmax(0,1fr)] border-b border-border/60 bg-muted/20">
          <div className="flex items-center border-r border-border/60 px-4 py-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Meal
            </span>
          </div>
          <div className="relative h-8">
            {HOUR_MARKS.map((mark) => (
              <span
                key={mark.hour}
                className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 text-[10px] font-medium tabular-nums text-muted-foreground"
                style={{ left: `${hourToPercent(mark.hour)}%` }}
              >
                {mark.label}
              </span>
            ))}
          </div>
        </div>

        <div
          className="grid min-h-0 flex-1"
          style={{
            gridTemplateRows: `repeat(${visibleMealTypes.length}, minmax(188px, 1fr))`,
          }}
        >
          {visibleMealTypes.map((type) => {
            const typeEntries = entriesByType(type);
            const config = mealTypeConfig[type];
            const Icon = config.icon;
            const macros = sumMacros(typeEntries);
            const plannedCalories = typeEntries
              .filter((entry) => !entry.completed)
              .reduce((sum, entry) => sum + entry.macros.calories, 0);
            const hasEntries = typeEntries.length > 0;

            const firstEntryHour = hasEntries
              ? (entryHour(typeEntries[0]) ?? config.anchorHour)
              : config.anchorHour;
            const anchorPct = hourToPercent(firstEntryHour);
            const leftPosition = `clamp(8px, calc(${anchorPct}% - 100px), calc(100% - 208px))`;

            return (
              <div
                key={type}
                className="grid min-h-0 grid-cols-[168px_minmax(0,1fr)] border-b border-border/50 last:border-b-0"
              >
                <div className="flex min-w-0 flex-col justify-center gap-2 border-r border-border/60 bg-muted/[0.08] px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-full border",
                        config.softBg,
                        config.nodeBorder,
                      )}
                    >
                      <Icon className={cn("size-4", config.text)} />
                    </span>
                    <span className="text-sm font-semibold leading-tight tracking-tight">
                      {type}
                    </span>
                  </div>
                  <div className="min-w-0 space-y-1 pl-0.5">
                    <p className="text-[10px] font-semibold uppercase leading-none tracking-[0.14em] text-muted-foreground">
                      {config.timeOfDay}
                    </p>
                    <p className="text-[11px] leading-snug tabular-nums text-muted-foreground">
                      {hasEntries
                        ? `${typeEntries.length} ${
                            typeEntries.length === 1 ? "meal" : "meals"
                          } · ${macros.calories.toLocaleString()} kcal eaten`
                        : "No meals"}
                    </p>
                    {plannedCalories > 0 && (
                      <p className="text-[10px] font-medium leading-snug tabular-nums text-amber-600 dark:text-amber-400">
                        +{plannedCalories.toLocaleString()} kcal planned
                      </p>
                    )}
                  </div>
                </div>

                <div className="relative min-h-0">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      backgroundImage:
                        "repeating-linear-gradient(to right, color-mix(in oklab, var(--border) 65%, transparent) 0, color-mix(in oklab, var(--border) 65%, transparent) 1px, transparent 1px, transparent 12.5%)",
                    }}
                  />

                  <div
                    className="absolute top-1/2 flex max-h-[calc(100%-20px)] w-[200px] max-w-[calc(100%-16px)] -translate-y-1/2 flex-col gap-2 overflow-y-auto"
                    style={{ left: leftPosition }}
                  >
                    {hasEntries ? (
                      typeEntries.map((entry) => (
                        <MealItem
                          key={entry.id}
                          entry={entry}
                          busy={busyEntryId === entry.id}
                          onEdit={onEditEntry}
                          onToggle={onToggleEntry}
                          onDelete={onDeleteEntry}
                        />
                      ))
                    ) : (
                      <button
                        type="button"
                        onClick={() => onAddEntry(type)}
                        aria-label={`Add ${type} meal`}
                        className="group flex min-h-[150px] w-full flex-col items-center justify-center gap-2.5 rounded-2xl border border-dashed border-border/70 bg-background/50 p-3 text-center text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/[0.04] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 motion-reduce:transition-none"
                      >
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border/60 bg-background text-muted-foreground transition-colors group-hover:border-primary/30 group-hover:bg-primary/10 group-hover:text-primary">
                          <Plus className="size-4" aria-hidden="true" />
                        </span>
                        Add {type.toLowerCase()}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Compact timeline below wide breakpoint */}
      <div className="flex flex-col gap-4 xl:hidden">
        {visibleMealTypes.map((type) => {
          const typeEntries = entriesByType(type);
          const config = mealTypeConfig[type];
          const Icon = config.icon;
          const macros = sumMacros(typeEntries);
          const plannedCalories = typeEntries
            .filter((entry) => !entry.completed)
            .reduce((sum, entry) => sum + entry.macros.calories, 0);
          const hasEntries = typeEntries.length > 0;

          return (
            <section
              key={type}
              aria-label={type}
              className="overflow-hidden rounded-2xl border border-border/70 bg-card"
            >
              <div className="flex items-center justify-between gap-2 px-4 py-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-full border",
                      config.softBg,
                      config.nodeBorder,
                    )}
                  >
                    <Icon className={cn("size-4", config.text)} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                      <h2 className="font-heading text-sm font-semibold tracking-tight">
                        {type}
                      </h2>
                      <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                        {config.timeOfDay}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] tabular-nums text-muted-foreground">
                      {hasEntries
                        ? `${typeEntries.length} ${
                            typeEntries.length === 1 ? "meal" : "meals"
                          } · ${macros.calories} kcal eaten${
                            plannedCalories > 0
                              ? ` · +${plannedCalories} planned`
                              : ""
                          }`
                        : "No meals logged"}
                    </p>
                  </div>
                </div>

                {hasEntries && (
                  <button
                    type="button"
                    onClick={() => onAddEntry(type)}
                    aria-label={`Add ${type} meal`}
                    className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border/70 text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 motion-reduce:transition-none"
                  >
                    <Plus className="size-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              {hasEntries ? (
                <div className="space-y-2.5 px-3 pb-3">
                  {typeEntries.map((entry) => (
                    <MealItem
                      key={entry.id}
                      entry={entry}
                      busy={busyEntryId === entry.id}
                      onEdit={onEditEntry}
                      onToggle={onToggleEntry}
                      onDelete={onDeleteEntry}
                    />
                  ))}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onAddEntry(type)}
                  aria-label={`Add ${type} meal`}
                  className="group mx-3 mb-3 flex h-12 w-[calc(100%_-_24px)] items-center justify-between gap-3 rounded-xl border border-dashed border-border/70 bg-muted/[0.12] px-4 text-left text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/[0.04] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 motion-reduce:transition-none"
                >
                  <span className="flex items-center gap-2.5">
                    <span className="flex size-7 items-center justify-center rounded-full bg-muted/70 text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                      <Plus className="size-3.5" aria-hidden="true" />
                    </span>
                    Add {type.toLowerCase()}
                  </span>
                </button>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
