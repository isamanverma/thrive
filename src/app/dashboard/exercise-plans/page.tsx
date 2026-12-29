"use client";

import { useMemo, useState } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import { BlurFade } from "@/components/magicui/blur-fade";
import { AddExerciseDialog, type AddExercisePayload } from "@/components/dashboard/exercise-plans/AddExerciseDialog";
import { ExerciseDetailSheet } from "@/components/dashboard/exercise-plans/ExerciseDetailSheet";
import { ExerciseLibraryTab } from "@/components/dashboard/exercise-plans/ExerciseLibraryTab";
import { ExercisePlanFormModal } from "@/components/dashboard/exercise-plans/ExercisePlanFormModal";
import { ExercisePlanTab } from "@/components/dashboard/exercise-plans/ExercisePlanTab";
import { ExercisePlansEmptyState } from "@/components/dashboard/exercise-plans/ExercisePlansEmptyState";
import { ExercisePlansHeader } from "@/components/dashboard/exercise-plans/ExercisePlansHeader";
import {
  ExerciseTabs,
  type ExerciseTabId,
} from "@/components/dashboard/exercise-plans/ExerciseTabs";
import { ExerciseTodayTab } from "@/components/dashboard/exercise-plans/ExerciseTodayTab";
import { useExercisePlansData } from "@/components/dashboard/exercise-plans/hooks/useExercisePlansData";
import type { ExercisePlanView } from "@/components/dashboard/exercise-plans/types";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import type { ExercisePlanDraft, ExercisePlanItemDraft } from "@/lib/exercisePlans";
import {
  STARTER_PLAN_TEMPLATES,
  type ExercisePlanTemplate,
} from "@/lib/exercisePlanTemplates";
import { inferExerciseCategory } from "@/lib/exerciseLabels";
import type { ExerciseSummary } from "@/lib/exerciseTypes";
import { logger } from "@/lib/logger";
import { dayOfWeek, toLocalDateKey } from "@/lib/mealDate";
import { cn } from "@/lib/utils";

function planItemsToDrafts(plan: ExercisePlanView): ExercisePlanItemDraft[] {
  return plan.items.map((item) => ({
    dayOfWeek: item.dayOfWeek,
    order: item.order,
    name: item.name,
    exerciseId: item.exerciseId,
    category: item.category,
    muscleGroup: item.muscleGroup,
    sets: item.sets,
    reps: item.reps,
    durationMinutes: item.durationMinutes,
    calories: item.calories,
    notes: item.notes,
  }));
}

export default function ExercisePlansPage() {
  const [today] = useState(() => new Date());
  const todayKey = useMemo(() => toLocalDateKey(today), [today]);
  const todayMonday = useMemo(() => (dayOfWeek(todayKey) + 6) % 7, [todayKey]);
  const {
    plans,
    isLoading,
    isRefreshing,
    error,
    refresh,
    createPlan,
    createFromTemplate,
    seedStarterPlans,
    updatePlan,
    deletePlan,
    toggleItem,
    setActivePlan,
    markCompleted,
    busyPlanId,
    busyItemId,
    clearError,
  } = useExercisePlansData(todayKey);

  const [activeTab, setActiveTab] = useState<ExerciseTabId>("today");
  const [selectedExercise, setSelectedExercise] = useState<ExerciseSummary | null>(null);
  const [addExerciseTarget, setAddExerciseTarget] = useState<ExerciseSummary | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<ExercisePlanView | null>(null);
  const [isSeeding, setIsSeeding] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [deletingPlan, setDeletingPlan] = useState(false);

  const focusPlan =
    plans.find((plan) => plan.isActive && !plan.completed) ??
    plans.find((plan) => !plan.completed) ??
    plans[0] ??
    null;

  const openCreate = () => {
    setEditingPlan(null);
    setFormOpen(true);
  };

  const openEdit = (plan: ExercisePlanView) => {
    setEditingPlan(plan);
    setFormOpen(true);
  };

  const handleFormOpenChange = (open: boolean) => {
    setFormOpen(open);
    if (!open) setEditingPlan(null);
  };

  const handleDelete = (planId: string) => {
    setDeleteTargetId(planId);
  };

  const confirmDelete = async () => {
    if (!deleteTargetId || deletingPlan) return;
    setDeletingPlan(true);
    try {
      const ok = await deletePlan(deleteTargetId);
      if (ok) {
        toast.success("Exercise plan deleted");
        setDeleteTargetId(null);
      } else {
        toast.error("Couldn't delete that exercise plan. Try again.");
      }
    } catch (error) {
      logger.warn("exercise-plans", "Failed to delete exercise plan", error);
      toast.error("Couldn't delete that exercise plan. Try again.");
    } finally {
      setDeletingPlan(false);
    }
  };

  const handleSetActive = (planId: string) => {
    void setActivePlan(planId)
      .then((ok) => {
        if (ok) toast.success("Active exercise plan updated");
      })
      .catch((error) => {
        logger.warn("exercise-plans", "Failed to set active plan", error);
        toast.error("Couldn't update the active plan. Try again.");
      });
  };

  const handleToggleCompleted = (plan: ExercisePlanView) => {
    void markCompleted(plan.id, !plan.completed)
      .then((ok) => {
        if (ok) {
          toast.success(plan.completed ? "Plan reopened" : "Plan marked complete");
        }
      })
      .catch((error) => {
        logger.warn("exercise-plans", "Failed to update plan completion", error);
        toast.error("Couldn't update the plan. Try again.");
      });
  };

  const handleToggleItem = (
    planId: string,
    itemId: string,
    completed: boolean,
    dateKey?: string,
  ) => {
    void toggleItem(planId, itemId, completed, dateKey ?? todayKey)
      .then((ok) => {
        if (ok) {
          toast.success(completed ? "Exercise checked off" : "Exercise unchecked");
        }
      })
      .catch((error) => {
        logger.warn("exercise-plans", "Failed to toggle exercise item", error);
        toast.error("Couldn't update that exercise. Try again.");
      });
  };

  const handleSeedStarterPlans = async () => {
    if (isSeeding) return;
    setIsSeeding(true);
    try {
      const created = await seedStarterPlans();
      if (created > 0) {
        toast.success(
          `Added ${created} starter ${created === 1 ? "plan" : "plans"}`,
        );
      } else {
        toast.info("Starter plans are already in your library");
      }
    } catch (error) {
      logger.warn("exercise-plans", "Failed to add starter plans", error);
      toast.error("Couldn't add starter plans. Try again.");
    } finally {
      setIsSeeding(false);
    }
  };

  const handleAddExercise = async (payload: AddExercisePayload): Promise<boolean> => {
    const plan = plans.find((item) => item.id === payload.planId);
    if (!plan) {
      toast.error("Couldn't find that plan. Try again.");
      return false;
    }
    const existingDrafts = planItemsToDrafts(plan);
    const sameDayOrders = existingDrafts
      .filter((item) => item.dayOfWeek === payload.dayOfWeek)
      .map((item) => item.order ?? 0);
    const nextOrder = sameDayOrders.length > 0 ? Math.max(...sameDayOrders) + 1 : 0;
    const newItem: ExercisePlanItemDraft = {
      dayOfWeek: payload.dayOfWeek,
      order: nextOrder,
      name: payload.exercise.name,
      exerciseId: payload.exercise.id,
      category: inferExerciseCategory(
        payload.exercise.bodyPart,
        payload.exercise.name,
      ),
      muscleGroup: payload.exercise.target,
      sets: payload.sets,
      reps: payload.reps,
      durationMinutes: payload.durationMinutes,
      calories: payload.calories,
      notes: payload.notes,
    };
    const updated = await updatePlan(plan.id, {
      items: [...existingDrafts, newItem],
    });
    if (!updated) {
      toast.error("Couldn't add that exercise. Try again.");
      return false;
    }
    toast.success(`Added ${payload.exercise.name} to ${plan.name}`);
    return true;
  };

  if (isLoading) {
    return (
      <div className="flex h-full min-h-0 flex-col overflow-hidden">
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
      className="flex h-full min-h-0 flex-col overflow-hidden"
    >
      <div className="w-full max-w-none shrink-0 space-y-2 pb-2">
        <ExercisePlansHeader onCreate={openCreate} />
        <ExerciseTabs
          activeTab={activeTab}
          onChange={setActiveTab}
          planCount={plans.length}
        />
      </div>

      <div
        aria-busy={isRefreshing || undefined}
        className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain"
      >
        <div
          className={cn(
            "w-full max-w-none pb-16 pt-1 transition-opacity duration-200",
            isRefreshing && "opacity-70",
          )}
        >
          {error && plans.length > 0 && (
            <div
              role="alert"
              className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-destructive/25 bg-destructive/[0.05] px-4 py-2.5 text-xs font-medium text-destructive"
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

          <div
            role="tabpanel"
            id={`exercise-panel-${activeTab}`}
            aria-labelledby={`exercise-tab-${activeTab}`}
          >
            {error && plans.length === 0 ? (
              <BlurFade delay={0.04}>
                <div
                  role="alert"
                  className="flex flex-col items-start rounded-2xl border border-destructive/25 bg-card px-6 py-10 sm:px-8"
                >
                  <p className="font-heading text-lg font-semibold tracking-tight">
                    Couldn’t load your plans.
                  </p>
                  <p className="mt-1.5 text-sm text-muted-foreground">{error}</p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void refresh()}
                    className="mt-5 gap-1.5 rounded-full px-4"
                  >
                    <RefreshCw className="size-3.5" aria-hidden="true" />
                    Try again
                  </Button>
                </div>
              </BlurFade>
            ) : activeTab === "library" ? (
              <ExerciseLibraryTab
                onOpenExercise={setSelectedExercise}
                onAddToPlan={setAddExerciseTarget}
              />
            ) : plans.length === 0 || (activeTab === "today" && !focusPlan) ? (
              <ExercisePlansEmptyState
                busy={isSeeding}
                onChoosePlan={openCreate}
                onSeedStarterPlans={() => void handleSeedStarterPlans()}
              />
            ) : activeTab === "today" && focusPlan ? (
              <ExerciseTodayTab
                key={focusPlan.id}
                plan={focusPlan}
                todayKey={todayKey}
                busyItemId={busyItemId}
                busyPlanId={busyPlanId}
                onToggleItem={handleToggleItem}
                onSetActive={handleSetActive}
                onOpenExercise={setSelectedExercise}
                onOpenPlanTab={() => setActiveTab("plan")}
                onOpenLibrary={() => setActiveTab("library")}
              />
            ) : (
              <ExercisePlanTab
                plans={plans}
                todayKey={todayKey}
                busyPlanId={busyPlanId}
                busyItemId={busyItemId}
                onToggleItem={handleToggleItem}
                onOpenExercise={setSelectedExercise}
                onSetActive={(plan) => handleSetActive(plan.id)}
                onToggleCompleted={handleToggleCompleted}
                onEdit={openEdit}
                onDelete={(plan) => handleDelete(plan.id)}
                onCreate={openCreate}
              />
            )}
          </div>
        </div>
      </div>

      <ExerciseDetailSheet
        key={selectedExercise?.id ?? "none"}
        exercise={selectedExercise}
        open={selectedExercise !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedExercise(null);
        }}
        onAddToPlan={(exercise) => {
          setSelectedExercise(null);
          setAddExerciseTarget(exercise);
        }}
      />

      <AddExerciseDialog
        open={addExerciseTarget !== null}
        onOpenChange={(open) => {
          if (!open) setAddExerciseTarget(null);
        }}
        exercise={addExerciseTarget}
        plans={plans}
        defaultDayOfWeek={todayMonday}
        onCreatePlan={openCreate}
        onSubmit={handleAddExercise}
      />

      <ExercisePlanFormModal
        open={formOpen}
        onOpenChange={handleFormOpenChange}
        initialPlan={editingPlan}
        templates={STARTER_PLAN_TEMPLATES}
        onCreate={async (draft: ExercisePlanDraft) => {
          const created = await createPlan(draft);
          if (created) {
            toast.success("Exercise plan created");
            setActiveTab("plan");
          }
          return created !== null;
        }}
        onUpdate={async (id: string, draft: ExercisePlanDraft) => {
          const updated = await updatePlan(id, draft);
          if (updated) toast.success("Exercise plan saved");
          return updated !== null;
        }}
        onCreateFromTemplate={async (template: ExercisePlanTemplate) => {
          const created = await createFromTemplate(template);
          if (created) {
            toast.success("Plan created from template");
            setActiveTab("plan");
          }
          return created !== null;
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
        loading={deletingPlan}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
