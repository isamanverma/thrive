"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ExternalLink,
  Loader2,
  RefreshCw,
  Trash2,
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
import type { ExercisePlanItemView } from "@/lib/exercisePlans";
import { cn } from "@/lib/utils";
import {
  EXERCISE_MEDIA_ATTRIBUTION,
  type ExerciseDetail,
  type ExerciseSummary,
} from "@/lib/exerciseTypes";

export interface ExerciseDetailSheetProps {
  exercise: ExerciseSummary | null;
  /** Plan item context; enables per-exercise sets/reps editing. */
  item?: ExercisePlanItemView | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onBack?: () => void;
  backLabel?: string;
  onSaveSetsReps?: (
    sets: number | null,
    reps: number | null,
  ) => Promise<boolean | void> | boolean | void;
  onDelete?: () => void;
}

function parseMetric(raw: string): number | null | "invalid" {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (!/^\d+$/.test(trimmed)) return "invalid";
  const value = Number(trimmed);
  return Number.isSafeInteger(value) ? value : "invalid";
}

export function ExerciseDetailSheet({
  exercise,
  item = null,
  open,
  onOpenChange,
  onBack,
  backLabel = "Back",
  onSaveSetsReps,
  onDelete,
}: ExerciseDetailSheetProps) {
  const initialDetail = exercise?.id
    ? peekExerciseDetail(exercise.id)
    : null;
  const [detail, setDetail] = useState<ExerciseDetail | null>(initialDetail);
  const [isLoading, setIsLoading] = useState(
    initialDetail === null && Boolean(exercise?.id),
  );
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [gifFailed, setGifFailed] = useState(false);
  const [setsInput, setSetsInput] = useState(
    item?.sets == null ? "" : String(item.sets),
  );
  const [repsInput, setRepsInput] = useState(
    item?.reps == null ? "" : String(item.reps),
  );
  const [isSavingSetsReps, setIsSavingSetsReps] = useState(false);
  const [setsRepsError, setSetsRepsError] = useState<string | null>(null);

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

  useEffect(() => {
    setSetsInput(item?.sets == null ? "" : String(item.sets));
    setRepsInput(item?.reps == null ? "" : String(item.reps));
    setSetsRepsError(null);
  }, [item?.id, item?.sets, item?.reps]);

  if (!exercise && !item) {
    return (
      <Sheet open={false} onOpenChange={onOpenChange}>
        <SheetContent side="right" className="w-full sm:max-w-lg" />
      </Sheet>
    );
  }

  const isOpen = open;
  const title = exercise?.name ?? item?.name ?? "Exercise";
  const eyebrow = exercise
    ? `${formatExerciseLabel(exercise.bodyPart)} · Target: ${formatExerciseLabel(exercise.target)} · ${formatExerciseLabel(exercise.equipment)}`
    : `Custom exercise · ${formatExerciseLabel(item?.category ?? "strength")}`;
  const steps = detail?.steps?.length ? detail.steps : [];
  const instructions = detail?.instructions?.trim() ?? "";
  const secondary = detail?.secondaryMuscles ?? [];
  const mediaSrc = exercise
    ? gifFailed
      ? exercise.image
      : detail?.gifUrl ?? exercise.gifUrl
    : "";
  const canEditSetsReps = Boolean(item && onSaveSetsReps);
  const currentSets = item?.sets == null ? "" : String(item.sets);
  const currentReps = item?.reps == null ? "" : String(item.reps);

  const handleSaveSetsReps = async () => {
    if (!item || !onSaveSetsReps || isSavingSetsReps) return;
    const sets = parseMetric(setsInput);
    if (sets === "invalid" || (sets !== null && (sets < 1 || sets > 100))) {
      setSetsRepsError("Sets must be a whole number between 1 and 100.");
      return;
    }
    const reps = parseMetric(repsInput);
    if (reps === "invalid" || (reps !== null && (reps < 1 || reps > 200))) {
      setSetsRepsError("Reps must be a whole number between 1 and 200.");
      return;
    }
    if (sets === item.sets && reps === item.reps) {
      setSetsRepsError(null);
      return;
    }
    setSetsRepsError(null);
    setIsSavingSetsReps(true);
    try {
      const result = await onSaveSetsReps(sets, reps);
      if (result === false) {
        setSetsRepsError("Couldn't save sets and reps. Try again.");
      }
    } catch {
      setSetsRepsError("Couldn't save sets and reps. Try again.");
    } finally {
      setIsSavingSetsReps(false);
    }
  };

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
          <p className="text-xs text-muted-foreground">{eyebrow}</p>
          <SheetTitle className="font-heading text-xl font-semibold leading-tight tracking-tight">
            {title}
          </SheetTitle>
          <SheetDescription className="sr-only">
            {exercise
              ? `Exercise demonstration, muscles worked, step-by-step instructions, and sets and reps for ${title}.`
              : `Details and sets and reps for ${title}.`}
          </SheetDescription>
        </SheetHeader>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-6">
          {exercise && (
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
          )}

          {item && (
            <section
              aria-label="Sets and reps"
              className="rounded-2xl border border-border/60 bg-card/60 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-heading text-sm font-semibold tracking-tight">
                  Sets &amp; reps
                </h3>
                {isSavingSetsReps && (
                  <Loader2
                    className="mt-0.5 size-3.5 shrink-0 animate-spin text-muted-foreground"
                    aria-label="Saving"
                  />
                )}
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3">
                <label
                  className={cn(
                    "block rounded-xl border border-border/60 bg-background px-3 py-2 transition-colors focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/15",
                    !canEditSetsReps && "opacity-70",
                  )}
                >
                  <span className="block text-[11px] text-muted-foreground">
                    Sets
                  </span>
                  <input
                    inputMode="numeric"
                    value={setsInput}
                    onChange={(event) => {
                      setSetsInput(event.target.value);
                      setSetsRepsError(null);
                    }}
                    onBlur={() => {
                      if (canEditSetsReps) void handleSaveSetsReps();
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        void handleSaveSetsReps();
                      }
                      if (event.key === "Escape") {
                        event.preventDefault();
                        event.stopPropagation();
                        setSetsInput(currentSets);
                        setSetsRepsError(null);
                      }
                    }}
                    disabled={!canEditSetsReps || isSavingSetsReps}
                    aria-label={`Sets for ${title}`}
                    placeholder="—"
                    className="mt-0.5 w-full bg-transparent text-lg font-semibold leading-tight tabular-nums text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-default"
                  />
                </label>
                <label
                  className={cn(
                    "block rounded-xl border border-border/60 bg-background px-3 py-2 transition-colors focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/15",
                    !canEditSetsReps && "opacity-70",
                  )}
                >
                  <span className="block text-[11px] text-muted-foreground">
                    Reps
                  </span>
                  <input
                    inputMode="numeric"
                    value={repsInput}
                    onChange={(event) => {
                      setRepsInput(event.target.value);
                      setSetsRepsError(null);
                    }}
                    onBlur={() => {
                      if (canEditSetsReps) void handleSaveSetsReps();
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        void handleSaveSetsReps();
                      }
                      if (event.key === "Escape") {
                        event.preventDefault();
                        event.stopPropagation();
                        setRepsInput(currentReps);
                        setSetsRepsError(null);
                      }
                    }}
                    disabled={!canEditSetsReps || isSavingSetsReps}
                    aria-label={`Reps for ${title}`}
                    placeholder="—"
                    className="mt-0.5 w-full bg-transparent text-lg font-semibold leading-tight tabular-nums text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-default"
                  />
                </label>
              </div>

              {setsRepsError && (
                <p
                  role="alert"
                  className="mt-2 flex items-center gap-1.5 text-xs text-destructive"
                >
                  <AlertCircle
                    className="size-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  {setsRepsError}
                </p>
              )}
            </section>
          )}

          {exercise && (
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
          )}

          {item?.notes?.trim() && (
            <section aria-label="Notes" className="space-y-2">
              <h3 className="font-heading text-sm font-semibold tracking-tight">
                Notes
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {item.notes.trim()}
              </p>
            </section>
          )}

          {exercise && (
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
          )}

          {item && onDelete && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onDelete}
              className="w-full gap-1.5 rounded-full border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
              Delete exercise
            </Button>
          )}

          {exercise && (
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
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
