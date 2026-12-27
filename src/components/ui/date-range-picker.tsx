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
import { Calendar as CalendarIcon, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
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

interface DragCalendarProps {
  value: DateRange;
  onSelect: (range: DateRange) => void;
  mode: "single" | "range";
}

function DragCalendar({ value, onSelect, mode }: DragCalendarProps) {
  const [displayMonth, setDisplayMonth] = React.useState(
    () => new Date(value.from),
  );
  const [dragStart, setDragStart] = React.useState<Date | null>(null);
  const [dragHover, setDragHover] = React.useState<Date | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [tapStart, setTapStart] = React.useState<Date | null>(null);
  const lastTouchAtRef = React.useRef(-1_000_000);

  const onSelectRef = React.useRef(onSelect);
  React.useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  React.useEffect(() => {
    if (!isSameMonth(displayMonth, value.from)) {
      setDisplayMonth(new Date(value.from));
    }
  }, [value.from, displayMonth]);

  React.useEffect(() => {
    if (!isDragging) return;

    const handleGlobalMouseUp = () => {
      if (dragStart && dragHover) {
        const from = min([dragStart, dragHover]);
        const to = max([dragStart, dragHover]);
        onSelectRef.current({ from, to });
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
      const from = min([dragStart, date]);
      const to = max([dragStart, date]);
      onSelect({ from, to });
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

    const from = min([tapStart, date]);
    const to = max([tapStart, date]);
    setTapStart(null);
    onSelect({ from, to });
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
    <div className="p-3 w-[280px]" style={{ userSelect: "none" }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <button
          type="button"
          onClick={() => setDisplayMonth(addMonths(displayMonth, -1))}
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
      <div className="space-y-0.5">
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
                "relative flex items-center justify-center w-8 h-8 text-sm transition-colors",
                "cursor-pointer",
              );

              if (mode === "single") {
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
  const [rangeDraft, setRangeDraft] = React.useState<DateRange>(value);
  const isDaily = mode ? mode === "single" : dayCount === 1;

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) setRangeDraft(value);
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
    const days = Math.min(7, rawDays);
    const clampedTo = days < rawDays ? addDays(from, days - 1) : to;
    onChange({ from, to: clampedTo }, days);
    setIsOpen(false);
  };

  const parseDateInput = (raw: string): Date | null => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
    if (!match) return null;
    const parsed = new Date(
      Number(match[1]),
      Number(match[2]) - 1,
      Number(match[3]),
    );
    return Number.isNaN(parsed.getTime()) ? null : parsed;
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
        <div className="flex flex-col">
          {!isDaily && (
            <div className="space-y-2 border-b px-3 py-2.5">
              <span className="block text-xs font-medium text-muted-foreground">
                Pick a start and end date, drag on the calendar, or type both
                dates (up to 7 days)
              </span>
              <div className="grid grid-cols-2 gap-2">
                <label className="min-w-0">
                  <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Start
                  </span>
                  <input
                    type="date"
                    aria-label="Start date"
                    value={format(rangeDraft.from, "yyyy-MM-dd")}
                    onChange={(event) => {
                      const parsed = parseDateInput(event.target.value);
                      if (!parsed) return;
                      setRangeDraft((prev) => ({ ...prev, from: parsed }));
                    }}
                    className="h-9 w-full rounded-lg border border-input bg-background px-2 text-xs font-medium outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                  />
                </label>
                <label className="min-w-0">
                  <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    End
                  </span>
                  <input
                    type="date"
                    aria-label="End date"
                    value={format(rangeDraft.to, "yyyy-MM-dd")}
                    onChange={(event) => {
                      const parsed = parseDateInput(event.target.value);
                      if (!parsed) return;
                      setRangeDraft((prev) => ({ ...prev, to: parsed }));
                    }}
                    className="h-9 w-full rounded-lg border border-input bg-background px-2 text-xs font-medium outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                  />
                </label>
              </div>
            </div>
          )}

          {isDaily ? (
            <DragCalendar
              value={{ from: rangeDraft.from, to: rangeDraft.from }}
              onSelect={handleSingleDateSelect}
              mode="single"
            />
          ) : (
            <DragCalendar
              value={rangeDraft}
              onSelect={(range) => {
                if (!range?.from) return;
                const from = min([range.from, range.to ?? range.from]);
                const to = max([range.from, range.to ?? range.from]);
                setRangeDraft({ from, to });
              }}
              mode="range"
            />
          )}

          {!isDaily && (
            <div className="border-t p-2.5">
              <Button
                type="button"
                size="sm"
                onClick={() => handleRangeSelect(rangeDraft)}
                className="h-9 w-full rounded-full text-xs font-semibold"
              >
                Apply dates
              </Button>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
