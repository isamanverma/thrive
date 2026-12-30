"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Plus, TrendingDown, TrendingUp } from "lucide-react";

import { ConsistencyAndNutrition } from "@/components/dashboard/progress/ConsistencyAndNutrition";
import { HabitsAndMilestones } from "@/components/dashboard/progress/HabitsAndMilestones";
import { RecentWeighIns } from "@/components/dashboard/progress/RecentWeighIns";
import { WeightLogDialog } from "@/components/dashboard/progress/WeightLogDialog";
import { WeightTrendChart } from "@/components/dashboard/progress/WeightTrendChart";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import {
  formatShortDate,
  formatWeightKg,
  formatWeightValue,
} from "@/lib/format";
import { toLocalDateKey } from "@/lib/mealDate";
import type { ProgressEntryView, ProgressOverview } from "@/lib/progress";
import {
  fetchProgressOverview,
  peekCachedProgressOverview,
  setCachedProgressOverview,
} from "@/lib/progressClient";
import { cn } from "@/lib/utils";

const RANGE_DAYS = 56;

function upsertEntry(
  overview: ProgressOverview,
  entry: ProgressEntryView,
): ProgressOverview {
  return {
    ...overview,
    entries: [
      ...overview.entries.filter(
        (item) => item.id !== entry.id && item.date !== entry.date,
      ),
      entry,
    ],
  };
}

export default function ProgressTrackerPage() {
  const [todayKey] = useState(() => toLocalDateKey(new Date()));
  const [initialCached] = useState(() =>
    peekCachedProgressOverview(todayKey, RANGE_DAYS),
  );
  const [overview, setOverview] = useState<ProgressOverview | null>(
    initialCached,
  );
  const [loading, setLoading] = useState(initialCached === null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [logOpen, setLogOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<ProgressEntryView | null>(
    null,
  );
  const requestSeqRef = useRef(0);
  const mutationSeqRef = useRef(0);

  const load = useCallback(
    async (options?: { silent?: boolean; force?: boolean }) => {
      const requestId = ++requestSeqRef.current;
      const mutationSeqAtStart = mutationSeqRef.current;
      if (options?.silent) setRefreshing(true);
      else setLoading(true);
      setError(null);
      try {
        const data = await fetchProgressOverview(todayKey, RANGE_DAYS, {
          force: options?.force,
        });
        if (
          requestId !== requestSeqRef.current ||
          mutationSeqAtStart !== mutationSeqRef.current
        ) {
          return;
        }
        setOverview(data);
        setCachedProgressOverview(todayKey, RANGE_DAYS, data);
      } catch (err) {
        if (
          requestId !== requestSeqRef.current ||
          mutationSeqAtStart !== mutationSeqRef.current
        ) {
          return;
        }
        setError(
          err instanceof Error ? err.message : "Failed to load progress",
        );
      } finally {
        if (requestId === requestSeqRef.current) {
          if (options?.silent) setRefreshing(false);
          else setLoading(false);
        }
      }
    },
    [todayKey],
  );

  const patchOverview = useCallback(
    (updater: (current: ProgressOverview) => ProgressOverview) => {
      mutationSeqRef.current += 1;
      setOverview((current) => {
        if (!current) return current;
        const next = updater(current);
        setCachedProgressOverview(todayKey, RANGE_DAYS, next);
        return next;
      });
    },
    [todayKey],
  );

  useEffect(() => {
    if (initialCached) {
      // Paint cached progress instantly; revalidate quietly in the background.
      void load({ silent: true, force: true });
    } else {
      void load({ force: true });
    }
  }, [initialCached, load]);

  const openCreateDialog = useCallback(() => {
    setEditingEntry(null);
    setLogOpen(true);
  }, []);

  const openEditDialog = useCallback((entry: ProgressEntryView) => {
    setEditingEntry(entry);
    setLogOpen(true);
  }, []);

  const handleLogOpenChange = useCallback((nextOpen: boolean) => {
    setLogOpen(nextOpen);
  }, []);

  const refresh = useCallback(
    () => load({ silent: true, force: true }),
    [load],
  );

  const handleEntrySaved = useCallback(
    (entry: ProgressEntryView) => {
      patchOverview((current) => upsertEntry(current, entry));
      void load({ silent: true, force: true });
    },
    [load, patchOverview],
  );

  const handleEntryDeleteStart = useCallback(
    (entry: ProgressEntryView) => {
      patchOverview((current) => ({
        ...current,
        entries: current.entries.filter((item) => item.id !== entry.id),
      }));
    },
    [patchOverview],
  );

  const handleEntryDeleteError = useCallback(
    (entry: ProgressEntryView) => {
      patchOverview((current) => upsertEntry(current, entry));
      void load({ silent: true, force: true });
    },
    [load, patchOverview],
  );

  const header = (
    <PageHeader
      eyebrow="Insights"
      title="Progress"
      subtitle="Weight, nutrition, and consistency at a glance"
      actions={
        <>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border/70 px-3 py-1 text-[11px] font-medium text-muted-foreground">
            Last 8 weeks
          </span>
          <Button
            type="button"
            size="sm"
            className="h-10 gap-1.5 rounded-full px-3.5 sm:h-9"
            onClick={openCreateDialog}
            disabled={loading}
          >
            <Plus className="size-4" />
            Log weight
          </Button>
        </>
      }
    />
  );

  const shell = (content: ReactNode) => (
    <div
      data-skeleton-root="progress"
      className="flex h-full min-h-0 flex-col overflow-hidden"
    >
      {header}
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overflow-x-hidden overscroll-contain pb-2 pt-4 lg:gap-3 lg:overflow-hidden">
        {content}
      </div>
      <WeightLogDialog
        open={logOpen}
        onOpenChange={handleLogOpenChange}
        initialEntry={editingEntry}
        onSaved={handleEntrySaved}
      />
    </div>
  );

  if (loading) {
    return (
      <div className="flex h-full min-h-0 flex-col overflow-hidden">
        <PageSkeleton
          name="progress"
          className="flex h-full min-h-0 flex-1 flex-col"
        />
      </div>
    );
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
          className="mt-3 h-10 rounded-full sm:h-8"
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
  const activities = overview.activities ?? [];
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
                  {formatWeightValue(currentWeight)}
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
                  className="mt-3 h-10 rounded-full px-4 sm:h-8"
                  onClick={openCreateDialog}
                >
                  <Plus className="size-3.5" />
                  Log weight
                </Button>
              </div>
            )}

            <RecentWeighIns
              entries={entries}
              onEdit={openEditDialog}
              onChanged={refresh}
              onDeleteStart={handleEntryDeleteStart}
              onDeleteError={handleEntryDeleteError}
            />
          </div>

          {/* Weight summary */}
          <div className="flex flex-col justify-between gap-2.5 border-t border-border/60 pt-3 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
            <div className="flex items-baseline justify-between gap-2">
              <p className="truncate font-heading text-base font-semibold tracking-tight">
                {weight.goalLabel ?? "Weight journey"}
              </p>
              <span className="whitespace-nowrap text-[11px] text-muted-foreground">
                Profile {formatWeightKg(weight.profileWeight)}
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

      <ConsistencyAndNutrition
        todayKey={todayKey}
        consistency={consistency}
        nutrition={nutrition}
        workouts={workouts}
        activities={activities}
      />

      <HabitsAndMilestones
        nutrition={nutrition}
        workouts={workouts}
        milestones={milestones}
      />

      {refreshing && (
        <span className="sr-only" role="status">
          Refreshing progress
        </span>
      )}
    </>,
  );
}
