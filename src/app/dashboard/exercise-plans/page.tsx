"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import { ExerciseDayView } from "@/components/dashboard/exercise-plans/ExerciseDayView";
import { ExerciseDetailSheet } from "@/components/dashboard/exercise-plans/ExerciseDetailSheet";
import { ExercisePlanFormModal } from "@/components/dashboard/exercise-plans/ExercisePlanFormModal";
import { ExercisePlanManagerModal } from "@/components/dashboard/exercise-plans/ExercisePlanManagerModal";
import { ExercisePlanSummary } from "@/components/dashboard/exercise-plans/ExercisePlanSummary";
import { ExercisePlansEmptyState } from "@/components/dashboard/exercise-plans/ExercisePlansEmptyState";
import {
  ExercisePlansHeader,
  type ExerciseViewMode,
} from "@/components/dashboard/exercise-plans/ExercisePlansHeader";
import { ExerciseStatsStrip } from "@/components/dashboard/exercise-plans/ExerciseStatsStrip";
import { ExerciseWeekBoard } from "@/components/dashboard/exercise-plans/ExerciseWeekBoard";
import { computeExerciseWeekStats } from "@/components/dashboard/exercise-plans/exerciseWeekStats";
import { useExercisePlansData } from "@/components/dashboard/exercise-plans/hooks/useExercisePlansData";
import type { ExercisePlanView } from "@/components/dashboard/exercise-plans/types";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { usePlanViewShortcuts } from "@/hooks/usePlanViewShortcuts";
import {
  exerciseWeekKeys,
  type ExercisePlanDraft,
  type ExercisePlanItemView,
} from "@/lib/exercisePlans";
import {
  STARTER_PLAN_TEMPLATES,
  type ExercisePlanTemplate,
} from "@/lib/exercisePlanTemplates";
import { fetchExerciseDetail } from "@/lib/exerciseCatalogClient";
import type { ExerciseSummary } from "@/lib/exerciseTypes";
import { logger } from "@/lib/logger";
import { isDateKey, toLocalDateKey } from "@/lib/mealDate";

function startOfToday(): Date {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
}

function localDateFromKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
}

interface ExerciseDeepLink {
  date: Date;
  exerciseId: string | null;
  fromDashboard: boolean;
}

function readExerciseDeepLink(): ExerciseDeepLink {
  if (typeof window === "undefined") {
    return { date: startOfToday(), exerciseId: null, fromDashboard: false };
  }
  const params = new URLSearchParams(window.location.search);
  const dateParam = params.get("date");
  return {
    date:
      dateParam && isDateKey(dateParam)
        ? localDateFromKey(dateParam)
        : startOfToday(),
    exerciseId: params.get("exercise"),
    fromDashboard: params.get("from") === "dashboard",
  };
}

export default function ExercisePlansPage() {
  const router = useRouter();
  const [todayKey] = useState(() => toLocalDateKey(new Date()));
  const [deepLink] = useState(readExerciseDeepLink);
  const [currentDate, setCurrentDate] = useState(() => deepLink.date);
  const [viewMode, setViewMode] = useState<ExerciseViewMode>("day");

  const currentDateKey = useMemo(() => toLocalDateKey(currentDate), [currentDate]);
  const week = useMemo(() => exerciseWeekKeys(currentDateKey), [currentDateKey]);
  const weekStart = useMemo(
    () => localDateFromKey(week.weekStartKey),
    [week.weekStartKey],
  );
  const weekEnd = useMemo(
    () => localDateFromKey(week.weekEndKey),
    [week.weekEndKey],
  );
  const dayOfWeekIndex = Math.max(0, week.dateKeys.indexOf(currentDateKey));

  const {
    plans,
    isLoading,
    isRefreshing,
    error,
    refresh,
    createPlan,
    createFromTemplate,
    updatePlan,
    deletePlan,
    toggleItem,
    markCompleted,
    moveItem,
    busyPlanId,
    busyItemId,
    clearError,
  } = useExercisePlansData(week.weekStartKey);

  const [selectedExercise, setSelectedExercise] = useState<ExerciseSummary | null>(null);
  const [deepLinkFromDashboard, setDeepLinkFromDashboard] = useState(
    () => deepLink.fromDashboard,
  );
  const [pendingDeepLinkId, setPendingDeepLinkId] = useState<string | null>(
    () => deepLink.exerciseId,
  );
  const [formOpen, setFormOpen] = useState(false);
  const [formInitialMode, setFormInitialMode] = useState<"chooser" | "builder">("chooser");
  const [editingPlan, setEditingPlan] = useState<ExercisePlanView | null>(null);
  const [managerOpen, setManagerOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  // Deep link from dashboard exercise cards:
  // /dashboard/exercise-plans?exercise=<catalogId>&from=dashboard&date=YYYY-MM-DD
  useEffect(() => {
    if (!pendingDeepLinkId) return;
    let active = true;
    fetchExerciseDetail(pendingDeepLinkId)
      .then((detail) => {
        if (!active) return;
        setSelectedExercise(detail);
        setPendingDeepLinkId(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        logger.warn("exercise-plans", "Failed to load deep-linked exercise", err);
        setPendingDeepLinkId(null);
        setDeepLinkFromDashboard(false);
        toast.error("Couldn't open that exercise.");
        const url = new URL(window.location.href);
        url.searchParams.delete("exercise");
        url.searchParams.delete("from");
        window.history.replaceState(
          null,
          "",
          `${url.pathname}${url.search}${url.hash}`,
        );
      });
    return () => {
      active = false;
    };
  }, [pendingDeepLinkId]);

  const closeExerciseDetail = useCallback(() => {
    setSelectedExercise(null);
    if (deepLinkFromDashboard) {
      setDeepLinkFromDashboard(false);
      router.back();
      return;
    }
    const url = new URL(window.location.href);
    if (url.searchParams.has("exercise")) {
      url.searchParams.delete("exercise");
      url.searchParams.delete("from");
      window.history.replaceState(
        null,
        "",
        `${url.pathname}${url.search}${url.hash}`,
      );
    }
  }, [deepLinkFromDashboard, router]);

  const handleExerciseSheetOpenChange = (open: boolean) => {
    if (!open) closeExerciseDetail();
  };

  const allItems = useMemo(
    () => plans.flatMap((plan) => plan.items),
    [plans],
  );
  const planNames = useMemo(
    () =>
      plans.length > 1
        ? Object.fromEntries(plans.map((plan) => [plan.id, plan.name]))
        : undefined,
    [plans],
  );
  const schedulePlan = useMemo<ExercisePlanView | null>(() => {
    if (plans.length === 0) return null;
    return {
      ...plans[0],
      id: "__all__",
      name: "All plans",
      items: allItems,
    };
  }, [allItems, plans]);
  const weekStats = useMemo(
    () =>
      schedulePlan
        ? computeExerciseWeekStats(schedulePlan, week.dateKeys)
        : null,
    [schedulePlan, week.dateKeys],
  );

  const goToToday = useCallback(() => {
    setCurrentDate(startOfToday());
  }, []);

  const handleNavigate = useCallback(
    (direction: "prev" | "next" | "today" | "date", date?: Date) => {
      if (direction === "today") {
        goToToday();
        return;
      }
      if (direction === "date" && date) {
        const next = new Date(date);
        next.setHours(0, 0, 0, 0);
        setCurrentDate(next);
        return;
      }
      if (direction !== "prev" && direction !== "next") return;
      const days = viewMode === "week" ? 7 : 1;
      const sign = direction === "next" ? 1 : -1;
      setCurrentDate((previous) => {
        const next = new Date(previous);
        next.setDate(next.getDate() + sign * days);
        return next;
      });
    },
    [goToToday, viewMode],
  );

  usePlanViewShortcuts({
    enabled: !isLoading,
    onViewChange: setViewMode,
  });

  const openCreate = (mode: "chooser" | "builder" = "chooser") => {
    setEditingPlan(null);
    setFormInitialMode(mode);
    setFormOpen(true);
  };

  const openEdit = (target: ExercisePlanView) => {
    setEditingPlan(target);
    setFormOpen(true);
  };

  const handleFormOpenChange = (open: boolean) => {
    setFormOpen(open);
    if (!open) setEditingPlan(null);
  };

  const handleToggleItem = (
    planId: string,
    itemId: string,
    completed: boolean,
    dateKey: string,
  ) => {
    void toggleItem(planId, itemId, completed, dateKey)
      .then((ok) => {
        if (!ok) toast.error("Couldn't update that exercise. Try again.");
      })
      .catch((err) => {
        logger.warn("exercise-plans", "Failed to toggle exercise item", err);
        toast.error("Couldn't update that exercise. Try again.");
      });
  };

  const handleMoveItem = (
    item: ExercisePlanItemView,
    targetDayOfWeek: number,
    targetIndex: number,
  ) => {
    void moveItem(item.id, targetDayOfWeek, targetIndex).then((ok) => {
      if (!ok) toast.error("Couldn't move that exercise. Try again.");
    });
  };

  const handleToggleCompleted = (target: ExercisePlanView) => {
    void markCompleted(target.id, !target.completed)
      .then((ok) => {
        if (ok) {
          toast.success(target.completed ? "Plan reopened" : "Plan marked complete");
        }
      })
      .catch((err) => {
        logger.warn("exercise-plans", "Failed to update plan completion", err);
        toast.error("Couldn't update the plan. Try again.");
      });
  };

  const confirmDelete = () => {
    const targetId = deleteTargetId;
    if (!targetId) return;
    setDeleteTargetId(null);
    void deletePlan(targetId)
      .then((ok) => {
        if (ok) {
          toast.success("Exercise plan deleted");
        } else {
          toast.error("Couldn't delete that plan. Try again.");
        }
      })
      .catch((err) => {
        logger.warn("exercise-plans", "Failed to delete plan", err);
        toast.error("Couldn't delete that plan. Try again.");
      });
  };

  const handleCreateFromTemplate = async (
    template: ExercisePlanTemplate,
  ): Promise<ExercisePlanView | null> => {
    try {
      const created = await createFromTemplate(template);
      if (created) {
        goToToday();
        toast.success(`${template.name} created`);
      } else {
        toast.error(`Couldn't create ${template.name}. Try again.`);
      }
      return created;
    } catch (err) {
      logger.warn("exercise-plans", "Failed to create plan from template", err);
      toast.error(`Couldn't create ${template.name}. Try again.`);
      return null;
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-full min-h-0 w-full max-w-none flex-col overflow-hidden bg-background">
        <PageSkeleton
          name="exercise-plans"
          className="flex h-full min-h-0 flex-1 flex-col"
        />
      </div>
    );
  }

  return (
    <div
      data-skeleton-root="exercise-plans"
      className="flex h-full min-h-0 w-full max-w-none flex-col overflow-hidden bg-background"
    >
      <ExercisePlansHeader
        plansCount={plans.length}
        viewMode={viewMode}
        currentDate={currentDate}
        weekStart={weekStart}
        weekEnd={weekEnd}
        todayKey={todayKey}
        onViewModeChange={setViewMode}
        onNavigate={handleNavigate}
        onNewPlan={() => openCreate("chooser")}
        onEditPlans={() => setManagerOpen(true)}
      />

      {error && plans.length > 0 && (
        <div
          role="alert"
          className="mb-2.5 flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-xl border border-destructive/25 bg-destructive/[0.05] px-4 py-2.5 text-xs font-medium text-destructive"
        >
          <div className="flex min-w-0 items-center gap-2">
            <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="min-w-0 break-words">{error}</span>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="xs"
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={() => void refresh()}
            >
              Retry
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={clearError}
            >
              Dismiss
            </Button>
          </div>
        </div>
      )}

      {error && plans.length === 0 ? (
        <div
          role="alert"
          className="flex shrink-0 flex-col items-start rounded-2xl border border-destructive/30 bg-destructive/[0.06] p-5"
        >
          <p className="text-sm font-medium text-destructive">{error}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3 gap-1.5 rounded-full"
            onClick={() => void refresh()}
          >
            <RefreshCw className="size-3.5" aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : plans.length === 0 ? (
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-10 pt-2">
          <ExercisePlansEmptyState
            templates={STARTER_PLAN_TEMPLATES}
            onUseTemplate={handleCreateFromTemplate}
            onBuildCustom={() => openCreate("builder")}
          />
        </div>
      ) : viewMode === "week" && weekStats ? (
        <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
          <ExerciseStatsStrip stats={weekStats} />
          <div className="min-h-0 flex-1">
            <ExerciseWeekBoard
              stats={weekStats}
              planNames={planNames}
              todayKey={todayKey}
              selectedDateKey={currentDateKey}
              busyItemId={busyItemId}
              onToggleItem={handleToggleItem}
              onOpenExercise={setSelectedExercise}
              onMoveItem={handleMoveItem}
              onOpenDay={(dateKey) => {
                setCurrentDate(localDateFromKey(dateKey));
                setViewMode("day");
              }}
            />
          </div>
          {isRefreshing && (
            <div className="pointer-events-none absolute inset-0 z-10 bg-background/45" />
          )}
        </div>
      ) : weekStats ? (
        <div className="relative flex min-h-0 flex-1 gap-6">
          <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto overscroll-contain pb-4 pr-1">
            <div className="mb-3 shrink-0 lg:hidden">
              <ExercisePlanSummary compact stats={weekStats} />
            </div>
            <ExerciseDayView
              items={allItems}
              planNames={planNames}
              dateKey={currentDateKey}
              dayOfWeek={dayOfWeekIndex}
              isToday={currentDateKey === todayKey}
              busyItemId={busyItemId}
              onToggleItem={handleToggleItem}
              onOpenExercise={setSelectedExercise}
            />
          </div>
          <div className="hidden min-h-0 w-[400px] shrink-0 overflow-y-auto overscroll-contain pb-4 lg:block">
            <ExercisePlanSummary stats={weekStats} />
          </div>
          {isRefreshing && (
            <div className="pointer-events-none absolute inset-0 z-10 bg-background/45" />
          )}
        </div>
      ) : null}

      <ExerciseDetailSheet
        key={selectedExercise?.id ?? "none"}
        exercise={selectedExercise}
        open={selectedExercise !== null}
        onOpenChange={handleExerciseSheetOpenChange}
        onBack={deepLinkFromDashboard ? closeExerciseDetail : undefined}
        backLabel="Back to dashboard"
      />

      <ExercisePlanFormModal
        open={formOpen}
        onOpenChange={handleFormOpenChange}
        initialPlan={editingPlan}
        templates={STARTER_PLAN_TEMPLATES}
        defaultDayOfWeek={dayOfWeekIndex}
        initialMode={formInitialMode}
        onCreate={async (draft: ExercisePlanDraft) => {
          const created = await createPlan(draft);
          if (created) {
            goToToday();
            toast.success("Exercise plan created");
          }
          return created;
        }}
        onUpdate={async (id: string, draft: ExercisePlanDraft) => {
          const updated = await updatePlan(id, draft);
          if (updated) toast.success("Exercise plan saved");
          return updated;
        }}
        onCreateFromTemplate={handleCreateFromTemplate}
      />

      <ExercisePlanManagerModal
        open={managerOpen}
        onOpenChange={setManagerOpen}
        plans={plans}
        busyPlanId={busyPlanId}
        onEdit={(plan) => {
          setManagerOpen(false);
          openEdit(plan);
        }}
        onToggleCompleted={handleToggleCompleted}
        onDelete={(plan) => {
          setManagerOpen(false);
          setDeleteTargetId(plan.id);
        }}
      />

      <ConfirmDialog
        open={deleteTargetId !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTargetId(null);
        }}
        title="Delete this exercise plan?"
        description="This removes the plan and its completion history. This can't be undone."
        confirmLabel="Delete plan"
        destructive
        onConfirm={confirmDelete}
      />

    </div>
  );
}
