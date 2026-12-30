"use client";

import * as React from "react";
import {
  format,
  differenceInDays,
  addDays,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  isSameDay,
  isSameMonth,
  isToday,
  addMonths,
  min,
  max,
} from "date-fns";
import {
  Calendar as CalendarIcon,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  GripHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface DateRange {
  from: Date;
  to: Date;
}

interface DateRangePickerProps {
  value: DateRange;
  onChange: (range: DateRange, dayCount: number) => void;
  dayCount?: number;
  mode?: "single" | "range";
  triggerClassName?: string;
  triggerContent?: React.ReactNode;
}

function isSameDate(a: Date, b: Date) {
  return isSameDay(a, b);
}

function isDateInRange(date: Date, from: Date, to: Date) {
  const d = date.getTime();
  const f = from.getTime();
  const t = to.getTime();
  return d >= Math.min(f, t) && d <= Math.max(f, t);
}

const MAX_RANGE_DAYS = 7;

interface DragCalendarProps {
  value: DateRange;
  onSelect: (range: DateRange) => void;
  mode: "single" | "range";
  maxDays?: number;
}

function DragCalendar({
  value,
  onSelect,
  mode,
  maxDays = MAX_RANGE_DAYS,
}: DragCalendarProps) {
  const [displayMonth, setDisplayMonth] = React.useState(
    () => new Date(value.from),
  );
  const [dragStart, setDragStart] = React.useState<Date | null>(null);
  const [dragHover, setDragHover] = React.useState<Date | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [tapStart, setTapStart] = React.useState<Date | null>(null);
  const [limitErrorNonce, setLimitErrorNonce] = React.useState(0);
  const lastTouchAtRef = React.useRef(-1_000_000);
  const handledOnDayRef = React.useRef(false);
  const lastValueFromTimeRef = React.useRef(value.from.getTime());
  const showLimitError = limitErrorNonce > 0;

  const flagLimitError = React.useCallback(() => {
    setLimitErrorNonce((current) => current + 1);
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate(20);
    }
  }, []);

  const commitRange = React.useCallback(
    (a: Date, b: Date): boolean => {
      const from = min([a, b]);
      const to = max([a, b]);
      if (differenceInDays(to, from) + 1 > maxDays) {
        flagLimitError();
        return false;
      }
      onSelect({ from, to });
      return true;
    },
    [flagLimitError, maxDays, onSelect],
  );

  const commitRangeRef = React.useRef(commitRange);
  React.useEffect(() => {
    commitRangeRef.current = commitRange;
  }, [commitRange]);

  React.useEffect(() => {
    if (!showLimitError) return;
    const timer = window.setTimeout(() => setLimitErrorNonce(0), 1600);
    return () => window.clearTimeout(timer);
  }, [limitErrorNonce, showLimitError]);

  React.useEffect(() => {
    const nextValueFromTime = value.from.getTime();
    if (nextValueFromTime === lastValueFromTimeRef.current) return;
    lastValueFromTimeRef.current = nextValueFromTime;
    setDisplayMonth(new Date(value.from));
  }, [value.from]);

  React.useEffect(() => {
    if (!isDragging) return;

    const handleGlobalMouseUp = () => {
      if (handledOnDayRef.current) {
        handledOnDayRef.current = false;
      } else if (dragStart && dragHover) {
        commitRangeRef.current(dragStart, dragHover);
      }
      setDragStart(null);
      setDragHover(null);
      setIsDragging(false);
    };

    window.addEventListener("mouseup", handleGlobalMouseUp);
    return () => window.removeEventListener("mouseup", handleGlobalMouseUp);
  }, [isDragging, dragStart, dragHover]);

  const handleDayMouseDown = (date: Date, e: React.MouseEvent) => {
    // Touch input is handled as two taps on pointer events; ignore any
    // compatibility mouse events browsers emit afterwards.
    if (e.timeStamp - lastTouchAtRef.current < 700) {
      e.preventDefault();
      return;
    }
    e.preventDefault();
    setDragStart(date);
    setDragHover(date);
    setIsDragging(true);
  };

  const handleDayMouseEnter = (date: Date, e: React.MouseEvent) => {
    if (e.timeStamp - lastTouchAtRef.current < 700) return;
    if (isDragging) {
      setDragHover(date);
    }
  };

  const handleDayMouseUp = (date: Date, e: React.MouseEvent) => {
    if (e.timeStamp - lastTouchAtRef.current < 700) return;
    if (isDragging && dragStart) {
      handledOnDayRef.current = true;
      commitRange(dragStart, date);
      setDragStart(null);
      setDragHover(null);
      setIsDragging(false);
    }
  };

  const handleTouchTap = (date: Date, timeStamp: number) => {
    lastTouchAtRef.current = timeStamp;

    if (mode === "single") {
      onSelect({ from: date, to: date });
      return;
    }

    if (!tapStart) {
      // First tap: mark the range start and wait for the end date.
      setTapStart(date);
      return;
    }

    const start = tapStart;
    setTapStart(null);
    commitRange(start, date);
  };

  const monthStart = startOfMonth(displayMonth);
  const gridStart = startOfWeek(monthStart);
  const monthEnd = endOfMonth(displayMonth);
  const gridEnd = endOfWeek(monthEnd);

  const weeks: Date[][] = [];
  let current = gridStart;
  while (current <= gridEnd) {
    const week: Date[] = [];
    for (let i = 0; i < 7; i++) {
      week.push(new Date(current));
      current = addDays(current, 1);
    }
    weeks.push(week);
  }

  const dayNames = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  const activeRange = (() => {
    if (isDragging && dragStart) {
      const to = dragHover ?? dragStart;
      return { from: min([dragStart, to]), to: max([dragStart, to]) };
    }
    if (tapStart) {
      return { from: tapStart, to: tapStart };
    }
    if (value.from && value.to) {
      return { from: value.from, to: value.to };
    }
    return null;
  })();

  const activeRangeTooLong =
    isDragging &&
    activeRange !== null &&
    differenceInDays(activeRange.to, activeRange.from) + 1 > maxDays;

  const getRangeInfo = (date: Date) => {
    if (!activeRange) {
      return {
        isRangeStart: false,
        isRangeMiddle: false,
        isRangeEnd: false,
        inRange: false,
      };
    }

    const { from, to } = activeRange;
    const inRange = isDateInRange(date, from, to);
    const isRangeStart = isSameDate(date, from);
    const isRangeEnd = isSameDate(date, to);
    const isRangeMiddle = inRange && !isRangeStart && !isRangeEnd;

    return { isRangeStart, isRangeMiddle, isRangeEnd, inRange };
  };

  const isSingleDayRange = () =>
    Boolean(activeRange && isSameDate(activeRange.from, activeRange.to));

  return (
    <div
      className="w-[280px] p-3"
      style={{ userSelect: "none" }}
      aria-label="Choose a date or drag across days to select a range"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <button
          type="button"
          onClick={() => setDisplayMonth(addMonths(displayMonth, -1))}
          aria-label="Previous month"
          className="inline-flex items-center justify-center rounded-md w-8 h-8 hover:bg-accent hover:text-accent-foreground transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="text-sm font-semibold">
          {format(displayMonth, "MMMM yyyy")}
        </div>
        <button
          type="button"
          onClick={() => setDisplayMonth(addMonths(displayMonth, 1))}
          aria-label="Next month"
          className="inline-flex items-center justify-center rounded-md w-8 h-8 hover:bg-accent hover:text-accent-foreground transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {tapStart && mode === "range" && (
        <p className="mb-2 text-center text-[11px] font-medium text-primary">
          Start selected — tap an end date
        </p>
      )}
      {mode === "range" && !tapStart && showLimitError && (
        <p
          role="alert"
          className="mb-2 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-destructive"
        >
          <CircleAlert className="size-3.5" aria-hidden="true" />
          Select up to {maxDays} days
        </p>
      )}
      {mode === "range" && !tapStart && !showLimitError && (
        <div
          aria-hidden="true"
          className="mb-2 flex items-center justify-center gap-2"
        >
          <span className="size-1.5 rounded-full bg-primary/60" />
          <span className="relative flex h-5 w-24 items-center justify-center rounded-full bg-primary/[0.07] ring-1 ring-inset ring-primary/15">
            <span className="absolute inset-x-3 h-px bg-gradient-to-r from-primary/20 via-primary/50 to-primary/20" />
            <span className="relative flex size-4 items-center justify-center rounded-full border border-primary/30 bg-background shadow-sm">
              <GripHorizontal
                className="size-2.5 text-primary"
                aria-hidden="true"
              />
            </span>
          </span>
          <span className="size-1.5 rounded-full bg-primary/60" />
        </div>
      )}

      {/* Day names */}
      <div className="grid grid-cols-7 mb-2">
        {dayNames.map((name) => (
          <div
            key={name}
            className="text-[0.75rem] font-normal text-muted-foreground text-center"
          >
            {name}
          </div>
        ))}
      </div>

      {/* Weeks */}
      <div
        key={limitErrorNonce}
        className={cn(
          "space-y-0.5 rounded-xl",
          showLimitError && "range-shake",
        )}
      >
        {weeks.map((week, wi) => (
          <div key={wi} className="grid grid-cols-7">
            {week.map((date, di) => {
              const outside = !isSameMonth(date, displayMonth);
              const todayFlag = isToday(date);
              const { isRangeStart, isRangeMiddle, isRangeEnd, inRange } =
                getRangeInfo(date);
              const singleDay = isSingleDayRange();

              // Check if this cell is at the edge of a row for proper rounding
              const isFirstInRow = di === 0;
              const isLastInRow = di === 6;

              // Check if the adjacent cell in the same week is also in range
              const prevInRange =
                di > 0 &&
                activeRange !== null &&
                isDateInRange(
                  week[di - 1],
                  activeRange.from,
                  activeRange.to,
                );
              const nextInRange =
                di < 6 &&
                activeRange !== null &&
                isDateInRange(
                  week[di + 1],
                  activeRange.from,
                  activeRange.to,
                );

              let cellClass = cn(
                "relative flex size-8 select-none items-center justify-center text-sm transition-colors",
                isDragging ? "cursor-grabbing" : "cursor-crosshair",
              );

              if (mode === "range" && activeRangeTooLong && inRange) {
                cellClass = cn(
                  "relative flex size-8 select-none items-center justify-center text-sm transition-colors",
                  isDragging ? "cursor-grabbing" : "cursor-crosshair",
                  "bg-destructive/10 text-destructive",
                  (isRangeStart || isRangeEnd) &&
                    "z-10 rounded-full bg-destructive text-white",
                );
              } else if (mode === "single") {
                cellClass = cn(
                  cellClass,
                  "rounded-full",
                  outside && "text-muted-foreground opacity-50",
                  todayFlag &&
                    !isSameDate(date, value.from) &&
                    "bg-accent text-accent-foreground font-semibold",
                  isSameDate(date, value.from) &&
                    "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
                  !isSameDate(date, value.from) &&
                    "hover:bg-accent hover:text-accent-foreground",
                );
              } else {
                if (inRange && !singleDay) {
                  // Range styling with connecting backgrounds
                  const isStartEdge = isRangeStart && !isRangeEnd;
                  const isEndEdge = isRangeEnd && !isRangeStart;
                  const isBoth = isRangeStart && isRangeEnd;
                  const isMiddle = isRangeMiddle;

                  if (isBoth) {
                    cellClass = cn(
                      cellClass,
                      "z-10 rounded-full bg-primary text-primary-foreground",
                    );
                  } else if (isStartEdge) {
                    cellClass = cn(
                      cellClass,
                      "z-10 text-primary-foreground",
                      isFirstInRow || !prevInRange
                        ? "rounded-l-full bg-primary"
                        : "bg-primary",
                      "after:absolute after:inset-y-0 after:right-0 after:w-4 after:bg-primary",
                    );
                  } else if (isEndEdge) {
                    cellClass = cn(
                      cellClass,
                      "z-10 text-primary-foreground",
                      isLastInRow || !nextInRange
                        ? "rounded-r-full bg-primary"
                        : "bg-primary",
                      "after:absolute after:inset-y-0 after:left-0 after:w-4 after:bg-primary",
                    );
                  } else if (isMiddle) {
                    cellClass = cn(
                      cellClass,
                      "bg-primary/10 text-foreground",
                      "after:absolute after:inset-y-0 after:left-0 after:w-4 after:bg-primary/10",
                      "after:absolute after:inset-y-0 after:right-0 after:w-4 after:bg-primary/10",
                    );
                  }
                } else if (isRangeStart && isRangeEnd) {
                  // Single day selection in range mode
                  cellClass = cn(
                    cellClass,
                    "z-10 rounded-full bg-primary text-primary-foreground",
                  );
                } else {
                  // Not in range
                  cellClass = cn(
                    cellClass,
                    "rounded-full",
                    outside && "text-muted-foreground opacity-50",
                    todayFlag &&
                      "bg-accent text-accent-foreground font-semibold",
                    "hover:bg-accent hover:text-accent-foreground",
                  );
                }
              }

              return (
                <div
                  key={di}
                  className="relative flex items-center justify-center"
                >
                  <button
                    type="button"
                    tabIndex={-1}
                    className={cellClass}
                    onPointerDown={(e) => {
                      if (e.pointerType === "touch" || e.pointerType === "pen") {
                        e.preventDefault();
                        lastTouchAtRef.current = e.timeStamp;
                      }
                    }}
                    onPointerUp={(e) => {
                      if (e.pointerType === "touch" || e.pointerType === "pen") {
                        e.preventDefault();
                        handleTouchTap(date, e.timeStamp);
                      }
                    }}
                    onMouseDown={(e) => handleDayMouseDown(date, e)}
                    onMouseEnter={(e) => handleDayMouseEnter(date, e)}
                    onMouseUp={(e) => handleDayMouseUp(date, e)}
                  >
                    <span className="relative z-10">{format(date, "d")}</span>
                  </button>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export function DateRangePicker({
  value,
  onChange,
  dayCount = 7,
  mode,
  triggerClassName,
  triggerContent,
}: DateRangePickerProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const isDaily = mode ? mode === "single" : dayCount === 1;

  const handleOpenChange = (nextOpen: boolean) => {
    setIsOpen(nextOpen);
  };

  const formatDisplay = (range: DateRange) => {
    if (!range.from) return "Select date";
    if (isDaily) {
      return format(range.from, "EEEE, MMM d");
    }
    const days = differenceInDays(range.to, range.from) + 1;
    if (days === 1) {
      return `${format(range.from, "MMM d")} (1 day)`;
    }
    return `${format(range.from, "MMM d")} — ${format(range.to, "MMM d")} (${days} days)`;
  };

  const handleSingleDateSelect = (range: DateRange) => {
    if (!range?.from) return;
    onChange({ from: range.from, to: range.from }, 1);
    setIsOpen(false);
  };

  const handleRangeSelect = (range: DateRange) => {
    if (!range?.from) return;
    const from = min([range.from, range.to ?? range.from]);
    const to = max([range.from, range.to ?? range.from]);
    const rawDays = differenceInDays(to, from) + 1;
    const days = Math.min(MAX_RANGE_DAYS, rawDays);
    const clampedTo = days < rawDays ? addDays(from, days - 1) : to;
    onChange({ from, to: clampedTo }, days);
    setIsOpen(false);
  };

  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "justify-center gap-2 text-center font-normal",
            triggerClassName,
          )}
        >
          {triggerContent ?? (
            <>
              <CalendarIcon className="h-4 w-4" />
              {formatDisplay(value)}
              <ChevronDown className="h-4 w-4 opacity-50" />
            </>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="center">
        {isDaily ? (
          <DragCalendar
            value={{ from: value.from, to: value.from }}
            onSelect={handleSingleDateSelect}
            mode="single"
          />
        ) : (
          <DragCalendar
            value={value}
            onSelect={handleRangeSelect}
            mode="range"
            maxDays={MAX_RANGE_DAYS}
          />
        )}
      </PopoverContent>
    </Popover>
  );
}
