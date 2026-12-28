"use client";

import { addDays, isToday as isTodayFn } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { useTodayShortcut } from "@/hooks/useTodayShortcut";
import { cn } from "@/lib/utils";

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
    <div className="flex items-center justify-center gap-1.5">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => onSelectDate(addDays(selectedDate, -1))}
        aria-label="Previous day"
        className="size-10 shrink-0 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground sm:size-9"
      >
        <ChevronLeft className="size-4" />
      </Button>

      <DateRangePicker
        value={{ from: selectedDate, to: selectedDate }}
        onChange={(range) => onSelectDate(range.from)}
        dayCount={1}
        mode="single"
        triggerClassName="h-9 w-[200px] shrink-0 justify-center sm:w-[230px]"
      />

      <Button
        variant="ghost"
        size="icon"
        onClick={() => onSelectDate(addDays(selectedDate, 1))}
        aria-label="Next day"
        className="size-10 shrink-0 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground sm:size-9"
      >
        <ChevronRight className="size-4" />
      </Button>

      <Button
        variant="outline"
        size="sm"
        onClick={() => onSelectDate(new Date())}
        aria-hidden={alreadyToday || undefined}
        aria-keyshortcuts="T"
        tabIndex={alreadyToday ? -1 : undefined}
        className={cn(
          "h-9 rounded-full px-3 text-xs font-semibold text-primary hover:bg-primary/10 hover:text-primary",
          alreadyToday && "invisible pointer-events-none",
        )}
      >
        Today
      </Button>
    </div>
  );
}
