"use client";

import { useState } from "react";
import { format } from "date-fns";
import {
  CalendarDays,
  ChevronDown,
  Clock,
  Minus,
  Plus,
} from "lucide-react";

import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useTodayShortcut } from "@/hooks/useTodayShortcut";
import { formatTimeInput } from "@/lib/format";
import { toLocalDateKey } from "@/lib/mealDate";
import { cn } from "@/lib/utils";

interface MealDateTimePickerProps {
  dateKey: string;
  timestamp: string;
  onDateChange?: (dateKey: string) => void;
  onTimeChange?: (time: string) => void;
  disabled?: boolean;
  className?: string;
}

const TIME_PRESETS = [
  { label: "Morning", time: "08:00" },
  { label: "Lunch", time: "12:30" },
  { label: "Snack", time: "16:00" },
  { label: "Dinner", time: "19:30" },
] as const;

function localDateFromKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function timeParts(timestamp: string): { hour24: number; minute: number } {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) {
    return { hour24: 12, minute: 0 };
  }
  return { hour24: date.getHours(), minute: date.getMinutes() };
}

function timeToLabel(hour24: number, minute: number): string {
  return format(new Date(2000, 0, 1, hour24, minute), "h:mm a");
}

export function MealDateTimePicker({
  dateKey,
  timestamp,
  onDateChange,
  onTimeChange,
  disabled = false,
  className,
}: MealDateTimePickerProps) {
  const [dateOpen, setDateOpen] = useState(false);
  const [timeOpen, setTimeOpen] = useState(false);

  useTodayShortcut(
    () => {
      onDateChange?.(toLocalDateKey(new Date()));
      setDateOpen(false);
    },
    { enabled: !disabled && Boolean(onDateChange), allowInModal: true },
  );

  const selectedDate = localDateFromKey(dateKey);
  const isToday = dateKey === toLocalDateKey(new Date());
  const weekday = format(selectedDate, "EEE,");
  const shortDate = format(selectedDate, "MMM d");
  const dateLabel = `${isToday ? "Today · " : ""}${weekday} ${shortDate}`;

  const parts = timeParts(timestamp);
  const period: "AM" | "PM" = parts.hour24 >= 12 ? "PM" : "AM";
  const hour12 = parts.hour24 % 12 || 12;

  const setTime = (hour12Value: number, minute: number, nextPeriod: "AM" | "PM") => {
    const normalizedHour12 = ((hour12Value - 1 + 12) % 12) + 1;
    const hour24 =
      (normalizedHour12 % 12) + (nextPeriod === "PM" ? 12 : 0);
    const normalizedMinute = ((Math.round(minute / 5) * 5) % 60 + 60) % 60;
    onTimeChange?.(`${pad2(hour24)}:${pad2(normalizedMinute)}`);
  };

  return (
    <div className={cn("flex flex-wrap items-center gap-1 sm:gap-1.5", className)}>
      <Popover
        open={dateOpen}
        onOpenChange={(open) => {
          if (!disabled) setDateOpen(open);
        }}
      >
        <PopoverTrigger asChild>
          <button
            type="button"
            disabled={disabled || !onDateChange}
            aria-label={`Meal date: ${dateLabel}`}
            className="inline-flex h-8 items-center gap-1 rounded-full border border-border/70 bg-background px-1.5 text-[11px] font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-60 sm:gap-1.5 sm:px-2.5"
          >
            <CalendarDays className="size-3.5 text-muted-foreground" aria-hidden="true" />
            <span>
              {isToday ? "Today · " : ""}
              <span className="hidden sm:inline">{weekday} </span>
              {shortDate}
            </span>
            <ChevronDown className="size-3 text-muted-foreground" aria-hidden="true" />
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto p-0">
          <Calendar
            mode="single"
            selected={selectedDate}
            defaultMonth={selectedDate}
            onSelect={(nextDate) => {
              if (!nextDate) return;
              onDateChange?.(toLocalDateKey(nextDate));
              setDateOpen(false);
            }}
            className="p-2"
          />
        </PopoverContent>
      </Popover>

      <Popover
        open={timeOpen}
        onOpenChange={(open) => {
          if (!disabled) setTimeOpen(open);
        }}
      >
        <PopoverTrigger asChild>
          <button
            type="button"
            disabled={disabled || !onTimeChange}
            aria-label={`Meal time: ${timeToLabel(parts.hour24, parts.minute)}`}
            className="inline-flex h-8 items-center gap-1 rounded-full border border-border/70 bg-background px-1.5 text-[11px] font-semibold tabular-nums text-foreground transition-colors hover:border-primary/40 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-60 sm:gap-1.5 sm:px-2.5"
          >
            <Clock className="size-3.5 text-muted-foreground" aria-hidden="true" />
            {timeToLabel(parts.hour24, parts.minute)}
            <ChevronDown className="size-3 text-muted-foreground" aria-hidden="true" />
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-80 p-3">
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-1.5">
              {TIME_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    onTimeChange?.(preset.time);
                    setTimeOpen(false);
                  }}
                  className={cn(
                    "rounded-xl border border-border/70 px-2.5 py-1.5 text-left text-[11px] font-medium transition-colors hover:border-primary/40 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                    formatTimeInput(timestamp) === preset.time &&
                      "border-primary/50 bg-primary/10 text-primary",
                  )}
                >
                  <span className="block">{preset.label}</span>
                  <span className="text-[10px] font-normal tabular-nums text-muted-foreground">
                    {timeToLabel(
                      Number(preset.time.slice(0, 2)),
                      Number(preset.time.slice(3, 5)),
                    )}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-1 rounded-2xl bg-muted/50 p-2">
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  aria-label="Decrease hour"
                  onClick={() => setTime(hour12 - 1, parts.minute, period)}
                  className="flex size-7 items-center justify-center rounded-full bg-background text-muted-foreground shadow-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                >
                  <Minus className="size-3" aria-hidden="true" />
                </button>
                <span className="w-7 text-center text-sm font-semibold tabular-nums">
                  {hour12}
                </span>
                <button
                  type="button"
                  aria-label="Increase hour"
                  onClick={() => setTime(hour12 + 1, parts.minute, period)}
                  className="flex size-7 items-center justify-center rounded-full bg-background text-muted-foreground shadow-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                >
                  <Plus className="size-3" aria-hidden="true" />
                </button>
              </div>

              <span className="text-sm font-semibold text-muted-foreground">:</span>

              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  aria-label="Decrease minutes"
                  onClick={() => setTime(hour12, parts.minute - 5, period)}
                  className="flex size-7 items-center justify-center rounded-full bg-background text-muted-foreground shadow-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                >
                  <Minus className="size-3" aria-hidden="true" />
                </button>
                <span className="w-8 text-center text-sm font-semibold tabular-nums">
                  {pad2(parts.minute)}
                </span>
                <button
                  type="button"
                  aria-label="Increase minutes"
                  onClick={() => setTime(hour12, parts.minute + 5, period)}
                  className="flex size-7 items-center justify-center rounded-full bg-background text-muted-foreground shadow-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                >
                  <Plus className="size-3" aria-hidden="true" />
                </button>
              </div>

              <div
                role="group"
                aria-label="AM or PM"
                className="inline-flex rounded-full bg-background p-0.5 shadow-sm ring-1 ring-border/60"
              >
                {(["AM", "PM"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={period === option}
                    onClick={() => setTime(hour12, parts.minute, option)}
                    className={cn(
                      "rounded-full px-2 py-1 text-[10px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                      period === option
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
