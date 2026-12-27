"use client";

import { useCallback, useMemo } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { Button } from "@/components/ui/button";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { PageHeader } from "@/components/ui/page-header";
import { cn } from "@/lib/utils";
import { MealPlanToolsMenu } from "./MealPlanToolsMenu";
import type { ViewMode } from "./types";

interface MealPlanHeaderProps {
  viewMode: ViewMode;
  currentDate: Date;
  rangeEnd: Date;
  plannedCount: number;
  planningDisabled?: boolean;
  onViewModeChange: (mode: ViewMode) => void;
  onNavigate: (
    direction: "prev" | "next" | "today" | "date",
    date?: Date,
    newRangeEnd?: Date,
  ) => void;
  onLogMeal?: () => void;
  onPlanLikeLastWeek?: () => void;
  onCopyDay?: () => void;
  onClearPlans?: () => void;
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
  plannedCount,
  planningDisabled = false,
  onViewModeChange,
  onNavigate,
  onLogMeal,
  onPlanLikeLastWeek,
  onCopyDay,
  onClearPlans,
}: MealPlanHeaderProps) {
  const isDaily = viewMode === "daily";
  const prefersReducedMotion = useReducedMotion();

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

  const todayButton = !includesToday() ? (
    <Button
      variant="outline"
      size="sm"
      onClick={() => onNavigate("today")}
      className="h-10 rounded-full px-3 text-xs font-semibold text-primary hover:bg-primary/10 hover:text-primary animate-in fade-in-0 zoom-in-95 sm:h-8"
    >
      Today
    </Button>
  ) : null;

  return (
    <div className="mb-3 shrink-0 space-y-3">
      <PageHeader
        eyebrow="Planner"
        title="Meal Plans"
        subtitle="Plan the week ahead, then mark meals eaten on the day — planned meals stay out of eaten totals"
        className="border-b-0 pb-0"
        actions={
          onPlanLikeLastWeek && onCopyDay && onClearPlans ? (
            <MealPlanToolsMenu
              disabled={planningDisabled}
              plannedCount={plannedCount}
              onPlanLikeLastWeek={onPlanLikeLastWeek}
              onCopyDay={onCopyDay}
              onClearPlans={onClearPlans}
            />
          ) : null
        }
      />
      <div className="grid shrink-0 grid-cols-1 items-center gap-x-3 gap-y-2.5 border-b border-border/60 pb-3 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
      {/* Center: date navigation */}
      <div className="order-1 flex items-center justify-center gap-1 lg:order-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onNavigate("prev")}
          className="h-10 w-10 rounded-full text-muted-foreground hover:bg-muted/60 hover:text-foreground sm:h-8 sm:w-8"
        >
          <ChevronLeft className="w-4 h-4" />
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
          />
        ) : (
          <DateRangePicker
            value={currentRange}
            onChange={handleRangeChange}
            mode="range"
          />
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onNavigate("next")}
          className="h-10 w-10 rounded-full text-muted-foreground hover:bg-muted/60 hover:text-foreground sm:h-8 sm:w-8"
        >
          <ChevronRight className="w-4 h-4" />
          <span className="sr-only">
            {isDaily ? "Next day" : "Next range"}
          </span>
        </Button>
      </div>

      {/* Left: Today (desktop) */}
      <div className="order-2 hidden lg:order-1 lg:flex lg:items-center lg:justify-start">
        {todayButton}
      </div>

      {/* Right: Today (mobile) + Day/Multi-Day switch + Log meal */}
      <div className="order-3 flex flex-wrap items-center justify-between gap-2 lg:justify-end">
        <div className="lg:hidden">{todayButton}</div>
        <div className="ml-auto flex items-center gap-2">
          <div
            role="group"
            aria-label="Calendar view"
            className="relative flex items-center rounded-full bg-muted/50 p-0.5"
          >
            <button
              type="button"
              aria-pressed={isDaily}
              onClick={() => onViewModeChange("daily")}
              className={cn(
                "relative isolate min-h-10 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-1 focus-visible:ring-offset-background sm:min-h-0",
                isDaily
                  ? "text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {isDaily && (
                <motion.span
                  layoutId="meal-plan-view-toggle"
                  className="absolute inset-0 -z-10 rounded-full bg-primary"
                  transition={toggleTransition}
                />
              )}
              Day
            </button>
            <button
              type="button"
              aria-pressed={!isDaily}
              onClick={() => onViewModeChange("weekly")}
              className={cn(
                "relative isolate min-h-10 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-1 focus-visible:ring-offset-background sm:min-h-0",
                !isDaily
                  ? "text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {!isDaily && (
                <motion.span
                  layoutId="meal-plan-view-toggle"
                  className="absolute inset-0 -z-10 rounded-full bg-primary"
                  transition={toggleTransition}
                />
              )}
              Multi-Day
            </button>
          </div>
          <Button
            type="button"
            size="sm"
            onClick={onLogMeal}
            className="h-10 gap-1.5 rounded-full px-3.5 text-xs font-semibold sm:h-8"
          >
            <Plus className="h-3.5 w-3.5" />
            Log meal
          </Button>
        </div>
      </div>
      </div>
    </div>
  );
}
