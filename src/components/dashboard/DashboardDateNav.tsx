"use client";

import {
  addDays,
  format,
  isSameDay,
  isToday as isTodayFn,
  startOfWeek,
} from "date-fns";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { cn } from "@/lib/utils";

interface DashboardDateNavProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
}

export function DashboardDateNav({
  selectedDate,
  onSelectDate,
}: DashboardDateNavProps) {
  const today = isTodayFn(selectedDate);
  const weekDays = Array.from({ length: 7 }, (_, index) =>
    addDays(startOfWeek(selectedDate, { weekStartsOn: 1 }), index),
  );

  return (
    <div className="flex w-full flex-col items-center gap-2.5 sm:gap-3">
      <div className="flex items-center gap-0.5 sm:gap-1">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onSelectDate(addDays(selectedDate, -1))}
          aria-label="Previous day"
          className="size-8 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground sm:size-9"
        >
          <ChevronLeft className="size-4" />
        </Button>

        <DateRangePicker
          value={{ from: selectedDate, to: selectedDate }}
          onChange={(range) => onSelectDate(range.from)}
          dayCount={1}
          mode="single"
          triggerClassName="h-9 gap-2 rounded-full border-transparent bg-transparent px-2.5 shadow-none backdrop-blur-none hover:border-transparent hover:bg-muted/60 sm:px-3"
          triggerContent={
            <>
              <span className="font-heading text-lg font-semibold tracking-tight sm:text-xl">
                {today ? "Today" : format(selectedDate, "EEEE")}
              </span>
              <span className="text-xs text-muted-foreground sm:text-sm">
                {format(selectedDate, today ? "MMMM d" : "MMM d")}
              </span>
              <ChevronDown className="size-3.5 text-muted-foreground/70" />
            </>
          }
        />

        <Button
          variant="ghost"
          size="icon"
          onClick={() => onSelectDate(addDays(selectedDate, 1))}
          aria-label="Next day"
          className="size-8 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground sm:size-9"
        >
          <ChevronRight className="size-4" />
        </Button>
      </div>

      <div className="flex max-w-full items-center gap-0.5 rounded-full border border-border/70 bg-muted/20 p-1">
        {weekDays.map((day) => {
          const selected = isSameDay(day, selectedDate);
          const current = isTodayFn(day);

          return (
            <button
              key={day.toISOString()}
              type="button"
              onClick={() => onSelectDate(day)}
              aria-label={format(day, "EEEE, MMMM d")}
              aria-pressed={selected}
              aria-current={current ? "date" : undefined}
              className={cn(
                "relative flex h-11 w-9 flex-col items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 min-[400px]:w-10 sm:w-11",
                selected
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-background hover:text-foreground",
              )}
            >
              <span
                className={cn(
                  "text-[9px] font-semibold uppercase leading-none tracking-[0.12em]",
                  selected
                    ? "text-primary-foreground/75"
                    : "text-muted-foreground/75",
                )}
              >
                {format(day, "EEE")}
              </span>
              <span className="mt-1 text-[13px] font-semibold leading-none tabular-nums">
                {format(day, "d")}
              </span>
              {current && !selected && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-1.5 size-1 rounded-full bg-primary"
                />
              )}
            </button>
          );
        })}
      </div>

      {!today && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => onSelectDate(new Date())}
          className="-mt-0.5 h-7 rounded-full px-3 text-[11px] font-semibold"
        >
          Back to today
        </Button>
      )}
    </div>
  );
}
