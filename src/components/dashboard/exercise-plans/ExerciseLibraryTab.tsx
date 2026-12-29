"use client";

import {
  AlertCircle,
  ExternalLink,
  Loader2,
  Plus,
  RefreshCw,
  SearchX,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatExerciseLabel } from "@/lib/exerciseLabels";
import { EXERCISE_MEDIA_ATTRIBUTION, type ExerciseSummary } from "@/lib/exerciseTypes";

import { ExerciseLibraryFilters } from "./ExerciseLibraryFilters";
import { ExerciseThumbnail } from "./ExerciseThumbnail";
import { useExerciseLibrary } from "./hooks/useExerciseLibrary";

export interface ExerciseLibraryTabProps {
  onOpenExercise: (exercise: ExerciseSummary) => void;
  onAddToPlan: (exercise: ExerciseSummary) => void;
}

export function ExerciseLibraryTab({
  onOpenExercise,
  onAddToPlan,
}: ExerciseLibraryTabProps) {
  const library = useExerciseLibrary(24);

  return (
    <div className="space-y-4">
      <ExerciseLibraryFilters
        query={library.query}
        onQueryChange={library.setQuery}
        bodyPart={library.bodyPart}
        onBodyPartChange={library.setBodyPart}
        equipment={library.equipment}
        onEquipmentChange={library.setEquipment}
        target={library.target}
        onTargetChange={library.setTarget}
        facets={library.facets}
        hasFilters={library.hasFilters}
        onReset={library.resetFilters}
      />

      <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <p aria-live="polite">
          {library.isLoading
            ? "Loading exercises…"
            : `${library.total.toLocaleString("en-US")} ${
                library.total === 1 ? "exercise" : "exercises"
              }${library.hasFilters ? " match your filters" : ""}`}
        </p>
        {library.items.length > 0 && !library.isLoading && (
          <span className="tabular-nums">
            Showing {library.items.length} of {library.total.toLocaleString("en-US")}
          </span>
        )}
      </div>

      {library.error && library.items.length === 0 ? (
        <div
          role="alert"
          className="flex flex-col items-start rounded-2xl border border-destructive/25 bg-card px-5 py-8"
        >
          <p className="font-heading text-base font-semibold tracking-tight">
            Couldn&apos;t load the exercise library.
          </p>
          <p className="mt-1 text-sm text-muted-foreground">{library.error}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={library.retry}
            className="mt-4 gap-1.5 rounded-full"
          >
            <RefreshCw className="size-3.5" aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : library.isLoading ? (
        <div
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
          aria-busy="true"
          aria-label="Loading exercises"
        >
          {Array.from({ length: 12 }, (_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-border/60 bg-card p-3"
            >
              <div className="aspect-square w-full animate-pulse rounded-xl bg-muted" />
              <div className="mt-3 h-3.5 w-4/5 animate-pulse rounded-full bg-muted" />
              <div className="mt-2 h-3 w-3/5 animate-pulse rounded-full bg-muted" />
            </div>
          ))}
        </div>
      ) : library.items.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-border/70 bg-card px-6 py-12 text-center">
          <span className="flex size-11 items-center justify-center rounded-full bg-muted/60 text-muted-foreground">
            <SearchX className="size-5" aria-hidden="true" />
          </span>
          <p className="mt-3 font-heading text-base font-semibold tracking-tight">
            No exercises match those filters.
          </p>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Try a different search term or clear the filters to browse all 1,324
            exercises.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={library.resetFilters}
            className="mt-4 rounded-full"
          >
            Clear filters
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {library.items.map((exercise) => (
              <article
                key={exercise.id}
                className="group relative flex min-w-0 flex-col rounded-2xl border border-border/60 bg-card p-3 transition-colors hover:border-primary/35"
              >
                <button
                  type="button"
                  onClick={() => onOpenExercise(exercise)}
                  aria-label={`View instructions for ${exercise.name}`}
                  className="flex min-w-0 flex-1 flex-col rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                >
                  <ExerciseThumbnail
                    image={exercise.image}
                    alt={exercise.name}
                    className="aspect-square w-full rounded-xl"
                  />
                  <span className="mt-3 line-clamp-2 text-sm font-semibold leading-snug tracking-tight">
                    {exercise.name}
                  </span>
                  <span className="mt-1 line-clamp-1 text-[11px] text-muted-foreground">
                    {formatExerciseLabel(exercise.target)} ·{" "}
                    {formatExerciseLabel(exercise.equipment)}
                  </span>
                  <span className="mt-2 inline-flex w-fit rounded-full bg-muted/60 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                    {formatExerciseLabel(exercise.bodyPart)}
                  </span>
                </button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  onClick={() => onAddToPlan(exercise)}
                  aria-label={`Add ${exercise.name} to a plan`}
                  className="absolute right-4 top-4 size-9 rounded-full border-border/70 bg-background/90 shadow-sm backdrop-blur-sm hover:border-primary/50 sm:size-8"
                >
                  <Plus className="size-4" aria-hidden="true" />
                </Button>
              </article>
            ))}
          </div>

          {library.hasMore && (
            <div className="flex flex-col items-center gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => void library.loadMore()}
                disabled={library.isLoadingMore}
                className="rounded-full px-5"
              >
                {library.isLoadingMore && (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                )}
                Load more exercises
              </Button>
              {library.error && (
                <p role="alert" className="flex items-center gap-1 text-xs text-destructive">
                  <AlertCircle className="size-3.5" aria-hidden="true" />
                  {library.error}
                </p>
              )}
            </div>
          )}
        </>
      )}

      <footer className="border-t border-border/60 pt-3 text-[11px] leading-relaxed text-muted-foreground">
        Exercise media {EXERCISE_MEDIA_ATTRIBUTION}. Demo GIFs load on demand.
        Data and instructions from{" "}
        <a
          href="https://github.com/hasaneyldrm/exercises-dataset"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-0.5 font-medium text-primary underline-offset-4 hover:underline"
        >
          exercises-dataset
          <ExternalLink className="size-2.5" aria-hidden="true" />
        </a>{" "}
        (MIT).
      </footer>
    </div>
  );
}
