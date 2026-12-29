"use client";

import { ArrowRight, Layers, Loader2, LibraryBig } from "lucide-react";

import { BlurFade } from "@/components/magicui/blur-fade";
import { Button } from "@/components/ui/button";

export interface ExercisePlansEmptyStateProps {
  busy?: boolean;
  onChoosePlan: () => void;
  onSeedStarterPlans: () => void;
}

export function ExercisePlansEmptyState({
  busy = false,
  onChoosePlan,
  onSeedStarterPlans,
}: ExercisePlansEmptyStateProps) {
  return (
    <BlurFade delay={0.06}>
      <div className="rounded-2xl border border-border/70 bg-card px-6 py-10 sm:px-8 sm:py-12">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          <LibraryBig className="mr-1 inline size-3.5" aria-hidden="true" />
          1,324 exercise demos ready
        </p>
        <h2 className="mt-1 font-heading text-xl font-semibold tracking-tight sm:text-2xl">
          Start with a plan.
        </h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          Pick a ready-made routine, build your own from the library, and check
          off exercises as you go. You can change it whenever you like.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            onClick={onChoosePlan}
            className="gap-1.5 rounded-full px-4"
          >
            Choose a routine
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onSeedStarterPlans}
            disabled={busy}
            className="gap-1.5 rounded-full px-4"
          >
            {busy ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Layers className="size-3.5" aria-hidden="true" />
            )}
            Add starter plans
          </Button>
        </div>
      </div>
    </BlurFade>
  );
}
