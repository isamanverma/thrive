"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import {
  AddExerciseDialog,
  type AddExerciseInput,
} from "@/components/dashboard/exercise-plans/AddExerciseDialog";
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
import { ImportExercisePlanSheet } from "@/components/dashboard/exercise-plans/ImportExercisePlanSheet";
import { ExerciseActivityDialog } from "@/components/dashboard/ExerciseActivityDialog";
import { computeExerciseWeekStats } from "@/components/dashboard/exercise-plans/exerciseWeekStats";
import { useExercisePlanBoardActions } from "@/components/dashboard/exercise-plans/hooks/useExercisePlanBoardActions";
import { useExercisePlansData } from "@/components/dashboard/exercise-plans/hooks/useExercisePlansData";
import type { ExercisePlanView } from "@/components/dashboard/exercise-plans/types";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { useExerciseShortcuts } from "@/hooks/useExerciseShortcuts";
import { useExerciseActivities } from "@/hooks/useExerciseActivities";
import { useIsMobile } from "@/hooks/use-mobile";
import { usePlanViewShortcuts } from "@/hooks/usePlanViewShortcuts";
import {
  isEditableTarget,
  isShortcutOverlayOpen,
} from "@/lib/keyboardShortcuts";
import {
  DAY_LABELS,
  STANDALONE_EXERCISE_PLAN_DESCRIPTION,
  STANDALONE_EXERCISE_PLAN_NAME,
  exerciseWeekKeys,
  isStandaloneExercisePlan,
  type ExercisePlanDraft,
  type ExercisePlanItemView,
} from "@/lib/exercisePlans";
import {
  STARTER_PLAN_TEMPLATES,
  type ExercisePlanTemplate,
} from "@/lib/exercisePlanTemplates";
import { fetchExerciseDetail } from "@/lib/exerciseCatalogClient";
import type { ExerciseActivityView } from "@/lib/exerciseActivities";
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

interface ExerciseDetailTarget {
  exercise: ExerciseSummary | null;
  planId?: string;
  itemId?: string;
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

const PHONE_RANGE_DAYS = 3;

/**
 * Phone week view mirrors the Meal Plans default: a 3-day window inside the
 * current Monday–Sunday week that always includes the selected date.
 */
function visibleWeekDateKeys(
  weekDateKeys: string[],
  selectedDateKey: string,
  phone: boolean,
): string[] {
  if (!phone || weekDateKeys.length <= PHONE_RANGE_DAYS) return weekDateKeys;
  const selectedIndex = weekDateKeys.indexOf(selectedDateKey);
  const maxStart = weekDateKeys.length - PHONE_RANGE_DAYS;
  const start = Math.min(Math.max(selectedIndex, 0), maxStart);
  return weekDateKeys.slice(start, start + PHONE_RANGE_DAYS);
}

export default function ExercisePlansPage() {
  const router = useRouter();
  const isMobile = useIsMobile();
  const [todayKey] = useState(() => toLocalDateKey(new Date()));
  const [deepLink] = useState(readExerciseDeepLink);
  const [currentDate, setCurrentDate] = useState(() => deepLink.date);
  const [viewMode, setViewMode] = useState<ExerciseViewMode>("day");

  const currentDateKey = useMemo(() => toLocalDateKey(currentDate), [currentDate]);
  const week = useMemo(() => exerciseWeekKeys(currentDateKey), [currentDateKey]);
  const visibleDateKeys = useMemo(
    () =>
      visibleWeekDateKeys(
        week.dateKeys,
        currentDateKey,
        isMobile && viewMode === "week",
      ),
    [currentDateKey, isMobile, viewMode, week.dateKeys],
  );
  const visibleWeekStartKey = visibleDateKeys[0] ?? week.weekStartKey;
  const visibleWeekEndKey =
    visibleDateKeys[visibleDateKeys.length - 1] ?? week.weekEndKey;
  const weekStart = useMemo(
    () => localDateFromKey(visibleWeekStartKey),
    [visibleWeekStartKey],
  );
  const weekEnd = useMemo(
    () => localDateFromKey(visibleWeekEndKey),
    [visibleWeekEndKey],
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
    addItem,
    deleteItem,
    updateItem,
    toggleItem,
    markCompleted,
    moveItem,
    busyPlanId,
    busyItemId,
    clearError,
  } = useExercisePlansData(week.weekStartKey);

  const [detailTarget, setDetailTarget] = useState<ExerciseDetailTarget | null>(
    null,
  );
  const activityRange = useMemo(
    () => ({ from: week.weekStartKey, to: week.weekEndKey }),
    [week.weekStartKey, week.weekEndKey],
  );
  const {
    activities: exerciseActivities,
    error: activitiesError,
    refetch: refetchActivities,
    createActivity,
    updateActivity,
    removeActivity,
    clearError: clearActivitiesError,
  } = useExerciseActivities(activityRange);
  const activitiesByDate = useMemo(() => {
    const grouped: Record<string, ExerciseActivityView[]> = {};
    for (const activity of exerciseActivities) {
      const list = grouped[activity.date] ?? [];
      list.push(activity);
      grouped[activity.date] = list;
    }
    return grouped;
  }, [exerciseActivities]);
  const [activityDialogOpen, setActivityDialogOpen] = useState(false);
  const [editingActivity, setEditingActivity] =
    useState<ExerciseActivityView | null>(null);
  const [deleteActivityTarget, setDeleteActivityTarget] =
    useState<ExerciseActivityView | null>(null);
  const [deletingActivity, setDeletingActivity] = useState(false);
  const [selectedWeekItemId, setSelectedWeekItemId] = useState<string | null>(
    null,
  );
  const [addExerciseOpen, setAddExerciseOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [deepLinkFromDashboard, setDeepLinkFromDashboard] = useState(
    () => deepLink.fromDashboard,
  );
  const [pendingDeepLinkId, setPendingDeepLinkId] = useState<string | null>(
    () => deepLink.exerciseId,
  );
  const [formOpen, setFormOpen] = useState(false);
  const [formInitialMode, setFormInitialMode] = useState<"chooser" | "builder">("chooser");
  const [editingPlan, setEditingPlan] = useState<ExercisePlanView | null>(null);
  const [formTemplate, setFormTemplate] =
    useState<ExercisePlanTemplate | null>(null);
  const [managerOpen, setManagerOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [deleteExerciseTarget, setDeleteExerciseTarget] =
    useState<ExercisePlanItemView | null>(null);

  // Deep link from dashboard exercise cards:
  // /dashboard/exercise-plans?exercise=<catalogId>&from=dashboard&date=YYYY-MM-DD
  useEffect(() => {
    if (!pendingDeepLinkId) return;
    let active = true;
    fetchExerciseDetail(pendingDeepLinkId)
      .then((detail) => {
        if (!active) return;
        setDetailTarget({ exercise: detail });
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
          window.history.state,
          "",
          `${url.pathname}${url.search}${url.hash}`,
        );
      });
    return () => {
      active = false;
    };
  }, [pendingDeepLinkId]);

  const closeExerciseDetail = useCallback(() => {
    setDetailTarget(null);
    if (deepLinkFromDashboard) {
      setDeepLinkFromDashboard(false);
      router.push("/dashboard");
      return;
    }
    const url = new URL(window.location.href);
    if (url.searchParams.has("exercise")) {
      url.searchParams.delete("exercise");
      url.searchParams.delete("from");
      window.history.replaceState(
        window.history.state,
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
  const namedPlans = useMemo(
    () => plans.filter((plan) => !isStandaloneExercisePlan(plan)),
    [plans],
  );
  const planNames = useMemo(
    () =>
      namedPlans.length > 1
        ? Object.fromEntries(namedPlans.map((plan) => [plan.id, plan.name]))
        : undefined,
    [namedPlans],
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
        ? computeExerciseWeekStats(
            schedulePlan,
            week.dateKeys,
            exerciseActivities,
          )
        : null,
    [schedulePlan, week.dateKeys, exerciseActivities],
  );
  const boardStats = useMemo(
    () =>
      schedulePlan
        ? computeExerciseWeekStats(
            schedulePlan,
            visibleDateKeys,
            exerciseActivities,
          )
        : null,
    [schedulePlan, visibleDateKeys, exerciseActivities],
  );
  const canLogActivity = currentDateKey <= todayKey;
  const combinedError = error ?? activitiesError;
  const dismissErrors = () => {
    clearError();
    clearActivitiesError();
  };
  const currentDayActivityItems = useMemo(
    () =>
      allItems.filter((item) => item.dayOfWeek === dayOfWeekIndex),
    [allItems, dayOfWeekIndex],
  );

  const openActivityDialog = (activity?: ExerciseActivityView) => {
    setEditingActivity(activity ?? null);
    setActivityDialogOpen(true);
  };

  const handleConfirmDeleteActivity = async () => {
    if (!deleteActivityTarget || deletingActivity) return;
    setDeletingActivity(true);
    try {
      await removeActivity(deleteActivityTarget.id);
      setDeleteActivityTarget(null);
    } catch (err) {
      logger.warn("exercise-plans", "Failed to delete activity", err);
      toast.error("Couldn't delete that activity. Try again.");
    } finally {
      setDeletingActivity(false);
    }
  };
  const selectedDetailItem = useMemo(() => {
    if (!detailTarget) return null;
    if (detailTarget.itemId) {
      return allItems.find((item) => item.id === detailTarget.itemId) ?? null;
    }
    if (detailTarget.exercise?.id) {
      return (
        allItems.find(
          (item) => item.exerciseId === detailTarget.exercise?.id,
        ) ?? null
      );
    }
    return null;
  }, [allItems, detailTarget]);

  const {
    selectedItem: selectedWeekItem,
    canUndo,
    hasClipboard,
    runWeekAction,
    moveItemWithUndo,
    saveSetsReps,
    deleteItemWithUndo,
    duplicateItemWithUndo,
    copyItem,
  } = useExercisePlanBoardActions({
    plans,
    allItems,
    selectedItemId: selectedWeekItemId,
    setSelectedItemId: setSelectedWeekItemId,
    currentDateKey,
    addItem,
    deleteItem,
    updateItem,
    moveItem,
  });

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

  useExerciseShortcuts({
    enabled: !isLoading,
    viewMode,
    hasSelection: Boolean(selectedWeekItem),
    hasClipboard,
    canUndo,
    onWeekAction: runWeekAction,
    onNavigate: handleNavigate,
  });

  useEffect(() => {
    if (viewMode !== "week" || !selectedWeekItemId) return;
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest("[data-week-item-id]")) return;
      if (
        target.closest(
          '[data-slot="dialog-content"], [data-slot="popover-content"], [data-slot="dropdown-menu-content"]',
        )
      ) {
        return;
      }
      setSelectedWeekItemId(null);
    };
    window.addEventListener("pointerdown", handlePointerDown);
    return () => window.removeEventListener("pointerdown", handlePointerDown);
  }, [selectedWeekItemId, viewMode]);

  useEffect(() => {
    if (!selectedWeekItemId) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (isEditableTarget(event.target)) return;
      if (isShortcutOverlayOpen()) return;
      event.preventDefault();
      setSelectedWeekItemId(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedWeekItemId]);

  const openCreate = (
    mode: "chooser" | "builder" = "chooser",
    template: ExercisePlanTemplate | null = null,
  ) => {
    setEditingPlan(null);
    setFormTemplate(template);
    setFormInitialMode(mode);
    setFormOpen(true);
  };

  const openEdit = (target: ExercisePlanView) => {
    setEditingPlan(target);
    setFormTemplate(null);
    setFormOpen(true);
  };

  const handleFormOpenChange = (open: boolean) => {
    setFormOpen(open);
    if (!open) {
      setEditingPlan(null);
      setFormTemplate(null);
    }
  };

  const handleSelectWeekItem = (item: ExercisePlanItemView) => {
    setSelectedWeekItemId(item.id);
  };

  const handleOpenItem = (item: ExercisePlanItemView) => {
    setDetailTarget({
      exercise: item.exercise ?? null,
      planId: item.planId,
      itemId: item.id,
    });
  };

  const handleAddExercise = async ({
    draft,
  }: AddExerciseInput): Promise<boolean> => {
    try {
      const addedMessage = `Exercise added to ${DAY_LABELS[draft.dayOfWeek] ?? "your schedule"}`;
      const standalonePlan = plans.find(isStandaloneExercisePlan);
      if (standalonePlan) {
        const added = await addItem(standalonePlan.id, draft);
        if (!added) return false;
        toast.success(addedMessage);
        return true;
      }
      const created = await createPlan({
        name: STANDALONE_EXERCISE_PLAN_NAME,
        description: STANDALONE_EXERCISE_PLAN_DESCRIPTION,
        focus: "Strength",
        difficulty: "All Levels",
        durationMinutes: 30,
        frequencyPerWeek: 3,
        isActive: plans.length === 0,
        items: [draft],
      });
      if (!created) return false;
      toast.success(addedMessage);
      return true;
    } catch (err) {
      logger.warn("exercise-plans", "Failed to add exercise", err);
      toast.error("Couldn't add that exercise. Try again.");
      return false;
    }
  };

  const handleSaveSetsReps = async (
    sets: number | null,
    reps: number | null,
  ): Promise<boolean> => {
    if (!selectedDetailItem) return false;
    return saveSetsReps(
      selectedDetailItem.planId,
      selectedDetailItem.id,
      sets,
      reps,
    );
  };

  const handleRequestDeleteExerciseItem = (item: ExercisePlanItemView) => {
    if (selectedWeekItemId === item.id) {
      setSelectedWeekItemId(null);
    }
    setDeleteExerciseTarget(item);
    setDetailTarget(null);
  };

  const handleRequestDeleteExercise = () => {
    if (selectedDetailItem) handleRequestDeleteExerciseItem(selectedDetailItem);
  };

  const confirmDeleteExercise = () => {
    const target = deleteExerciseTarget;
    if (!target) return;
    setDeleteExerciseTarget(null);
    void deleteItemWithUndo(target).then((ok) => {
      if (!ok) {
        toast.error("Couldn't delete that exercise. Try again.");
      }
    });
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
    void moveItemWithUndo(item, targetDayOfWeek, targetIndex).then((ok) => {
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

  const handleImportPlans = async (
    drafts: ExercisePlanDraft[],
  ): Promise<number> => {
    let created = 0;
    for (const draft of drafts) {
      const plan = await createPlan({ ...draft, isActive: false });
      if (!plan) {
        throw new Error(
          created > 0
            ? `Imported ${created} ${created === 1 ? "plan" : "plans"}, but the next one failed.`
            : "Failed to import exercise plan.",
        );
      }
      created += 1;
    }
    toast.success(
      `Imported ${created} ${created === 1 ? "exercise plan" : "exercise plans"}`,
    );
    return created;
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
        onAddExercise={() => setAddExerciseOpen(true)}
        onLogActivity={canLogActivity ? () => openActivityDialog() : undefined}
        onNewPlan={() => openCreate("chooser")}
        onEditPlans={() => setManagerOpen(true)}
        onImport={() => setImportOpen(true)}
        importDisabled={isRefreshing}
      />

      {combinedError && plans.length > 0 && (
        <div
          role="alert"
          className="mb-2.5 flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-xl border border-destructive/25 bg-destructive/[0.05] px-4 py-2.5 text-xs font-medium text-destructive"
        >
          <div className="flex min-w-0 items-center gap-2">
            <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="min-w-0 break-words">{combinedError}</span>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="xs"
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={() => {
                void refresh();
                void refetchActivities();
              }}
            >
              Retry
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={dismissErrors}
            >
              Dismiss
            </Button>
          </div>
        </div>
      )}

      {combinedError && plans.length === 0 ? (
        <div
          role="alert"
          className="flex shrink-0 flex-col items-start rounded-2xl border border-destructive/30 bg-destructive/[0.06] p-5"
        >
          <p className="text-sm font-medium text-destructive">{combinedError}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3 gap-1.5 rounded-full"
            onClick={() => {
              void refresh();
              void refetchActivities();
            }}
          >
            <RefreshCw className="size-3.5" aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : plans.length === 0 ? (
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain pb-10 pt-2">
          <ExercisePlansEmptyState
            templates={STARTER_PLAN_TEMPLATES}
            onUseTemplate={handleCreateFromTemplate}
            onCustomizeTemplate={(template) => openCreate("builder", template)}
            onAddExercise={() => setAddExerciseOpen(true)}
            onBuildCustom={() => openCreate("builder")}
          />
        </div>
      ) : viewMode === "week" && boardStats ? (
        <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
          <ExerciseStatsStrip stats={boardStats} />
          <div className="min-h-0 flex-1">
            <ExerciseWeekBoard
              stats={boardStats}
              activitiesByDate={activitiesByDate}
              planNames={planNames}
              todayKey={todayKey}
              selectedDateKey={currentDateKey}
              busyItemId={busyItemId}
              onToggleItem={handleToggleItem}
              onOpenExercise={handleOpenItem}
              onMoveItem={handleMoveItem}
              selectedItemId={selectedWeekItem?.id ?? null}
              onSelectItem={handleSelectWeekItem}
              onDeleteItem={handleRequestDeleteExerciseItem}
              onDuplicateItem={duplicateItemWithUndo}
              onCopyItem={copyItem}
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
          <div className="no-scrollbar flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto overscroll-contain pb-4 pr-1">
            <div className="mb-3 shrink-0 lg:hidden">
              <ExercisePlanSummary compact stats={weekStats} />
            </div>
            <ExerciseDayView
              items={allItems}
              activities={exerciseActivities}
              planNames={planNames}
              dateKey={currentDateKey}
              dayOfWeek={dayOfWeekIndex}
              isToday={currentDateKey === todayKey}
              busyItemId={busyItemId}
              onEditActivity={(activity) => openActivityDialog(activity)}
              onDeleteActivity={(activity) =>
                setDeleteActivityTarget(activity)
              }
              onToggleItem={handleToggleItem}
              onOpenExercise={handleOpenItem}
              onDeleteItem={handleRequestDeleteExerciseItem}
              onNavigateDay={(direction) => handleNavigate(direction)}
            />
          </div>
          <div className="no-scrollbar hidden min-h-0 w-[clamp(380px,36vw,580px)] shrink-0 overflow-y-auto overscroll-contain pb-4 lg:block">
            <ExercisePlanSummary stats={weekStats} />
          </div>
          {isRefreshing && (
            <div className="pointer-events-none absolute inset-0 z-10 bg-background/45" />
          )}
        </div>
      ) : null}

      <ExerciseActivityDialog
        open={activityDialogOpen}
        onOpenChange={(open) => {
          setActivityDialogOpen(open);
          if (!open) setEditingActivity(null);
        }}
        dateKey={currentDateKey}
        hasScheduledExercises={currentDayActivityItems.length > 0}
        initialActivity={editingActivity}
        onSave={async (input) => {
          if (editingActivity) {
            await updateActivity(editingActivity.id, {
              title: input.title,
              durationMinutes: input.durationMinutes,
              intensity: input.intensity ?? null,
              replacesPlan: input.replacesPlan,
            });
          } else {
            await createActivity(input);
          }
        }}
      />

      <ConfirmDialog
        open={deleteActivityTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteActivityTarget(null);
        }}
        title="Delete this activity?"
        description={
          deleteActivityTarget?.replacesPlan
            ? "This removes the activity and restores any exercises it skipped for this day."
            : "This removes the activity from your day. Your scheduled exercises stay as they are."
        }
        confirmLabel="Delete activity"
        destructive
        loading={deletingActivity}
        onConfirm={handleConfirmDeleteActivity}
      />

      <ExerciseDetailSheet
        key={`${detailTarget?.exercise?.id ?? "custom"}:${detailTarget?.itemId ?? ""}:${detailTarget ? "open" : "closed"}`}
        exercise={detailTarget?.exercise ?? null}
        item={selectedDetailItem}
        open={detailTarget !== null}
        onOpenChange={handleExerciseSheetOpenChange}
        onBack={deepLinkFromDashboard ? closeExerciseDetail : undefined}
        backLabel="Back to dashboard"
        onSaveSetsReps={handleSaveSetsReps}
        onDelete={handleRequestDeleteExercise}
      />

      <AddExerciseDialog
        open={addExerciseOpen}
        onOpenChange={setAddExerciseOpen}
        defaultDayOfWeek={dayOfWeekIndex}
        onAdd={handleAddExercise}
      />

      <ImportExercisePlanSheet
        open={importOpen}
        onOpenChange={setImportOpen}
        onImportPlans={handleImportPlans}
      />

      <ExercisePlanFormModal
        open={formOpen}
        onOpenChange={handleFormOpenChange}
        initialPlan={editingPlan}
        initialTemplate={formTemplate}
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
        plans={namedPlans}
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

      <ConfirmDialog
        open={deleteExerciseTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteExerciseTarget(null);
        }}
        title="Delete this exercise?"
        description={
          deleteExerciseTarget
            ? `Remove "${deleteExerciseTarget.name}" from your schedule? You can undo with Ctrl+Z.`
            : ""
        }
        confirmLabel="Delete exercise"
        destructive
        onConfirm={confirmDeleteExercise}
      />

    </div>
  );
}
