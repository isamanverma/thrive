"use client";

import {
  Check,
  ChevronDown,
  MoreHorizontal,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";

import { DesktopHeaderNotifications } from "@/components/dashboard/HeaderNotifications";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ExercisePlanView } from "@/lib/exercisePlans";
import { cn } from "@/lib/utils";

export interface ExercisePlansHeaderProps {
  plan: ExercisePlanView | null;
  plans: ExercisePlanView[];
  busy: boolean;
  onSelectPlan: (plan: ExercisePlanView) => void;
  onNewPlan: () => void;
  onEditPlan: () => void;
  onToggleCompleted: () => void;
  onDeletePlan: () => void;
}

export function ExercisePlansHeader({
  plan,
  plans,
  busy,
  onSelectPlan,
  onNewPlan,
  onEditPlan,
  onToggleCompleted,
  onDeletePlan,
}: ExercisePlansHeaderProps) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border/60 pb-4">
      <div className="min-w-0">
        {plan ? (
          <>
            <div className="flex min-w-0 items-center gap-1.5">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label={`Switch plan — current plan ${plan.name}`}
                    className="group flex min-w-0 items-center gap-1.5 rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                  >
                    <h1 className="truncate font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
                      {plan.name}
                    </h1>
                    <ChevronDown
                      className="mt-0.5 size-5 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground"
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
                        onClick={() => onSelectPlan(item)}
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
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {plan.focus} · {plan.difficulty} · {plan.durationMinutes} min ·{" "}
              {plan.frequencyPerWeek}× per week
              {plan.completed && (
                <span className="text-emerald-600 dark:text-emerald-400">
                  {" "}
                  · Completed
                </span>
              )}
            </p>
          </>
        ) : (
          <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            Exercise
          </h1>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {plan && (
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onEditPlan}
              disabled={busy}
              className="h-9 gap-1.5 rounded-full px-3.5 text-xs"
            >
              <Pencil className="size-3.5" aria-hidden="true" />
              Edit plan
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  disabled={busy}
                  aria-label={`More actions for ${plan.name}`}
                  className="size-9 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <MoreHorizontal className="size-4" aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem onClick={onToggleCompleted} disabled={busy}>
                  {plan.completed ? (
                    <RotateCcw aria-hidden="true" />
                  ) : (
                    <Check className="size-4" aria-hidden="true" />
                  )}
                  {plan.completed ? "Reopen plan" : "Mark complete"}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={onDeletePlan}
                  disabled={busy}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 aria-hidden="true" />
                  Delete plan
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        )}
        {plan && (
          <Button
            type="button"
            size="sm"
            onClick={onNewPlan}
            className="h-9 gap-1.5 rounded-full px-3.5 text-xs"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            New plan
          </Button>
        )}
        <DesktopHeaderNotifications />
      </div>
    </header>
  );
}
