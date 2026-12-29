"use client";

import { useMemo, useState } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import { BlurFade } from "@/components/magicui/blur-fade";
import { ExerciseDaySession } from "@/components/dashboard/exercise-plans/ExerciseDaySession";
import { ExerciseDetailSheet } from "@/components/dashboard/exercise-plans/ExerciseDetailSheet";
import { ExercisePlanFormModal } from "@/components/dashboard/exercise-plans/ExercisePlanFormModal";
import { ExercisePlansEmptyState } from "@/components/dashboard/exercise-plans/ExercisePlansEmptyState";
import { ExercisePlansHeader } from "@/components/dashboard/exercise-plans/ExercisePlansHeader";
import { ExerciseWeekNav } from "@/components/dashboard/exercise-plans/ExerciseWeekNav";
import { useExercisePlansData } from "@/components/dashboard/exercise-plans/hooks/useExercisePlansData";
import type { ExercisePlanView } from "@/components/dashboard/exercise-plans/types";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import {
  exerciseWeekKeys,
  type ExercisePlanDraft,
} from "@/lib/exercisePlans";
import {
  STARTER_PLAN_TEMPLATES,
  type ExercisePlanTemplate,
} from "@/lib/exercisePlanTemplates";
import { EXERCISE_MEDIA_ATTRIBUTION } from "@/lib/exerciseTypes";
import type { ExerciseSummary } from "@/lib/exerciseTypes";
import { logger } from "@/lib/logger";
import { dayOfWeek, toLocalDateKey } from "@/lib/mealDate";
import { cn } from "@/lib/utils";

export default function ExercisePlansPage() {
  const [today] = useState(() => new Date());
  const todayKey = useMemo(() => toLocalDateKey(today), [today]);
  const week = useMemo(() => exerciseWeekKeys(todayKey), [todayKey]);
  const todayDay = useMemo(() => (dayOfWeek(todayKey) + 6) % 7, [todayKey]);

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
    setActivePlan,
    markCompleted,
    busyPlanId,
    busyItemId,
    clearError,
  } = useExercisePlansData(todayKey);

  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState(todayDay);
  const [selectedExercise, setSelectedExercise] = useState<ExerciseSummary | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formInitialMode, setFormInitialMode] = useState<"chooser" | "builder">("chooser");
  const [editingPlan, setEditingPlan] = useState<ExercisePlanView | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [deletingPlan, setDeletingPlan] = useState(false);

  const plan =
    plans.find((item) => item.id === selectedPlanId) ??
    plans.find((item) => item.isActive) ??
    plans[0] ??
    null;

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

  const handleSelectPlan = (next: ExercisePlanView) => {
    setSelectedPlanId(next.id);
    setSelectedDay(todayDay);
    if (next.isActive || next.completed) return;
    void setActivePlan(next.id)
      .then((ok) => {
        if (ok) toast.success(`${next.name} is now your active plan`);
      })
      .catch((err) => {
        logger.warn("exercise-plans", "Failed to set active plan", err);
        toast.error("Couldn't switch the active plan. Try again.");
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
        if (ok) {
          toast.success(completed ? "Exercise done" : "Moved back to to-do");
        }
      })
      .catch((err) => {
        logger.warn("exercise-plans", "Failed to toggle exercise item", err);
        toast.error("Couldn't update that exercise. Try again.");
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

  const confirmDelete = async () => {
    if (!deleteTargetId || deletingPlan) return;
    setDeletingPlan(true);
    try {
      const ok = await deletePlan(deleteTargetId);
      if (ok) {
        toast.success("Exercise plan deleted");
        setDeleteTargetId(null);
        if (selectedPlanId === deleteTargetId) setSelectedPlanId(null);
      } else {
        toast.error("Couldn't delete that plan. Try again.");
      }
    } catch (err) {
      logger.warn("exercise-plans", "Failed to delete plan", err);
      toast.error("Couldn't delete that plan. Try again.");
    } finally {
      setDeletingPlan(false);
    }
  };

  const handleCreateFromTemplate = async (
    template: ExercisePlanTemplate,
  ): Promise<ExercisePlanView | null> => {
    try {
      const created = await createFromTemplate(template);
      if (created) {
        setSelectedPlanId(created.id);
        setSelectedDay(todayDay);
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
      <div className="flex h-full min-h-0 flex-col overflow-hidden">
        <PageSkeleton
          name="exercise-plans"
          className="flex h-full min-h-0 flex-1 flex-col"
        />
      </div>
    );
  }

  const selectedDateKey = week.dateKeys[selectedDay];
  const isTodaySelected = selectedDay === todayDay;

  return (
    <div
      data-skeleton-root="exercise-plans"
      className="flex h-full min-h-0 w-full max-w-none flex-col overflow-hidden"
    >
      <div className="w-full shrink-0 pb-3">
        <ExercisePlansHeader
          plan={plan}
          plans={plans}
          busy={plan ? busyPlanId === plan.id : false}
          onSelectPlan={handleSelectPlan}
          onNewPlan={() => openCreate("chooser")}
          onEditPlan={() => {
            if (plan) openEdit(plan);
          }}
          onToggleCompleted={() => {
            if (plan) handleToggleCompleted(plan);
          }}
          onDeletePlan={() => {
            if (plan) setDeleteTargetId(plan.id);
          }}
        />
      </div>

      <div
        aria-busy={isRefreshing || undefined}
        className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain"
      >
        <div
          className={cn(
            "w-full max-w-none pb-16 pt-3 transition-opacity duration-200",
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
              templates={STARTER_PLAN_TEMPLATES}
              onUseTemplate={handleCreateFromTemplate}
              onBuildCustom={() => openCreate("builder")}
            />
          ) : plan ? (
            <div className="grid items-start gap-4 lg:grid-cols-[200px_minmax(0,1fr)] xl:grid-cols-[220px_minmax(0,1fr)]">
              <ExerciseWeekNav
                plan={plan}
                todayKey={todayKey}
                selectedDay={selectedDay}
                onSelectDay={setSelectedDay}
              />
              <ExerciseDaySession
                plan={plan}
                selectedDay={selectedDay}
                dateKey={selectedDateKey}
                isToday={isTodaySelected}
                busyItemId={busyItemId}
                onToggleItem={handleToggleItem}
                onOpenExercise={setSelectedExercise}
              />
            </div>
          ) : null}

          <footer className="mt-8 border-t border-border/60 pt-3 text-[11px] leading-relaxed text-muted-foreground">
            Exercise media {EXERCISE_MEDIA_ATTRIBUTION}. Demo GIFs and
            instructions load when you open an exercise.
          </footer>
        </div>
      </div>

      <ExerciseDetailSheet
        key={selectedExercise?.id ?? "none"}
        exercise={selectedExercise}
        open={selectedExercise !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedExercise(null);
        }}
      />

      <ExercisePlanFormModal
        open={formOpen}
        onOpenChange={handleFormOpenChange}
        initialPlan={editingPlan}
        templates={STARTER_PLAN_TEMPLATES}
        defaultDayOfWeek={selectedDay}
        initialMode={formInitialMode}
        onCreate={async (draft: ExercisePlanDraft) => {
          const created = await createPlan(draft);
          if (created) {
            setSelectedPlanId(created.id);
            setSelectedDay(todayDay);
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
