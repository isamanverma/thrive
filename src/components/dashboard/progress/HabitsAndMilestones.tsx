"use client";

import {
  Award,
  Dumbbell,
  Flame,
  TrendingDown,
  Trophy,
  UtensilsCrossed,
} from "lucide-react";

import { MACRO_COLORS, STATUS_COLORS } from "@/lib/macroColors";
import type {
  ProgressMilestone,
  ProgressNutritionSummary,
  ProgressWorkoutSummary,
} from "@/lib/progress";
import { cn } from "@/lib/utils";

interface HabitsAndMilestonesProps {
  nutrition: ProgressNutritionSummary;
  workouts: ProgressWorkoutSummary;
  milestones: ProgressMilestone[];
}

const milestoneIcons: Record<
  ProgressMilestone["id"],
  typeof Flame
> = {
  streak: Flame,
  weight_change: TrendingDown,
  weigh_ins: Trophy,
};

/** Today's habit bars + milestone cards. */
export function HabitsAndMilestones({
  nutrition,
  workouts,
  milestones,
}: HabitsAndMilestonesProps) {
  const exerciseUnit =
    workouts.todayTotal > 0
      ? workouts.todayActivities > 0
        ? "sessions"
        : "exercises"
      : "rest day";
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
      unit: exerciseUnit,
      icon: Dumbbell,
      iconClass: MACRO_COLORS.protein.text,
      dotClass: MACRO_COLORS.protein.bg,
      note:
        workouts.todayActivities > 0 || workouts.todaySkipped > 0
          ? workouts.todayActivities > 0
            ? `${workouts.todayActivities} ${workouts.todayActivities === 1 ? "activity" : "activities"} logged${workouts.todaySkipped > 0 ? ` · ${workouts.todaySkipped} skipped` : ""}`
            : `${workouts.todaySkipped} skipped`
          : undefined,
    },
  ];

  const nextMilestone = milestones.find((milestone) => !milestone.earned);
  const earnedCount = milestones.filter((milestone) => milestone.earned).length;

  return (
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
                {"note" in habit && habit.note && (
                  <p className="mt-1.5 text-[11px] text-muted-foreground">
                    {habit.note}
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
                ? STATUS_COLORS.warning.softBg
                : STATUS_COLORS.good.softBg,
              nextMilestone
                ? STATUS_COLORS.warning.text
                : STATUS_COLORS.good.text,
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
                    ? cn(
                        STATUS_COLORS.good.border,
                        "bg-emerald-500/[0.04]",
                      )
                    : "border-border/60",
                )}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-lg bg-muted/60",
                      milestone.earned
                        ? STATUS_COLORS.good.text
                        : "text-muted-foreground",
                    )}
                  >
                    <Icon className="size-3.5" />
                  </span>
                  <h3 className="truncate text-xs font-semibold">
                    {milestone.title}
                  </h3>
                  {milestone.earned && (
                    <span
                      className={cn(
                        "ml-auto shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-semibold",
                        STATUS_COLORS.good.softBg,
                        STATUS_COLORS.good.text,
                      )}
                    >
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
  );
}
