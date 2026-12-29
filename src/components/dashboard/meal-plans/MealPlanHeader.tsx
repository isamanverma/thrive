"use client";

import { useCallback, useMemo } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ClipboardPaste,
  Copy,
  FileJson,
  MoreHorizontal,
  Plus,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { DesktopHeaderNotifications } from "@/components/dashboard/HeaderNotifications";
import { Button } from "@/components/ui/button";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTodayShortcut } from "@/hooks/useTodayShortcut";
import { cn } from "@/lib/utils";
import type { ViewMode } from "./types";

interface DayMenuActions {
  copiedDayKey: string | null;
  copiedDayMealCount: number;
  copiedDayLabel: string | null;
  canPaste: boolean;
  onCopyDay: () => void;
  onPasteDay: () => void;
}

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
  dayMenuActions?: DayMenuActions | null;
  planningDisabled?: boolean;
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
  dayMenuActions = null,
  planningDisabled = false,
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
  const todayButton = (
    <Button
      variant="outline"
      size="sm"
      onClick={() => onNavigate("today")}
      aria-hidden={alreadyIncluded || undefined}
      aria-keyshortcuts="T"
      tabIndex={alreadyIncluded ? -1 : undefined}
      className={cn(
        "h-9 rounded-full px-3 text-xs font-semibold text-primary hover:bg-primary/10 hover:text-primary",
        alreadyIncluded && "invisible pointer-events-none",
      )}
    >
      Today
    </Button>
  );

  return (
    <div className="mb-2.5 grid shrink-0 grid-cols-1 items-center gap-2.5 border-b border-border/60 pb-3 xl:grid-cols-[1fr_auto_1fr]">
      <h1 className="sr-only">Meal Plans</h1>

      {/* Center: date picker */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 xl:col-start-2 xl:row-start-1">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onNavigate("prev")}
          className="size-10 shrink-0 rounded-full text-muted-foreground hover:bg-muted/60 hover:text-foreground sm:size-9"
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
            triggerClassName="h-9 w-[200px] shrink-0 justify-center sm:w-[230px]"
          />
        ) : (
          <DateRangePicker
            value={currentRange}
            onChange={handleRangeChange}
            mode="range"
            triggerClassName="h-9 w-[200px] shrink-0 justify-center sm:w-[230px]"
          />
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onNavigate("next")}
          className="size-10 shrink-0 rounded-full text-muted-foreground hover:bg-muted/60 hover:text-foreground sm:size-9"
        >
          <ChevronRight className="size-4" />
          <span className="sr-only">
            {isDaily ? "Next day" : "Next range"}
          </span>
        </Button>
        {todayButton}
        {isDaily && dayMenuActions && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={planningDisabled}
                aria-label="Day actions"
                className="size-10 shrink-0 rounded-full text-muted-foreground hover:bg-muted/60 hover:text-foreground sm:size-9"
              >
                <MoreHorizontal className="size-4" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem
                disabled={planningDisabled}
                onSelect={dayMenuActions.onCopyDay}
                className="text-xs"
              >
                <Copy className="size-3.5" aria-hidden="true" />
                Copy day meals
              </DropdownMenuItem>
              {dayMenuActions.canPaste && (
                <DropdownMenuItem
                  disabled={planningDisabled}
                  onSelect={dayMenuActions.onPasteDay}
                  className="text-xs"
                >
                  <ClipboardPaste className="size-3.5" aria-hidden="true" />
                  Paste {dayMenuActions.copiedDayMealCount}{" "}
                  {dayMenuActions.copiedDayMealCount === 1 ? "meal" : "meals"}{" "}
                  from {dayMenuActions.copiedDayLabel}
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {/* Left + right controls */}
      <div className="flex flex-wrap items-center justify-center gap-2 xl:contents">
        <div className="flex flex-wrap items-center justify-center gap-2 xl:col-start-1 xl:row-start-1 xl:justify-self-start">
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
            className="inline-flex h-9 shrink-0 items-center gap-2 rounded-full border border-border/70 bg-background px-2.5 text-xs font-semibold shadow-sm transition-colors hover:border-primary/45 hover:bg-primary/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98]"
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

        <div className="flex items-center justify-center gap-2 xl:col-start-3 xl:row-start-1 xl:justify-self-end">
          {onImport && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onImport}
              disabled={importDisabled}
              className="h-9 gap-1.5 rounded-full px-3 text-xs font-semibold"
            >
              <FileJson className="size-3.5" aria-hidden="true" />
              Import
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            onClick={onLogMeal}
            className="h-9 gap-1.5 rounded-full px-3.5 text-xs font-semibold"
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
