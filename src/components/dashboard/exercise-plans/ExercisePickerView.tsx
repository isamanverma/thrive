"use client";

import { AlertCircle, Loader2, Plus, RefreshCw, SearchX } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  formatExerciseLabel,
  inferExerciseCategory,
} from "@/lib/exerciseLabels";
import { EXERCISE_MEDIA_ATTRIBUTION, type ExerciseSummary } from "@/lib/exerciseTypes";

import { ExerciseLibraryFilters } from "./ExerciseLibraryFilters";
import { ExerciseThumbnail } from "./ExerciseThumbnail";
import { useExerciseLibrary } from "./hooks/useExerciseLibrary";

export interface ExercisePickerViewProps {
  onSelect: (exercise: ExerciseSummary) => void;
}

export function ExercisePickerView({ onSelect }: ExercisePickerViewProps) {
  const library = useExerciseLibrary(30);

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

      <p className="text-xs text-muted-foreground" aria-live="polite">
        {library.isLoading
          ? "Loading exercises…"
          : `${library.total.toLocaleString("en-US")} ${
              library.total === 1 ? "exercise" : "exercises"
            }${library.hasFilters ? " match your filters" : ""}`}
      </p>

      {library.error && library.items.length === 0 ? (
        <div
          role="alert"
          className="flex flex-col items-start rounded-xl border border-destructive/25 bg-card px-4 py-6"
        >
          <p className="text-sm font-medium">Couldn&apos;t load exercises.</p>
          <p className="mt-1 text-xs text-muted-foreground">{library.error}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={library.retry}
            className="mt-3 gap-1.5 rounded-full"
          >
            <RefreshCw className="size-3.5" aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : library.isLoading ? (
        <div className="space-y-2" aria-busy="true" aria-label="Loading exercises">
          {Array.from({ length: 6 }, (_, index) => (
            <div
              key={index}
              className="flex items-center gap-3 rounded-xl border border-border/60 bg-card p-2.5"
            >
              <div className="size-11 animate-pulse rounded-lg bg-muted" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3.5 w-2/3 animate-pulse rounded-full bg-muted" />
                <div className="h-3 w-1/2 animate-pulse rounded-full bg-muted" />
              </div>
            </div>
          ))}
        </div>
      ) : library.items.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-border/70 px-5 py-10 text-center">
          <SearchX className="size-5 text-muted-foreground" aria-hidden="true" />
          <p className="mt-2 text-sm font-medium">No exercises match those filters.</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={library.resetFilters}
            className="mt-3 rounded-full"
          >
            Clear filters
          </Button>
        </div>
      ) : (
        <>
          <ul className="divide-y divide-border/60 overflow-hidden rounded-xl border border-border/60 bg-card">
            {library.items.map((exercise) => (
              <li key={exercise.id}>
                <button
                  type="button"
                  onClick={() => onSelect(exercise)}
                  className="group flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/40"
                >
                  <ExerciseThumbnail
                    image={exercise.image}
                    alt=""
                    name={exercise.name}
                    category={inferExerciseCategory(exercise.bodyPart, exercise.name)}
                    muscleGroup={exercise.target}
                    className="size-11 rounded-lg border border-border/50"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">
                      {exercise.name}
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                      {formatExerciseLabel(exercise.target)} ·{" "}
                      {formatExerciseLabel(exercise.equipment)} ·{" "}
                      {formatExerciseLabel(exercise.bodyPart)}
                    </span>
                  </span>
                  <Plus
                    className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
                    aria-hidden="true"
                  />
                </button>
              </li>
            ))}
          </ul>

          {library.hasMore && (
            <div className="flex flex-col items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void library.loadMore()}
                disabled={library.isLoadingMore}
                className="gap-1.5 rounded-full"
              >
                {library.isLoadingMore && (
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                )}
                Load more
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

      <p className="border-t border-border/60 pt-3 text-[11px] leading-relaxed text-muted-foreground">
        Exercise media {EXERCISE_MEDIA_ATTRIBUTION}.
      </p>
    </div>
  );
}
