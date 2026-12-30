"use client";

import {
  Activity,
  Calendar as CalendarIcon,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  FileJson,
  ListPlus,
  Pencil,
  Plus,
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTodayShortcut } from "@/hooks/useTodayShortcut";
import { toLocalDateKey } from "@/lib/mealDate";
import { cn } from "@/lib/utils";

export type ExerciseViewMode = "day" | "week";

export interface ExercisePlansHeaderProps {
  plansCount: number;
  viewMode: ExerciseViewMode;
  currentDate: Date;
  weekStart: Date;
  weekEnd: Date;
  todayKey: string;
  onViewModeChange: (mode: ExerciseViewMode) => void;
  onNavigate: (direction: "prev" | "next" | "today" | "date", date?: Date) => void;
  onAddExercise: () => void;
  onLogActivity?: () => void;
  onNewPlan: () => void;
  onEditPlans: () => void;
  onImport: () => void;
  importDisabled?: boolean;
}

export function ExercisePlansHeader({
  plansCount,
  viewMode,
  currentDate,
  weekStart,
  weekEnd,
  todayKey,
  onViewModeChange,
  onNavigate,
  onAddExercise,
  onLogActivity,
  onNewPlan,
  onEditPlans,
  onImport,
  importDisabled = false,
}: ExercisePlansHeaderProps) {
  const prefersReducedMotion = useReducedMotion();
  useTodayShortcut(() => onNavigate("today"));

  if (plansCount === 0) {
    return (
      <div className="mb-2.5 flex shrink-0 items-center justify-end gap-2 border-b border-border/60 pb-3">
        <h1 className="sr-only">Exercise Plans</h1>
        {onLogActivity && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onLogActivity}
            className="h-9 gap-1.5 rounded-full px-3 text-xs font-semibold"
          >
            <Activity className="size-3.5" aria-hidden="true" />
            Log activity
          </Button>
        )}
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
        <DesktopHeaderNotifications />
      </div>
    );
  }

  const isDay = viewMode === "day";
  const todayIncluded = isDay
    ? toLocalDateKey(currentDate) === todayKey
    : todayKey >= toLocalDateKey(weekStart) &&
      todayKey <= toLocalDateKey(weekEnd);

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
      <h1 className="sr-only">Exercise Plans</h1>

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
          onChange={(range) => onNavigate("date", range.from)}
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
          <button
            type="button"
            role="switch"
            aria-checked={!isDay}
            aria-keyshortcuts="D W"
            aria-label={
              isDay
                ? "Day view. Switch to Week view"
                : "Week view. Switch to Day view"
            }
            title="Switch between the single-day session and the weekly plan board (D / W)"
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

        <div className="flex flex-wrap items-center justify-center gap-2 xl:col-start-3 xl:row-start-1 xl:justify-self-end">
          <div className="inline-flex h-9 shrink-0 items-stretch overflow-hidden rounded-full border border-border/70 bg-background shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            {onLogActivity && (
              <>
                <button
                  type="button"
                  onClick={onLogActivity}
                  className="inline-flex items-center gap-1.5 bg-primary/[0.08] px-3 text-xs font-semibold text-primary transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/40"
                >
                  <Activity className="size-3.5" aria-hidden="true" />
                  Log activity
                </button>
                <span
                  aria-hidden="true"
                  className="my-2 w-px shrink-0 self-center bg-border"
                />
              </>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  title="Add an exercise or create a new plan"
                  className="inline-flex items-center gap-1 px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/40"
                >
                  <Plus className="size-3.5" aria-hidden="true" />
                  Add
                  <ChevronDown
                    className="size-3 shrink-0 translate-y-px opacity-60"
                    aria-hidden="true"
                  />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-44">
                <DropdownMenuItem onSelect={onAddExercise}>
                  <Dumbbell className="size-3.5" aria-hidden="true" />
                  Add exercise
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={onNewPlan}>
                  <ListPlus className="size-3.5" aria-hidden="true" />
                  New plan
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <Button
            type="button"
            size="sm"
            onClick={onEditPlans}
            className="h-9 gap-1.5 rounded-full px-3.5 text-xs font-semibold"
          >
            <Pencil className="size-3.5" aria-hidden="true" />
            Manage plans
          </Button>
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
            <DesktopHeaderNotifications />
        </div>
      </div>
    </div>
  );
}
