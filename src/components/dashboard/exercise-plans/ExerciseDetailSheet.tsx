"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  ExternalLink,
  Loader2,
  Plus,
  RefreshCw,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { fetchExerciseDetail } from "@/lib/exerciseCatalogClient";
import { formatExerciseLabel } from "@/lib/exerciseLabels";
import {
  EXERCISE_MEDIA_ATTRIBUTION,
  type ExerciseDetail,
  type ExerciseSummary,
} from "@/lib/exerciseTypes";

export interface ExerciseDetailSheetProps {
  exercise: ExerciseSummary | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddToPlan?: (exercise: ExerciseSummary) => void;
}

export function ExerciseDetailSheet({
  exercise,
  open,
  onOpenChange,
  onAddToPlan,
}: ExerciseDetailSheetProps) {
  const [detail, setDetail] = useState<ExerciseDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [gifFailed, setGifFailed] = useState(false);

  const exerciseId = exercise?.id ?? null;

  useEffect(() => {
    if (!open || !exerciseId) return;
    const controller = new AbortController();
    let active = true;
    fetchExerciseDetail(exerciseId, { signal: controller.signal })
      .then((result) => {
        if (!active) return;
        setDetail(result);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Failed to load exercise.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [exerciseId, open, reloadKey]);

  if (!exercise) {
    return (
      <Sheet open={false} onOpenChange={onOpenChange}>
        <SheetContent side="right" className="w-full sm:max-w-lg" />
      </Sheet>
    );
  }

  const isOpen = open && exercise !== null;
  const steps = detail?.steps?.length ? detail.steps : [];
  const instructions = detail?.instructions?.trim() ?? "";
  const secondary = detail?.secondaryMuscles ?? [];
  const mediaSrc = gifFailed ? exercise.image : exercise.gifUrl;

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 overflow-hidden p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-lg"
      >
        <SheetHeader className="shrink-0 gap-2 border-b border-border/60 p-6 pr-14 text-left">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-medium text-muted-foreground">
            <span>{formatExerciseLabel(exercise.bodyPart)}</span>
            <span aria-hidden="true">·</span>
            <span>Target: {formatExerciseLabel(exercise.target)}</span>
            <span aria-hidden="true">·</span>
            <span>{formatExerciseLabel(exercise.equipment)}</span>
          </div>
          <SheetTitle className="font-heading text-xl font-semibold leading-tight tracking-tight">
            {exercise.name}
          </SheetTitle>
          <SheetDescription className="sr-only">
            Exercise demonstration, muscles worked, and step-by-step
            instructions for {exercise.name}.
          </SheetDescription>
        </SheetHeader>

        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-6">
          <div className="overflow-hidden rounded-2xl border border-border/60 bg-muted/30">
            <div className="relative mx-auto aspect-square w-full max-w-[280px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={mediaSrc}
                alt={`${exercise.name} demonstration`}
                width={180}
                height={180}
                className="size-full object-contain"
                onError={() => setGifFailed(true)}
              />
            </div>
            <p className="border-t border-border/50 px-3 py-2 text-center text-[10px] text-muted-foreground">
              {gifFailed ? "Thumbnail preview" : "Animated demonstration"} ·{" "}
              {EXERCISE_MEDIA_ATTRIBUTION}
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl border border-border/60 bg-card p-3">
              <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Target
              </dt>
              <dd className="mt-1 font-medium">
                {formatExerciseLabel(exercise.target)}
              </dd>
            </div>
            <div className="rounded-xl border border-border/60 bg-card p-3">
              <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Equipment
              </dt>
              <dd className="mt-1 font-medium">
                {formatExerciseLabel(exercise.equipment)}
              </dd>
            </div>
            <div className="col-span-2 rounded-xl border border-border/60 bg-card p-3">
              <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Muscles worked
              </dt>
              <dd className="mt-1 text-sm leading-relaxed">
                {formatExerciseLabel(exercise.muscleGroup)}
                {secondary.length > 0 && (
                  <span className="text-muted-foreground">
                    {" "}
                    · {secondary.map(formatExerciseLabel).join(", ")}
                  </span>
                )}
              </dd>
            </div>
          </dl>

          <section aria-label="How to do this exercise" className="space-y-3">
            <h3 className="font-heading text-sm font-semibold tracking-tight">
              How to do it
            </h3>
            {isLoading ? (
              <div className="space-y-2" role="status" aria-label="Loading instructions">
                {[0, 1, 2, 3].map((index) => (
                  <div
                    key={index}
                    className="h-4 animate-pulse rounded-full bg-muted"
                    style={{ width: `${90 - index * 12}%` }}
                  />
                ))}
              </div>
            ) : error ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-destructive/25 bg-destructive/[0.05] px-3 py-2.5 text-xs text-destructive"
              >
                <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p>{error}</p>
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    className="mt-1 h-6 px-0 text-destructive hover:bg-transparent hover:text-destructive"
                    onClick={() => {
                      setError(null);
                      setIsLoading(true);
                      setReloadKey((key) => key + 1);
                    }}
                  >
                    <RefreshCw className="size-3" aria-hidden="true" />
                    Try again
                  </Button>
                </div>
              </div>
            ) : steps.length > 0 ? (
              <ol className="space-y-2.5">
                {steps.map((step, index) => (
                  <li key={index} className="flex gap-3 text-sm leading-relaxed">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-semibold text-primary"
                    >
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            ) : instructions ? (
              <p className="text-sm leading-relaxed text-muted-foreground">
                {instructions}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                No instructions available for this exercise.
              </p>
            )}
            {isLoading && (
              <span className="sr-only" role="status">
                Loading instructions…
              </span>
            )}
          </section>

          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Exercise data from{" "}
            <a
              href="https://github.com/hasaneyldrm/exercises-dataset"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-0.5 font-medium text-primary underline-offset-4 hover:underline"
            >
              exercises-dataset
              <ExternalLink className="size-2.5" aria-hidden="true" />
            </a>{" "}
            (MIT). Media {EXERCISE_MEDIA_ATTRIBUTION}.
          </p>
        </div>

        {onAddToPlan && (
          <div className="shrink-0 border-t border-border/60 bg-popover p-4 sm:p-6">
            <Button
              type="button"
              className="w-full rounded-full"
              onClick={() => onAddToPlan(exercise)}
            >
              {isLoading ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Plus className="size-4" aria-hidden="true" />
              )}
              Add to plan
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
