"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  Award,
  Dumbbell,
  Flame,
  Plus,
  TrendingDown,
  TrendingUp,
  Trophy,
  UtensilsCrossed,
} from "lucide-react";

import { WeightLogDialog } from "@/components/dashboard/progress/WeightLogDialog";
import { WeightTrendChart } from "@/components/dashboard/progress/WeightTrendChart";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { parseDateKey, toLocalDateKey } from "@/lib/mealDate";
import type { ProgressMilestone, ProgressOverview } from "@/lib/progress";
import { fetchProgressOverview } from "@/lib/progressClient";
import { cn } from "@/lib/utils";

const RANGE_DAYS = 56;

const milestoneIcons: Record<
  ProgressMilestone["id"],
  typeof Flame
> = {
  streak: Flame,
  weight_change: TrendingDown,
  weigh_ins: Trophy,
};

function formatWeight(value: number | null): string {
  return value === null ? "—" : value.toFixed(1);
}

function formatShortDate(dateKey: string): string {
  return parseDateKey(dateKey).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function clampPercent(value: number): number {
  return Math.max(0, Math.min(100, value));
}

function ProgressPageSkeleton() {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden pt-4 lg:gap-3">
      <Skeleton className="h-[230px] shrink-0 rounded-2xl" />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Skeleton className="h-48 rounded-2xl lg:col-span-7" />
        <Skeleton className="h-48 rounded-2xl lg:col-span-5" />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Skeleton className="h-40 rounded-2xl lg:col-span-5" />
        <Skeleton className="h-40 rounded-2xl lg:col-span-7" />
      </div>
    </div>
  );
}

export default function ProgressTrackerPage() {
  const [todayKey] = useState(() => toLocalDateKey(new Date()));
  const [overview, setOverview] = useState<ProgressOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [logOpen, setLogOpen] = useState(false);

  const load = useCallback(
    async (options?: { silent?: boolean }) => {
      if (options?.silent) setRefreshing(true);
      else setLoading(true);
      setError(null);
      try {
        const data = await fetchProgressOverview(todayKey, RANGE_DAYS);
        setOverview(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load progress",
        );
      } finally {
        if (options?.silent) setRefreshing(false);
        else setLoading(false);
      }
    },
    [todayKey],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const header = (
    <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
          Progress
        </h1>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Weight, nutrition, and consistency at a glance
        </p>
      </div>
      <div className="flex items-center gap-2">
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border/70 px-3 py-1 text-[11px] font-medium text-muted-foreground">
          Last 8 weeks
        </span>
        <Button
          type="button"
          size="sm"
          className="h-9 gap-1.5 rounded-full px-3.5"
          onClick={() => setLogOpen(true)}
          disabled={loading}
        >
          <Plus className="size-4" />
          Log weight
        </Button>
      </div>
    </header>
  );

  const shell = (content: ReactNode) => (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      {header}
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overflow-x-hidden overscroll-contain pb-2 pt-4 lg:gap-3 lg:overflow-hidden">
        {content}
      </div>
      <WeightLogDialog
        open={logOpen}
        onOpenChange={setLogOpen}
        onSaved={() => load({ silent: true })}
      />
    </div>
  );

  if (loading) {
    return shell(<ProgressPageSkeleton />);
  }

  if (error && !overview) {
    return shell(
      <div className="rounded-2xl border border-destructive/30 bg-destructive/[0.06] p-5">
        <p className="text-sm font-medium text-destructive">
          Failed to load progress data: {error}
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-3 rounded-full"
          onClick={() => void load()}
        >
          Try again
        </Button>
      </div>,
    );
  }

  if (!overview) return null;

  const { weight, nutrition, consistency, workouts, milestones, entries } =
    overview;
  const hasWeightLogs = weight.logCount > 0;
  const currentWeight = weight.latestWeight ?? weight.profileWeight;
  const weightSource =
    weight.latestWeight !== null
      ? "latest weigh-in"
      : weight.profileWeight !== null
        ? "from profile"
        : null;
  const change = weight.change;
  const changeLabel =
    change === null
      ? weight.logCount > 0
        ? "Log another weigh-in"
        : "No weigh-ins yet"
      : change === 0
        ? "No change since first log"
        : `${change > 0 ? "+" : ""}${change.toFixed(1)} kg since first log`;
  const changeIsGain = change !== null && change > 0;
  const changeHasValue = change !== null && change !== 0;
  const ChangeIcon = changeIsGain ? TrendingUp : TrendingDown;
  const latestLogDate = weight.latestLogDate;

  const caloriePct =
    nutrition.caloriesTarget > 0
      ? Math.round(
          (nutrition.caloriesConsumed / nutrition.caloriesTarget) * 100,
        )
      : 0;

  const macroRows = [
    {
      label: "Protein",
      value: nutrition.macros.protein,
      target: nutrition.targets.protein,
      unit: "g",
      barClass: "bg-sky-500",
    },
    {
      label: "Carbs",
      value: nutrition.macros.carbs,
      target: nutrition.targets.carbs,
      unit: "g",
      barClass: "bg-amber-500",
    },
    {
      label: "Fat",
      value: nutrition.macros.fat,
      target: nutrition.targets.fat,
      unit: "g",
      barClass: "bg-rose-500",
    },
  ];

  const habits = [
    {
      id: "meals",
      label: "Meals eaten",
      value: nutrition.completedMealCount,
      target: Math.max(3, nutrition.mealCount),
      unit: "meals",
      icon: UtensilsCrossed,
      iconClass: "text-primary",
      dotClass: "bg-primary",
    },
    {
      id: "exercise",
      label: "Exercise today",
      value: workouts.todayCompleted,
      target: workouts.todayTotal,
      unit: workouts.todayTotal > 0 ? "exercises" : "rest day",
      icon: Dumbbell,
      iconClass: "text-sky-600 dark:text-sky-400",
      dotClass: "bg-sky-500",
    },
  ];

  const nextMilestone = milestones.find((milestone) => !milestone.earned);
  const earnedCount = milestones.filter((milestone) => milestone.earned).length;

  return shell(
    <>
      {error && (
        <p
          role="alert"
          className="shrink-0 rounded-2xl border border-destructive/30 bg-destructive/[0.07] px-4 py-2.5 text-xs font-medium text-destructive"
        >
          {error}
        </p>
      )}

      {/* Weight journey */}
      <section className="shrink-0 rounded-2xl border border-border/70 bg-card">
        <div className="grid gap-4 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_240px]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  Weight
                </span>
                <span className="font-heading text-3xl font-semibold tracking-tight">
                  {formatWeight(currentWeight)}
                </span>
                <span className="text-sm font-medium text-muted-foreground">
                  kg
                </span>
                {weightSource && (
                  <span className="text-[11px] text-muted-foreground/80">
                    {weightSource}
                  </span>
                )}
              </div>
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium",
                  changeHasValue
                    ? changeIsGain
                      ? "bg-sky-500/10 text-sky-700 dark:text-sky-300"
                      : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {changeHasValue && <ChangeIcon className="size-3.5" />}
                {changeLabel}
              </span>
            </div>

            {hasWeightLogs ? (
              <WeightTrendChart entries={entries} />
            ) : (
              <div className="mt-4 flex min-h-[148px] flex-col items-center justify-center rounded-xl border border-dashed border-border/70 bg-muted/20 px-4 text-center">
                <p className="text-sm font-medium">No weigh-ins yet</p>
                <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                  Log your weight to start seeing your trend over the last 8
                  weeks.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-3 rounded-full"
                  onClick={() => setLogOpen(true)}
                >
                  <Plus className="size-3.5" />
                  Log weight
                </Button>
              </div>
            )}
          </div>

          {/* Weight summary */}
          <div className="flex flex-col justify-between gap-2.5 border-t border-border/60 pt-3 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
            <div className="flex items-baseline justify-between gap-2">
              <p className="truncate font-heading text-base font-semibold tracking-tight">
                {weight.goalLabel ?? "Weight journey"}
              </p>
              <span className="whitespace-nowrap text-[11px] text-muted-foreground">
                Profile {formatWeight(weight.profileWeight)} kg
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Latest weigh-in</span>
                <span className="font-medium tabular-nums">
                  {latestLogDate ? formatShortDate(latestLogDate) : "—"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">8-week range</span>
                <span className="font-medium tabular-nums">
                  {weight.logCount > 0 &&
                  weight.minWeight !== null &&
                  weight.maxWeight !== null
                    ? `${weight.minWeight.toFixed(1)} – ${weight.maxWeight.toFixed(1)} kg`
                    : "—"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Weigh-ins logged</span>
                <span className="font-medium tabular-nums">
                  {weight.logCount}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg bg-muted/40 px-2.5 py-1.5">
              <span className="text-[11px] text-muted-foreground">
                Net change
              </span>
              <span className="text-sm font-semibold tabular-nums">
                {change === null
                  ? "—"
                  : `${change > 0 ? "+" : ""}${change.toFixed(1)} kg`}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Consistency + nutrition */}
      <div className="grid grid-cols-1 gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-12">
        <section className="h-full rounded-2xl border border-border/70 bg-card p-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 items-baseline gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Consistency
              </span>
              <h2 className="truncate font-heading text-lg font-semibold tracking-tight">
                {consistency.activeDays} active{" "}
                {consistency.activeDays === 1 ? "day" : "days"}
              </h2>
              <span className="hidden text-[11px] text-muted-foreground sm:inline">
                last {consistency.totalDays} days
              </span>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
              <Flame className="size-3.5" />
              {consistency.streakDays}-day streak
            </span>
          </div>

          <div className="mt-3 grid gap-4 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
            <div
              className="grid w-fit grid-cols-10 gap-1.5"
              role="img"
              aria-label={`Activity over the last ${consistency.totalDays} days: ${consistency.activeDays} active days and ${consistency.totalDays - consistency.activeDays} rest days`}
            >
              {consistency.days.map((day) => (
                <span
                  key={day.date}
                  title={`${formatShortDate(day.date)}: ${day.active ? "active" : "rest day"}`}
                  className={cn(
                    "size-3 rounded-full",
                    day.active ? "bg-primary/80" : "bg-muted",
                    day.date === todayKey &&
                      "ring-1 ring-primary/40 ring-offset-1 ring-offset-card",
                  )}
                />
              ))}
            </div>

            <div className="border-t border-border/60 pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
              <div className="flex items-baseline justify-between gap-3">
                <span className="flex min-w-0 items-center gap-2 text-sm font-medium">
                  <Dumbbell className="size-4 shrink-0 text-sky-600 dark:text-sky-400" />
                  <span className="truncate">
                    {workouts.planName ?? "No active plan"}
                  </span>
                </span>
                <span className="shrink-0 text-xs font-medium tabular-nums text-muted-foreground">
                  {workouts.total > 0
                    ? `${workouts.completed} of ${workouts.total}`
                    : "—"}
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-sky-500 transition-all duration-500 ease-out"
                  style={{
                    width: `${clampPercent(workouts.progress)}%`,
                  }}
                />
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                <span>
                  {!workouts.planId
                    ? "Set up a plan to track workouts."
                    : workouts.total === 0
                      ? "No exercises in this plan yet."
                      : workouts.remaining === 0
                        ? "All sessions complete."
                        : `${workouts.remaining} session${workouts.remaining === 1 ? "" : "s"} left`}
                </span>
                <Link
                  href="/dashboard/exercise-plans"
                  className="shrink-0 font-semibold text-primary underline-offset-4 hover:underline"
                >
                  {workouts.planId ? "View plan" : "Set up plan"}
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="h-full rounded-2xl border border-border/70 bg-card p-4 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 items-baseline gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Nutrition
              </span>
              <h2 className="truncate font-heading text-lg font-semibold tracking-tight">
                Today&apos;s fuel
              </h2>
            </div>
            <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-medium tabular-nums text-primary">
              {caloriePct}% of goal
            </span>
          </div>

          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="font-heading text-2xl font-semibold tracking-tight">
              {nutrition.caloriesConsumed.toLocaleString()}
            </span>
            <span className="text-xs font-medium text-muted-foreground">
              / {nutrition.caloriesTarget.toLocaleString()} kcal
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
              style={{ width: `${clampPercent(caloriePct)}%` }}
            />
          </div>

          <div className="mt-3 grid grid-cols-3 gap-3 border-t border-border/60 pt-3">
            {macroRows.map((macro) => (
              <div key={macro.label} className="min-w-0">
                <span className="text-[11px] font-medium text-muted-foreground">
                  {macro.label}
                </span>
                <p className="mt-0.5 text-sm font-semibold tabular-nums">
                  {macro.value}
                  <span className="text-[11px] font-normal text-muted-foreground">
                    /{macro.target}
                    {macro.unit}
                  </span>
                </p>
                <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn("h-full rounded-full", macro.barClass)}
                    style={{
                      width: `${clampPercent(
                        macro.target > 0
                          ? Math.round((macro.value / macro.target) * 100)
                          : 0,
                      )}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-muted-foreground">
            {nutrition.mealCount === 0
              ? "Nothing logged today yet."
              : `${nutrition.completedMealCount} of ${nutrition.mealCount} meal ${nutrition.mealCount === 1 ? "entry" : "entries"} eaten today.`}
          </p>
        </section>
      </div>

      {/* Habits + milestones */}
      <div className="grid grid-cols-1 gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-12">
        <section className="h-full rounded-2xl border border-border/70 bg-card p-4 lg:col-span-5">
          <div className="flex items-baseline gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Habits
            </span>
            <h2 className="font-heading text-lg font-semibold tracking-tight">
              Today
            </h2>
          </div>

          <div className="mt-3 divide-y divide-border/60">
            {habits.map((habit) => {
              const Icon = habit.icon;
              const showDots = habit.target > 0;
              return (
                <div key={habit.id} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex min-w-0 items-center gap-2 text-sm font-medium">
                      <Icon className={cn("size-4 shrink-0", habit.iconClass)} />
                      <span className="truncate">{habit.label}</span>
                    </span>
                    <span className="shrink-0 text-xs font-medium tabular-nums text-muted-foreground">
                      {showDots
                        ? `${habit.value} of ${habit.target} ${habit.unit}`
                        : "Rest day"}
                    </span>
                  </div>
                  {showDots ? (
                    <div className="mt-2 flex items-center gap-1.5">
                      {Array.from({ length: habit.target }, (_, index) => (
                        <span
                          key={index}
                          className={cn(
                            "h-1.5 flex-1 rounded-full",
                            index < habit.value ? habit.dotClass : "bg-muted",
                          )}
                        />
                      ))}
                    </div>
                  ) : (
                    <p className="mt-1.5 text-[11px] text-muted-foreground">
                      Nothing scheduled today — enjoy the recovery.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section className="h-full rounded-2xl border border-border/70 bg-card p-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 items-baseline gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Milestones
              </span>
              <h2 className="truncate font-heading text-lg font-semibold tracking-tight">
                {earnedCount > 0 ? `${earnedCount} earned` : "Recently earned"}
              </h2>
            </div>
            <span
              className={cn(
                "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium",
                nextMilestone
                  ? "bg-amber-500/10 text-amber-700 dark:text-amber-300"
                  : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
              )}
            >
              <Award className="size-3" />
              {nextMilestone
                ? `Next: ${nextMilestone.title}`
                : "All milestones earned"}
            </span>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {milestones.map((milestone) => {
              const Icon = milestoneIcons[milestone.id];
              return (
                <div
                  key={milestone.id}
                  className={cn(
                    "min-w-0 rounded-xl border p-2.5",
                    milestone.earned
                      ? "border-emerald-500/30 bg-emerald-500/[0.04]"
                      : "border-border/60",
                  )}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "flex size-7 shrink-0 items-center justify-center rounded-lg bg-muted/60",
                        milestone.earned
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-muted-foreground",
                      )}
                    >
                      <Icon className="size-3.5" />
                    </span>
                    <h3 className="truncate text-xs font-semibold">
                      {milestone.title}
                    </h3>
                    {milestone.earned && (
                      <span className="ml-auto shrink-0 rounded-full bg-emerald-500/10 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700 dark:text-emerald-300">
                        Earned
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-[11px] leading-snug text-muted-foreground">
                    {milestone.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {refreshing && (
        <span className="sr-only" role="status">
          Refreshing progress
        </span>
      )}
    </>,
  );
}
