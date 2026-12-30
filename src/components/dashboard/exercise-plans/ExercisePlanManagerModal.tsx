"use client";

import {
  Check,
  Pencil,
  RotateCcw,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ExercisePlanView } from "@/lib/exercisePlans";

export interface ExercisePlanManagerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plans: ExercisePlanView[];
  busyPlanId: string | null;
  onEdit: (plan: ExercisePlanView) => void;
  onToggleCompleted: (plan: ExercisePlanView) => void;
  onDelete: (plan: ExercisePlanView) => void;
}

export function ExercisePlanManagerModal({
  open,
  onOpenChange,
  plans,
  busyPlanId,
  onEdit,
  onToggleCompleted,
  onDelete,
}: ExercisePlanManagerModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-heading text-lg font-semibold tracking-tight">
            Plans
          </DialogTitle>
          <DialogDescription>
            All plans are combined in your schedule. Edit, complete, or delete
            individual plans here.
          </DialogDescription>
        </DialogHeader>

        <ul className="-mx-2 max-h-[60vh] divide-y divide-border/60 overflow-y-auto">
          {plans.length === 0 ? (
            <li className="px-2 py-8 text-center text-sm text-muted-foreground">
              No plans yet. Use New plan to create one.
            </li>
          ) : null}
          {plans.map((plan) => {
            const busy = busyPlanId === plan.id;
            return (
              <li key={plan.id} className="flex items-center gap-3 px-2 py-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold">{plan.name}</p>
                    {plan.completed && (
                      <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                        Completed
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                    {plan.focus} · {plan.difficulty} · {plan.durationMinutes} min
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    disabled={busy}
                    onClick={() => onEdit(plan)}
                    aria-label={`Edit ${plan.name}`}
                    title="Edit"
                    className="size-9 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <Pencil className="size-3.5" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    disabled={busy}
                    onClick={() => onToggleCompleted(plan)}
                    aria-label={
                      plan.completed
                        ? `Reopen ${plan.name}`
                        : `Mark ${plan.name} complete`
                    }
                    title={plan.completed ? "Reopen plan" : "Mark complete"}
                    className="size-9 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    {plan.completed ? (
                      <RotateCcw className="size-3.5" aria-hidden="true" />
                    ) : (
                      <Check className="size-3.5" aria-hidden="true" />
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    disabled={busy}
                    onClick={() => onDelete(plan)}
                    aria-label={`Delete ${plan.name}`}
                    title="Delete"
                    className="size-9 rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="rounded-full"
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
