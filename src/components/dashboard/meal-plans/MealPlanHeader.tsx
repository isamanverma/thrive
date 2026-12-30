"use client";

import { useCallback, useMemo } from "react";
import {
  ChevronLeft,
  ChevronRight,
  FileJson,
  Plus,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { DesktopHeaderNotifications } from "@/components/dashboard/HeaderNotifications";
import { Button } from "@/components/ui/button";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { useTodayShortcut } from "@/hooks/useTodayShortcut";
import { cn } from "@/lib/utils";
import type { ViewMode } from "./types";

interface MealPlanHeaderProps {
  viewMode: ViewMode;
  currentDate: Date;
  rangeEnd: Date;
  onViewModeChange: (mode: ViewMode) => void;
  onNavigate: (
    direction: "prev" | "next" | "today" | "date",
    date?: Date,
    newRangeEnd?: Date,
  ) => void;
  onLogMeal?: () => void;
  onImport?: () => void;
  importDisabled?: boolean;
}

function startOfDay(date: Date): Date {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

export function MealPlanHeader({
  viewMode,
  currentDate,
  rangeEnd,
  onViewModeChange,
  onNavigate,
  onLogMeal,
  onImport,
  importDisabled = false,
}: MealPlanHeaderProps) {
  const isDaily = viewMode === "daily";
  const prefersReducedMotion = useReducedMotion();
  useTodayShortcut(() => onNavigate("today"));

  const currentRange = useMemo(
    () => ({
      from: currentDate,
      to: isDaily ? currentDate : rangeEnd,
    }),
    [currentDate, rangeEnd, isDaily],
  );

  const handleRangeChange = useCallback(
    (range: { from: Date; to: Date }) => {
      onNavigate("date", range.from, range.to);
    },
    [onNavigate],
  );

  const handleSingleDateSelect = useCallback(
    (date: Date) => {
      onNavigate("date", date);
    },
    [onNavigate],
  );

  const includesToday = () => {
    const today = startOfDay(new Date());
    const from = startOfDay(currentDate);
    if (isDaily) return today.getTime() === from.getTime();
    const to = startOfDay(rangeEnd);
    return today >= from && today <= to;
  };

  const toggleTransition = prefersReducedMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 420, damping: 34 };

  const alreadyIncluded = includesToday();
  const todayButton =
    alreadyIncluded ? null : (
      <Button
        variant="outline"
        size="sm"
        onClick={() => onNavigate("today")}
        aria-keyshortcuts="T"
        className="h-8 shrink-0 rounded-full px-2.5 text-xs font-semibold text-primary hover:bg-primary/10 hover:text-primary sm:h-9 sm:px-3"
      >
        Today
      </Button>
    );

  return (
    <div className="mb-2 grid shrink-0 grid-cols-1 items-center gap-1.5 border-b border-border/60 pb-2 sm:mb-2.5 sm:gap-2.5 sm:pb-3 xl:grid-cols-[1fr_auto_1fr]">
      <h1 className="sr-only">Meal Plans</h1>

      {/* Center: date picker */}
      <div className="flex w-full items-center justify-center gap-1 sm:w-auto sm:gap-1.5 xl:col-start-2 xl:row-start-1 xl:w-auto">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onNavigate("prev")}
          className="size-8 shrink-0 rounded-full text-muted-foreground hover:bg-muted/60 hover:text-foreground sm:size-9"
        >
          <ChevronLeft className="size-4" />
          <span className="sr-only">
            {isDaily ? "Previous day" : "Previous range"}
          </span>
        </Button>
        {isDaily ? (
          <DateRangePicker
            value={currentRange}
            onChange={(range) => handleSingleDateSelect(range.from)}
            dayCount={1}
            mode="single"
            triggerClassName="h-8 min-w-0 flex-1 justify-center px-3 text-xs sm:h-9 sm:w-[230px] sm:flex-none sm:px-4 sm:text-sm"
          />
        ) : (
          <DateRangePicker
            value={currentRange}
            onChange={handleRangeChange}
            mode="range"
            triggerClassName="h-8 min-w-0 flex-1 justify-center px-3 text-xs sm:h-9 sm:w-[230px] sm:flex-none sm:px-4 sm:text-sm"
          />
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onNavigate("next")}
          className="size-8 shrink-0 rounded-full text-muted-foreground hover:bg-muted/60 hover:text-foreground sm:size-9"
        >
          <ChevronRight className="size-4" />
          <span className="sr-only">
            {isDaily ? "Next day" : "Next range"}
          </span>
        </Button>
        {todayButton}
      </div>

      {/* Left + right controls */}
      <div className="grid w-full grid-cols-[1.5fr_1fr_1fr] items-center gap-1.5 sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-2 xl:contents">
        <div className="min-w-0 xl:col-start-1 xl:row-start-1 xl:justify-self-start">
          <button
            type="button"
            role="switch"
            aria-checked={!isDaily}
            aria-keyshortcuts="D W"
            aria-label={
              isDaily
                ? "Day view. Switch to Multi-Day view"
                : "Multi-Day view. Switch to Day view"
            }
            title="Switch between the single-day timeline and the Multi-Day board (D / W)"
            onClick={() => onViewModeChange(isDaily ? "weekly" : "daily")}
            className="inline-flex h-8 w-full shrink-0 items-center justify-center gap-1.5 rounded-full border border-border/70 bg-background px-2 text-xs font-semibold shadow-sm transition-colors hover:border-primary/45 hover:bg-primary/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98] sm:h-9 sm:w-auto sm:gap-2 sm:px-2.5"
          >
            <span
              className={cn(
                "transition-colors",
                isDaily
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              Day
            </span>
            <span
              aria-hidden="true"
              className={cn(
                "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 motion-reduce:transition-none",
                !isDaily ? "bg-primary" : "bg-muted-foreground/30",
              )}
            >
              <motion.span
                className="absolute left-0 top-0.5 size-4 rounded-full bg-background shadow-sm"
                initial={false}
                animate={{ x: !isDaily ? 18 : 2 }}
                transition={toggleTransition}
              />
            </span>
            <span
              className={cn(
                "transition-colors",
                !isDaily
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              Multi-Day
            </span>
          </button>

        </div>

        <div className="contents sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-2 xl:col-start-3 xl:row-start-1 xl:justify-end xl:justify-self-end">
          {onImport && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onImport}
              disabled={importDisabled}
              aria-label="Import meal plan"
              title="Import meal plan"
              className="h-8 w-full gap-1.5 rounded-full px-2.5 text-xs font-semibold sm:h-9 sm:w-auto sm:px-3"
            >
              <FileJson className="size-3.5" aria-hidden="true" />
              Import
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            onClick={onLogMeal}
            className="h-8 w-full gap-1.5 rounded-full px-3 text-xs font-semibold sm:h-9 sm:w-auto sm:px-3.5"
          >
            <Plus className="size-3.5" />
            Log meal
          </Button>
          <DesktopHeaderNotifications />
        </div>
      </div>
    </div>
  );

}
