"use client";

import {
  Calendar as CalendarIcon,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { format } from "date-fns";
import { motion, useReducedMotion } from "motion/react";

import { DesktopHeaderNotifications } from "@/components/dashboard/HeaderNotifications";
import { Button } from "@/components/ui/button";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTodayShortcut } from "@/hooks/useTodayShortcut";
import type { ExercisePlanView } from "@/lib/exercisePlans";
import { toLocalDateKey } from "@/lib/mealDate";
import { cn } from "@/lib/utils";

export type ExerciseViewMode = "day" | "week";

export interface ExercisePlansHeaderProps {
  plan: ExercisePlanView | null;
  plans: ExercisePlanView[];
  viewMode: ExerciseViewMode;
  currentDate: Date;
  weekStart: Date;
  weekEnd: Date;
  todayKey: string;
  busy?: boolean;
  onViewModeChange: (mode: ExerciseViewMode) => void;
  onNavigate: (direction: "prev" | "next" | "today" | "date", date?: Date) => void;
  onSelectPlan: (plan: ExercisePlanView) => void;
  onNewPlan: () => void;
  onEditPlan: () => void;
  onToggleCompleted: () => void;
  onDeletePlan: () => void;
}

export function ExercisePlansHeader({
  plan,
  plans,
  viewMode,
  currentDate,
  weekStart,
  weekEnd,
  todayKey,
  busy = false,
  onViewModeChange,
  onNavigate,
  onSelectPlan,
  onNewPlan,
  onEditPlan,
  onToggleCompleted,
  onDeletePlan,
}: ExercisePlansHeaderProps) {
  const prefersReducedMotion = useReducedMotion();
  useTodayShortcut(() => onNavigate("today"));

  if (!plan) {
    return (
      <div className="mb-2.5 flex shrink-0 items-center justify-end border-b border-border/60 pb-3">
        <h1 className="sr-only">Exercise Plans</h1>
        <DesktopHeaderNotifications />
      </div>
    );
  }

  const isDay = viewMode === "day";
  const todayIncluded = isDay
    ? toLocalDateKey(currentDate) === todayKey
    : todayKey >= toLocalDateKey(weekStart) &&
      todayKey <= toLocalDateKey(weekEnd);

  const handleRangeChange = (range: { from: Date; to: Date }) => {
    onNavigate("date", range.from);
  };

  const toggleTransition = prefersReducedMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 420, damping: 34 };

  const dateTriggerContent = (
    <>
      <CalendarIcon className="h-4 w-4" aria-hidden="true" />
      {isDay
        ? format(currentDate, "EEE, MMM d")
        : `${format(weekStart, "MMM d")} – ${format(weekEnd, "MMM d")}`}
      <ChevronDown className="h-4 w-4 opacity-50" aria-hidden="true" />
    </>
  );

  return (
    <div className="mb-2.5 grid shrink-0 grid-cols-1 items-center gap-2.5 border-b border-border/60 pb-3 xl:grid-cols-[1fr_auto_1fr]">
      <h1 className="sr-only">Exercise Plans — {plan.name}</h1>

      {/* Center: date / week picker */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 xl:col-start-2 xl:row-start-1">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onNavigate("prev")}
          className="size-10 shrink-0 rounded-full text-muted-foreground hover:bg-muted/60 hover:text-foreground sm:size-9"
        >
          <ChevronLeft className="size-4" />
          <span className="sr-only">
            {isDay ? "Previous day" : "Previous week"}
          </span>
        </Button>
        <DateRangePicker
          value={{ from: currentDate, to: currentDate }}
          onChange={handleRangeChange}
          mode="single"
          triggerClassName="h-9 w-[200px] shrink-0 justify-center sm:w-[220px]"
          triggerContent={dateTriggerContent}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onNavigate("next")}
          className="size-10 shrink-0 rounded-full text-muted-foreground hover:bg-muted/60 hover:text-foreground sm:size-9"
        >
          <ChevronRight className="size-4" />
          <span className="sr-only">
            {isDay ? "Next day" : "Next week"}
          </span>
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onNavigate("today")}
          aria-hidden={todayIncluded || undefined}
          aria-keyshortcuts="T"
          tabIndex={todayIncluded ? -1 : undefined}
          className={cn(
            "h-9 rounded-full px-3 text-xs font-semibold text-primary hover:bg-primary/10 hover:text-primary",
            todayIncluded && "invisible pointer-events-none",
          )}
        >
          Today
        </Button>
      </div>

      {/* Left + right controls */}
      <div className="flex flex-wrap items-center justify-center gap-2 xl:contents">
        <div className="flex flex-wrap items-center justify-center gap-2 xl:col-start-1 xl:row-start-1 xl:justify-self-start">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                disabled={busy}
                aria-label={`Switch plan — current plan ${plan.name}`}
                className="inline-flex h-9 max-w-[200px] shrink-0 items-center gap-1.5 rounded-full border border-border/70 bg-background px-3 text-xs font-semibold shadow-sm transition-colors hover:border-primary/45 hover:bg-primary/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98] disabled:opacity-50"
              >
                <Dumbbell
                  className="size-3.5 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span className="truncate">{plan.name}</span>
                <ChevronDown
                  className="size-3.5 shrink-0 opacity-60"
                  aria-hidden="true"
                />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-72">
              <DropdownMenuLabel className="text-[11px] font-medium text-muted-foreground">
                Your plans
              </DropdownMenuLabel>
              {plans.map((item) => {
                const selected = item.id === plan.id;
                return (
                  <DropdownMenuItem
                    key={item.id}
                    onSelect={() => onSelectPlan(item)}
                    className="items-start gap-2 py-2"
                  >
                    <span
                      className={cn(
                        "mt-1 flex size-4 shrink-0 items-center justify-center",
                        !selected && "opacity-0",
                      )}
                      aria-hidden="true"
                    >
                      <Check className="size-3.5 text-primary" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-sm font-medium">
                          {item.name}
                        </span>
                        {item.completed && (
                          <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                            Completed
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                        {item.focus} · {item.difficulty} ·{" "}
                        {item.durationMinutes} min
                      </span>
                    </span>
                  </DropdownMenuItem>
                );
              })}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                disabled={busy}
                onSelect={onToggleCompleted}
                className="text-xs"
              >
                {plan.completed ? (
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                ) : (
                  <Check className="size-3.5" aria-hidden="true" />
                )}
                {plan.completed ? "Reopen plan" : "Mark plan complete"}
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={busy}
                onSelect={onDeletePlan}
                className="text-xs text-destructive focus:text-destructive"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
                Delete plan
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <button
            type="button"
            role="switch"
            aria-checked={!isDay}
            aria-label={
              isDay
                ? "Day view. Switch to Week view"
                : "Week view. Switch to Day view"
            }
            title="Switch between the single-day session and the weekly plan board"
            onClick={() => onViewModeChange(isDay ? "week" : "day")}
            className="inline-flex h-9 shrink-0 items-center gap-2 rounded-full border border-border/70 bg-background px-2.5 text-xs font-semibold shadow-sm transition-colors hover:border-primary/45 hover:bg-primary/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98]"
          >
            <span
              className={cn(
                "transition-colors",
                isDay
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
                !isDay ? "bg-primary" : "bg-muted-foreground/30",
              )}
            >
              <motion.span
                className="absolute left-0 top-0.5 size-4 rounded-full bg-background shadow-sm"
                animate={{ x: !isDay ? 18 : 2 }}
                transition={toggleTransition}
              />
            </span>
            <span
              className={cn(
                "transition-colors",
                !isDay
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              Week
            </span>
          </button>
        </div>

        <div className="flex items-center justify-center gap-2 xl:col-start-3 xl:row-start-1 xl:justify-self-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onNewPlan}
            disabled={busy}
            className="h-9 gap-1.5 rounded-full px-3 text-xs font-semibold"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            New plan
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={onEditPlan}
            disabled={busy}
            className="h-9 gap-1.5 rounded-full px-3.5 text-xs font-semibold"
          >
            <Pencil className="size-3.5" aria-hidden="true" />
            Edit plan
          </Button>
          <DesktopHeaderNotifications />
        </div>
      </div>
    </div>
  );
}
