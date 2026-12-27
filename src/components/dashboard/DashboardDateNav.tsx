"use client";

import { addDays } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DateRangePicker } from "@/components/ui/date-range-picker";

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
    </div>
  );
}
