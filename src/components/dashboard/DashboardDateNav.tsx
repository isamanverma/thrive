"use client";

import { addDays, isToday as isTodayFn } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { useTodayShortcut } from "@/hooks/useTodayShortcut";

interface DashboardDateNavProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
}

/**
 * Compact date navigation matching the Meal Plans picker: prev/next arrows,
 * the shared calendar popover trigger, and a Today shortcut when off today.
 */
export function DashboardDateNav({
  selectedDate,
  onSelectDate,
}: DashboardDateNavProps) {
  useTodayShortcut(() => onSelectDate(new Date()));
  const alreadyToday = isTodayFn(selectedDate);

  return (
    <div className="flex w-full items-center justify-center gap-1 sm:w-auto sm:gap-1.5">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => onSelectDate(addDays(selectedDate, -1))}
        aria-label="Previous day"
        className="size-8 shrink-0 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground sm:size-9"
      >
        <ChevronLeft className="size-4" />
      </Button>

      <DateRangePicker
        value={{ from: selectedDate, to: selectedDate }}
        onChange={(range) => onSelectDate(range.from)}
        dayCount={1}
        mode="single"
        triggerClassName="h-8 min-w-0 flex-1 justify-center px-3 text-xs sm:h-9 sm:w-[230px] sm:flex-none sm:px-4 sm:text-sm"
      />

      <Button
        variant="ghost"
        size="icon"
        onClick={() => onSelectDate(addDays(selectedDate, 1))}
        aria-label="Next day"
        className="size-8 shrink-0 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground sm:size-9"
      >
        <ChevronRight className="size-4" />
      </Button>

      {!alreadyToday && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => onSelectDate(new Date())}
          aria-keyshortcuts="T"
          className="h-8 shrink-0 rounded-full px-2.5 text-xs font-semibold text-primary hover:bg-primary/10 hover:text-primary sm:h-9 sm:px-3"
        >
          Today
        </Button>
      )}
    </div>
  );
}
