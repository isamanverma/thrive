"use client";

import { useMemo, useState } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import { BlurFade } from "@/components/magicui/blur-fade";
import {
  ExercisePlanDetailSheet,
  ExercisePlanFormModal,
  ExercisePlansEmptyState,
  ExercisePlansHeader,
  ExercisePlansList,
  TodayWorkoutPanel,
  useExercisePlansData,
  type ExercisePlanView,
} from "@/components/dashboard/exercise-plans";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import type { ExercisePlanDraft } from "@/lib/exercisePlans";
import { toLocalDateKey } from "@/lib/mealDate";
import {
  STARTER_PLAN_TEMPLATES,
  type ExercisePlanTemplate,
} from "@/lib/exercisePlanTemplates";
import { logger } from "@/lib/logger";
import { cn } from "@/lib/utils";

const SKELETON_ROWS = ["r1", "r2", "r3"] as const;
const SKELETON_DAYS = ["d1", "d2", "d3", "d4", "d5", "d6", "d7"] as const;

function ExercisePlansPageSkeleton() {
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <div className="mx-auto w-full max-w-4xl shrink-0 pt-1">
        <div className="flex items-center justify-between gap-4">
          <Skeleton className="h-9 w-52" />
          <Skeleton className="h-9 w-24 rounded-full" />
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-hidden">
        <div className="mx-auto w-full max-w-4xl space-y-8 pb-16 pt-6">
          <div className="rounded-2xl border border-border/60 p-5 sm:p-6">
            <div className="flex gap-5">
              <Skeleton className="hidden h-28 w-20 shrink-0 rounded-xl sm:block" />
              <div className="min-w-0 flex-1 space-y-4">
                <div className="space-y-1.5">
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-3 w-40" />
                </div>
                <div className="flex gap-1">
                  {SKELETON_DAYS.map((day) => (
                    <Skeleton
                      key={day}
                      className="h-14 flex-1 rounded-xl"
                    />
                  ))}
                </div>
                <div className="space-y-2 pt-1">
                  {SKELETON_ROWS.map((row) => (
                    <div key={row} className="flex items-center gap-3 py-1.5">
                      <Skeleton className="size-5 shrink-0 rounded-full" />
                      <div className="flex-1 space-y-1.5">
                        <Skeleton className="h-3.5 w-40" />
                        <Skeleton className="h-2.5 w-28" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <Skeleton className="h-5 w-24" />
            <div className="divide-y divide-border/60 rounded-2xl border border-border/60">
              {SKELETON_ROWS.map((row) => (
                <div key={row} className="flex items-center gap-4 px-5 py-4">
                  <Skeleton className="size-9 shrink-0 rounded-xl" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-4 w-44" />
                    <Skeleton className="h-3 w-56 max-w-full" />
                  </div>
                  <Skeleton className="hidden h-6 w-20 sm:block" />
                  <Skeleton className="size-8 rounded-full" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ExercisePlansPage() {
  const [today] = useState(() => new Date());
  const todayKey = useMemo(() => toLocalDateKey(today), [today]);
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

  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<ExercisePlanView | null>(null);
  const [isSeeding, setIsSeeding] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [deletingPlan, setDeletingPlan] = useState(false);

  const selectedPlan =
    plans.find((plan) => plan.id === selectedPlanId) ?? null;
  const focusPlan =
    plans.find((plan) => plan.isActive && !plan.completed) ??
    plans.find((plan) => !plan.completed) ??
    null;

  const openDetail = (plan: ExercisePlanView) => {
    setSelectedPlanId(plan.id);
    setDetailOpen(true);
  };

  const handleDetailOpenChange = (open: boolean) => {
    setDetailOpen(open);
    if (!open) setSelectedPlanId(null);
  };

  const openCreate = () => {
    setEditingPlan(null);
    setFormOpen(true);
  };

  const openEdit = (plan: ExercisePlanView) => {
    setDetailOpen(false);
    setSelectedPlanId(null);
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
        if (selectedPlanId === deleteTargetId) {
          setDetailOpen(false);
          setSelectedPlanId(null);
        }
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
          toast.success(
            plan.completed ? "Plan reopened" : "Plan marked complete",
          );
        }
      })
      .catch((error) => {
        logger.warn("exercise-plans", "Failed to update plan completion", error);
        toast.error("Couldn't update the plan. Try again.");
      });
  };

  const handleDetailToggleCompleted = (planId: string, completed: boolean) => {
    void markCompleted(planId, completed)
      .then((ok) => {
        if (ok) {
          toast.success(completed ? "Plan marked complete" : "Plan reopened");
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
        if (ok) toast.success(completed ? "Exercise checked off" : "Exercise unchecked");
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
      }
    } catch (error) {
      logger.warn("exercise-plans", "Failed to add starter plans", error);
      toast.error("Couldn't add starter plans. Try again.");
    } finally {
      setIsSeeding(false);
    }
  };

  if (isLoading) {
    return <ExercisePlansPageSkeleton />;
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <div className="mx-auto w-full max-w-4xl shrink-0 pt-1">
        <ExercisePlansHeader onCreate={openCreate} />
      </div>

      <div
        aria-busy={isRefreshing || undefined}
        className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain"
      >
        <div
          className={cn(
            "mx-auto w-full max-w-4xl space-y-8 pb-16 pt-6 transition-opacity duration-200",
            isRefreshing && "opacity-70",
          )}
        >
          {error && plans.length > 0 && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-destructive/25 bg-destructive/[0.05] px-4 py-2.5 text-xs font-medium text-destructive"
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
          ) : plans.length === 0 ? (
            <ExercisePlansEmptyState
              busy={isSeeding}
              onChoosePlan={openCreate}
              onSeedStarterPlans={() => void handleSeedStarterPlans()}
            />
          ) : (
            <>
              {focusPlan && (
                <TodayWorkoutPanel
                  key={focusPlan.id}
                  plan={focusPlan}
                  today={today}
                  busyItemId={busyItemId}
                  busyPlanId={busyPlanId}
                  onToggleItem={handleToggleItem}
                  onSetActive={handleSetActive}
                  onOpenPlan={openDetail}
                />
              )}

              <section aria-labelledby="all-plans-heading" className="space-y-3">
                <h2
                  id="all-plans-heading"
                  className="font-heading text-base font-semibold tracking-tight"
                >
                  All plans
                </h2>
                <ExercisePlansList
                  plans={plans}
                  busyPlanId={busyPlanId}
                  onOpen={openDetail}
                  onSetActive={(plan) => handleSetActive(plan.id)}
                  onToggleCompleted={handleToggleCompleted}
                  onEdit={openEdit}
                  onDelete={(plan) => void handleDelete(plan.id)}
                />
              </section>
            </>
          )}
        </div>
      </div>

      <ExercisePlanDetailSheet
        plan={selectedPlan}
        open={detailOpen && selectedPlan !== null}
        onOpenChange={handleDetailOpenChange}
        busyPlanId={busyPlanId}
        busyItemId={busyItemId}
        onToggleItem={handleToggleItem}
        onSetActive={handleSetActive}
        onToggleCompleted={handleDetailToggleCompleted}
        onEdit={openEdit}
        onDelete={(planId: string) => void handleDelete(planId)}
      />

      <ExercisePlanFormModal
        open={formOpen}
        onOpenChange={handleFormOpenChange}
        initialPlan={editingPlan}
        templates={STARTER_PLAN_TEMPLATES}
        onCreate={async (draft: ExercisePlanDraft) => {
          const created = await createPlan(draft);
          if (created) toast.success("Exercise plan created");
          return created !== null;
        }}
        onUpdate={async (id: string, draft: ExercisePlanDraft) => {
          const updated = await updatePlan(id, draft);
          if (updated) toast.success("Exercise plan saved");
          return updated !== null;
        }}
        onCreateFromTemplate={async (template: ExercisePlanTemplate) => {
          const created = await createFromTemplate(template);
          if (created) toast.success("Plan created from template");
          return created !== null;
        }}
        onSeedStarterPlans={seedStarterPlans}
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
