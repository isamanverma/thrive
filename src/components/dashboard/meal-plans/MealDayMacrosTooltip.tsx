"use client";

import { createPortal } from "react-dom";

import { formatMediumDate } from "@/lib/format";
import { MACRO_COLORS } from "@/lib/macroColors";
import { cn } from "@/lib/utils";
import type { MealEntryView } from "./types";

export interface DayMacroTotals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface DayMacroSummary {
  eaten: DayMacroTotals;
  planned: DayMacroTotals;
  eatenCount: number;
  plannedCount: number;
}

function emptyTotals(): DayMacroTotals {
  return { calories: 0, protein: 0, carbs: 0, fat: 0 };
}

function addEntry(totals: DayMacroTotals, entry: MealEntryView) {
  totals.calories += entry.macros.calories;
  totals.protein += entry.macros.protein;
  totals.carbs += entry.macros.carbs;
  totals.fat += entry.macros.fat;
}

export function summarizeDayMacros(entries: MealEntryView[]): DayMacroSummary {
  const eaten = emptyTotals();
  const planned = emptyTotals();
  let eatenCount = 0;
  let plannedCount = 0;
  for (const entry of entries) {
    if (entry.completed) {
      eatenCount += 1;
      addEntry(eaten, entry);
    } else {
      plannedCount += 1;
      addEntry(planned, entry);
    }
  }
  return { eaten, planned, eatenCount, plannedCount };
}

const TOOLTIP_WIDTH = 190;

function MacroRow({
  label,
  value,
  unit,
  colorClass,
  dotClass,
}: {
  label: string;
  value: number;
  unit: string;
  colorClass: string;
  dotClass: string;
}) {
  return (
    <div className="flex items-center gap-1.5 text-[11px] leading-none">
      <span
        aria-hidden="true"
        className={cn("size-1.5 shrink-0 rounded-full", dotClass)}
      />
      <span className="text-muted-foreground">{label}</span>
      <span className="ml-auto font-semibold tabular-nums">
        <span className={colorClass}>{Math.round(value)}</span>
        <span className="ml-0.5 text-[9px] font-medium text-muted-foreground">
          {unit}
        </span>
      </span>
    </div>
  );
}

export function MealDayMacrosTooltip({
  dateKey,
  summary,
  x,
  y,
}: {
  dateKey: string;
  summary: DayMacroSummary;
  x: number;
  y: number;
}) {
  if (typeof document === "undefined") return null;

  const hasEaten = summary.eatenCount > 0;
  const hasPlanned = summary.plannedCount > 0;
  const hasMeals = hasEaten || hasPlanned;
  const showPlannedOnly = !hasEaten && hasPlanned;
  const active = hasEaten ? summary.eaten : summary.planned;
  const estimatedHeight = !hasMeals
    ? 78
    : showPlannedOnly
      ? 188
      : hasPlanned
        ? 178
        : 158;
  const left = Math.max(
    8,
    Math.min(
      x - TOOLTIP_WIDTH / 2,
      window.innerWidth - TOOLTIP_WIDTH - 8,
    ),
  );
  const above = y - estimatedHeight - 14;
  const top = above >= 8 ? above : Math.min(y + 18, window.innerHeight - estimatedHeight - 8);

  return createPortal(
    <div
      role="tooltip"
      style={{ left, top, width: TOOLTIP_WIDTH }}
      className="pointer-events-none fixed z-[120] rounded-xl border border-border/70 bg-popover/95 p-2.5 text-popover-foreground shadow-[0_14px_36px_-16px_rgba(0,0,0,0.4)] backdrop-blur-md"
    >
      <div className="flex items-center justify-between gap-2 border-b border-border/50 pb-1.5">
        <span className="text-[11px] font-semibold leading-none">
          {formatMediumDate(dateKey)}
        </span>
        {hasMeals && (
          <span className="text-[9px] font-medium uppercase tracking-wide text-muted-foreground">
            {showPlannedOnly ? "Planned" : "Eaten"}
          </span>
        )}
      </div>
      {hasMeals ? (
        <div className="mt-2 space-y-1.5">
          <MacroRow
            label="Calories"
            value={active.calories}
            unit="kcal"
            colorClass={MACRO_COLORS.calories.text}
            dotClass={MACRO_COLORS.calories.bg}
          />
          <MacroRow
            label="Protein"
            value={active.protein}
            unit="g"
            colorClass={MACRO_COLORS.protein.text}
            dotClass={MACRO_COLORS.protein.bg}
          />
          <MacroRow
            label="Carbs"
            value={active.carbs}
            unit="g"
            colorClass={MACRO_COLORS.carbs.text}
            dotClass={MACRO_COLORS.carbs.bg}
          />
          <MacroRow
            label="Fat"
            value={active.fat}
            unit="g"
            colorClass={MACRO_COLORS.fat.text}
            dotClass={MACRO_COLORS.fat.bg}
          />
          {!showPlannedOnly && hasPlanned && (
            <p className="border-t border-border/50 pt-1.5 text-[10px] font-medium tabular-nums text-muted-foreground">
              +{Math.round(summary.planned.calories)} kcal planned
            </p>
          )}
          {showPlannedOnly && (
            <p className="border-t border-border/50 pt-1.5 text-[10px] text-muted-foreground">
              No meals eaten yet
            </p>
          )}
        </div>
      ) : (
        <p className="mt-2 text-[11px] text-muted-foreground">No meals yet</p>
      )}
    </div>,
    document.body,
  );
}
