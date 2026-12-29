"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ExternalLink,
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
import {
  fetchExerciseDetail,
  peekExerciseDetail,
} from "@/lib/exerciseCatalogClient";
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
  onBack?: () => void;
  backLabel?: string;
}

export function ExerciseDetailSheet({
  exercise,
  open,
  onOpenChange,
  onBack,
  backLabel = "Back",
}: ExerciseDetailSheetProps) {
  const initialDetail = exercise?.id
    ? peekExerciseDetail(exercise.id)
    : null;
  const [detail, setDetail] = useState<ExerciseDetail | null>(initialDetail);
  const [isLoading, setIsLoading] = useState(initialDetail === null);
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
        setGifFailed(false);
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
        <SheetHeader className="shrink-0 gap-1.5 border-b border-border/60 p-6 pr-14 text-left">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="-ml-1 mb-0.5 inline-flex w-fit items-center gap-1 rounded-md px-1 py-0.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              {backLabel}
            </button>
          )}
          <p className="text-xs text-muted-foreground">
            {formatExerciseLabel(exercise.bodyPart)} · Target:{" "}
            {formatExerciseLabel(exercise.target)} ·{" "}
            {formatExerciseLabel(exercise.equipment)}
          </p>
          <SheetTitle className="font-heading text-xl font-semibold leading-tight tracking-tight">
            {exercise.name}
          </SheetTitle>
          <SheetDescription className="sr-only">
            Exercise demonstration, muscles worked, and step-by-step
            instructions for {exercise.name}.
          </SheetDescription>
        </SheetHeader>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-6">
          <div className="overflow-hidden rounded-2xl border border-border/60 bg-white">
            <div className="relative mx-auto aspect-square w-full max-w-[280px] bg-white">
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
            <p className="border-t border-zinc-200 bg-white px-3 py-2 text-center text-[10px] text-zinc-500">
              {gifFailed ? "Thumbnail preview" : "Animated demonstration"} ·{" "}
              {EXERCISE_MEDIA_ATTRIBUTION}
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-4 border-y border-border/60 py-3 text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">Equipment</dt>
              <dd className="mt-1 font-medium">
                {formatExerciseLabel(exercise.equipment)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Muscles worked</dt>
              <dd className="mt-1 font-medium">
                {formatExerciseLabel(exercise.muscleGroup)}
                {secondary.length > 0 && (
                  <span className="font-normal text-muted-foreground">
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
              <div
                className="space-y-2"
                role="status"
                aria-label="Loading instructions"
              >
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
                <AlertCircle
                  className="mt-0.5 size-3.5 shrink-0"
                  aria-hidden="true"
                />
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
                      className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-semibold text-muted-foreground"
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
      </SheetContent>
    </Sheet>
  );
}
