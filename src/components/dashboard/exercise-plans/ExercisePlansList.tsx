"use client";

import {
  CheckCircle2,
  Dumbbell,
  Flame,
  HeartPulse,
  MoreHorizontal,
  Pencil,
  Play,
  RotateCcw,
  StretchHorizontal,
  Trash2,
  type LucideIcon,
} from "lucide-react";

import { BlurFade } from "@/components/magicui/blur-fade";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ExercisePlanView } from "@/lib/exercisePlans";
import { cn } from "@/lib/utils";

export interface ExercisePlansListProps {
  plans: ExercisePlanView[];
  busyPlanId: string | null;
  onOpen: (plan: ExercisePlanView) => void;
  onSetActive: (plan: ExercisePlanView) => void;
  onToggleCompleted: (plan: ExercisePlanView) => void;
  onEdit: (plan: ExercisePlanView) => void;
  onDelete: (plan: ExercisePlanView) => void;
}

function getFocusIcon(focus: string): {
  icon: LucideIcon;
  className: string;
} {
  const normalized = focus.trim().toLowerCase();
  if (normalized.includes("cardio")) {
    return {
      icon: HeartPulse,
      className: "text-rose-600 dark:text-rose-400",
    };
  }
  if (normalized.includes("flex")) {
    return {
      icon: StretchHorizontal,
      className: "text-sky-600 dark:text-sky-400",
    };
  }
  if (normalized.includes("high") || normalized.includes("hiit")) {
    return {
      icon: Flame,
      className: "text-red-600 dark:text-red-400",
    };
  }
  return { icon: Dumbbell, className: "text-primary" };
}

export function ExercisePlansList({
  plans,
  busyPlanId,
  onOpen,
  onSetActive,
  onToggleCompleted,
  onEdit,
  onDelete,
}: ExercisePlansListProps) {
  return (
    <BlurFade delay={0.1}>
      <div className="divide-y divide-border/60 overflow-hidden rounded-2xl border border-border/70 bg-card">
        {plans.map((plan) => {
          const busy = busyPlanId === plan.id;
          const focusIcon = getFocusIcon(plan.focus);
          const FocusIcon = focusIcon.icon;
          const progress = Math.max(0, Math.min(100, Math.round(plan.progress)));
          const actionLabel = plan.completed
            ? "Review"
            : plan.isActive
              ? "Continue"
              : "Open";

          return (
            <div
              key={plan.id}
              aria-busy={busy || undefined}
              className={cn(
                "group flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-muted/25 sm:gap-4 sm:px-5 sm:py-4",
                busy && "opacity-70",
                plan.completed && "bg-muted/10",
              )}
            >
              <span
                aria-hidden="true"
                className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted/60"
              >
                <FocusIcon className={cn("size-4", focusIcon.className)} />
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpen(plan)}
                    className="truncate rounded-sm text-left text-sm font-semibold tracking-tight transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    {plan.name}
                  </button>
                  {plan.isActive && !plan.completed && (
                    <span className="inline-flex shrink-0 items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-primary">
                      <span
                        className="size-1.5 rounded-full bg-primary"
                        aria-hidden="true"
                      />
                      Active
                    </span>
                  )}
                  {plan.completed && (
                    <CheckCircle2
                      className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                      aria-label="Completed"
                    />
                  )}
                </div>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                  {plan.focus} · {plan.difficulty} · {plan.durationMinutes} min
                  · {plan.frequencyPerWeek}×/week
                  <span className="sm:hidden">
                    {" "}
                    · {plan.completed ? "Done" : `${progress}%`}
                  </span>
                </p>
              </div>

              <div className="hidden w-24 shrink-0 sm:block">
                <div className="flex items-baseline justify-between gap-2 text-[11px]">
                  <span className="text-muted-foreground">
                    {plan.completed ? "Done" : "Progress"}
                  </span>
                  <span className="font-semibold tabular-nums text-foreground">
                    {progress}%
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label={`${plan.name} progress`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progress}
                  className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted"
                >
                  <div
                    className={cn(
                      "h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none",
                      plan.completed ? "bg-emerald-500" : "bg-primary",
                    )}
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onOpen(plan)}
                className="hidden h-8 shrink-0 rounded-full px-3 text-xs md:inline-flex"
              >
                {actionLabel}
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    disabled={busy}
                    aria-label={`Actions for ${plan.name}`}
                    className="size-9 shrink-0 rounded-full text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                  >
                    <MoreHorizontal className="size-4" aria-hidden="true" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44">
                  <DropdownMenuItem
                    disabled={plan.isActive}
                    onClick={() => onSetActive(plan)}
                  >
                    <Play aria-hidden="true" />
                    Set as active
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onEdit(plan)}>
                    <Pencil aria-hidden="true" />
                    Edit plan
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onToggleCompleted(plan)}>
                    {plan.completed ? (
                      <RotateCcw aria-hidden="true" />
                    ) : (
                      <CheckCircle2 aria-hidden="true" />
                    )}
                    {plan.completed ? "Reopen plan" : "Mark complete"}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => onDelete(plan)}
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 aria-hidden="true" />
                    Delete plan
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        })}
      </div>
    </BlurFade>
  );
}
