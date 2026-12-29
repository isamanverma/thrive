"use client";

import { AlertCircle, CalendarDays } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatKcal, formatMediumDate } from "@/lib/format";
import { MEAL_SLOT_LABELS } from "@/lib/profileOptions";
import type {
  BuiltImportPlan,
  ParsedImportPlan,
} from "@/lib/mealPlanImport";
import { cn } from "@/lib/utils";

export type ImportStartMode = "today" | "next-monday" | "custom";

export interface ImportReviewStepProps {
  plan: ParsedImportPlan;
  built: BuiltImportPlan | null;
  startMode: ImportStartMode;
  onStartModeChange: (mode: ImportStartMode) => void;
  customDate: string;
  onCustomDateChange: (date: string) => void;
  todayKey: string;
  nextMondayKey: string;
  error: string | null;
}

export function ImportReviewStep({
  plan,
  built,
  startMode,
  onStartModeChange,
  customDate,
  onCustomDateChange,
  todayKey,
  nextMondayKey,
  error,
}: ImportReviewStepProps) {
  const isSingleDay = plan.days.length === 1;
  const mealWord = plan.mealCount === 1 ? "meal" : "meals";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold tracking-tight text-foreground">
          Review
        </h2>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
          <CalendarDays className="size-3.5" aria-hidden="true" />
          {plan.mealCount} {mealWord} · planned
        </span>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-2xl border border-destructive/30 bg-destructive/[0.06] px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span className="min-w-0 break-words">{error}</span>
        </div>
      )}

      <section aria-labelledby="import-start-label" className="space-y-2">
        <span
          id="import-start-label"
          className="block text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground"
        >
          {isSingleDay ? "Add to day" : "Start from"}
        </span>

        {isSingleDay ? (
          <div className="flex items-center gap-2">
            <Input
              type="date"
              value={customDate}
              onChange={(event) => onCustomDateChange(event.target.value)}
              aria-label="Meal plan date"
              aria-invalid={!customDate || undefined}
              className="h-11 rounded-2xl text-sm"
            />
            {customDate !== todayKey && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onCustomDateChange(todayKey)}
                className="h-11 shrink-0 rounded-full px-4 text-sm font-bold"
              >
                Today
              </Button>
            )}
          </div>
        ) : (
          <>
            <div
              role="group"
              aria-labelledby="import-start-label"
              className="grid grid-cols-3 gap-2.5"
            >
              <StartPresetButton
                label="Today"
                dateLabel={formatMediumDate(todayKey)}
                active={startMode === "today"}
                onClick={() => onStartModeChange("today")}
              />
              <StartPresetButton
                label="Next Monday"
                dateLabel={formatMediumDate(nextMondayKey)}
                active={startMode === "next-monday"}
                onClick={() => onStartModeChange("next-monday")}
              />
              <StartPresetButton
                label="Pick date"
                dateLabel={
                  startMode === "custom" && customDate
                    ? formatMediumDate(customDate)
                    : "Choose"
                }
                active={startMode === "custom"}
                onClick={() => onStartModeChange("custom")}
              />
            </div>
            {startMode === "custom" && (
              <Input
                type="date"
                value={customDate}
                onChange={(event) => onCustomDateChange(event.target.value)}
                aria-label="Custom start date"
                className="h-11 rounded-2xl text-sm"
              />
            )}
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />
              Monday → Sunday
            </p>
          </>
        )}
      </section>

      {built ? (
        <section aria-labelledby="import-preview-label" className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span
              id="import-preview-label"
              className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground"
            >
              Preview
            </span>
            <span className="text-xs text-muted-foreground">
              {built.days.length > 1
                ? `${formatMediumDate(built.startDate)} – ${formatMediumDate(built.endDate)}`
                : formatMediumDate(built.startDate)}
            </span>
          </div>
          <div className="space-y-2.5">
            {built.days.map((day) => (
              <div
                key={day.date}
                className="overflow-hidden rounded-3xl border border-border/70"
              >
                <div className="flex items-center justify-between gap-2 border-b border-border/50 bg-muted/30 px-4 py-2.5">
                  <div className="flex min-w-0 items-baseline gap-1.5">
                    <span className="text-sm font-bold text-foreground">
                      {formatMediumDate(day.date)}
                    </span>
                    <span className="truncate text-[11px] text-muted-foreground">
                      {day.label}
                    </span>
                  </div>
                  <span className="shrink-0 text-xs font-semibold tabular-nums text-muted-foreground">
                    {formatKcal(day.totals.calories)}
                  </span>
                </div>
                <ul className="divide-y divide-border/50">
                  {day.meals.map((meal, index) => (
                    <li
                      key={`${meal.slot}-${index}`}
                      className="flex items-center gap-2.5 px-4 py-2.5"
                    >
                      <span className="w-[64px] shrink-0 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                        {MEAL_SLOT_LABELS[meal.slot]}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">
                        {meal.title}
                      </span>
                      <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                        {formatKcal(meal.macros.calories)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <p className="rounded-2xl border border-border/70 bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
          Pick a date to preview.
        </p>
      )}
    </div>
  );
}

function StartPresetButton({
  label,
  dateLabel,
  active,
  onClick,
}: {
  label: string;
  dateLabel: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "flex flex-col items-start gap-0.5 rounded-2xl border px-3.5 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
        active
          ? "border-primary/70 bg-primary/[0.07] text-foreground shadow-sm"
          : "border-border/70 bg-background text-muted-foreground hover:border-primary/35 hover:bg-muted/40",
      )}
    >
      <span className="text-sm font-bold leading-tight">{label}</span>
      <span
        className={cn(
          "text-xs leading-tight",
          active ? "text-primary" : "text-muted-foreground",
        )}
      >
        {dateLabel}
      </span>
    </button>
  );
}
