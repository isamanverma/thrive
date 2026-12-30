"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Dumbbell,
  Loader2,
  PenLine,
  Plus,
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
import { Input } from "@/components/ui/input";
import {
  EXERCISE_CATEGORIES,
  type ExerciseCategory,
  type ExercisePlanItemDraft,
} from "@/lib/exercisePlans";
import {
  formatExerciseLabel,
  inferExerciseCategory,
} from "@/lib/exerciseLabels";
import type { ExerciseSummary } from "@/lib/exerciseTypes";
import { cn } from "@/lib/utils";

import { ExercisePickerView } from "./ExercisePickerView";

export interface AddExerciseInput {
  draft: ExercisePlanItemDraft;
}

export interface AddExerciseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultDayOfWeek: number;
  onAdd: (input: AddExerciseInput) => Promise<boolean>;
}

type AddMode = "library" | "custom";

const fieldClass =
  "h-9 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none transition-colors hover:border-primary/40 focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/15";

function normalizeDay(day: number): number {
  if (!Number.isInteger(day)) return 0;
  return ((day % 7) + 7) % 7;
}

function parseOptionalInt(raw: string): number | null | "invalid" {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (!/^\d+$/.test(trimmed)) return "invalid";
  const value = Number(trimmed);
  return Number.isSafeInteger(value) ? value : "invalid";
}

export function AddExerciseDialog({
  open,
  onOpenChange,
  defaultDayOfWeek,
  onAdd,
}: AddExerciseDialogProps) {
  const dayOfWeek = normalizeDay(defaultDayOfWeek);
  const [mode, setMode] = useState<AddMode>("library");
  const [customName, setCustomName] = useState("");
  const [customCategory, setCustomCategory] =
    useState<ExerciseCategory>("strength");
  const [customMuscleGroup, setCustomMuscleGroup] = useState("");
  const [customSets, setCustomSets] = useState("3");
  const [customReps, setCustomReps] = useState("10");
  const [customMinutes, setCustomMinutes] = useState("");
  const [customNotes, setCustomNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setMode("library");
    setCustomName("");
    setCustomCategory("strength");
    setCustomMuscleGroup("");
    setCustomSets("3");
    setCustomReps("10");
    setCustomMinutes("");
    setCustomNotes("");
    setIsSubmitting(false);
    setError(null);
  }, [open]);

  const submitDraft = async (draft: ExercisePlanItemDraft) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setError(null);
    try {
      const ok = await onAdd({
        draft: { ...draft, dayOfWeek },
      });
      if (ok) {
        onOpenChange(false);
      } else {
        setError("Couldn't add that exercise. Try again.");
      }
    } catch {
      setError("Couldn't add that exercise. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePickLibrary = (exercise: ExerciseSummary) => {
    void submitDraft({
      dayOfWeek,
      name: exercise.name,
      exerciseId: exercise.id,
      category: inferExerciseCategory(exercise.bodyPart, exercise.name),
      muscleGroup: exercise.target,
      sets: 3,
      reps: 10,
    });
  };

  const handleCustomSubmit = () => {
    const name = customName.trim();
    if (!name) {
      setError("Exercise name is required.");
      return;
    }
    if (name.length > 120) {
      setError("Exercise name must be 120 characters or fewer.");
      return;
    }
    const sets = parseOptionalInt(customSets);
    if (sets === "invalid" || (sets !== null && (sets < 1 || sets > 100))) {
      setError("Sets must be a whole number between 1 and 100.");
      return;
    }
    const reps = parseOptionalInt(customReps);
    if (reps === "invalid" || (reps !== null && (reps < 1 || reps > 200))) {
      setError("Reps must be a whole number between 1 and 200.");
      return;
    }
    const minutes = parseOptionalInt(customMinutes);
    if (
      minutes === "invalid" ||
      (minutes !== null && (minutes < 1 || minutes > 300))
    ) {
      setError("Minutes must be a whole number between 1 and 300.");
      return;
    }
    if (customNotes.trim().length > 500) {
      setError("Notes must be 500 characters or fewer.");
      return;
    }
    void submitDraft({
      dayOfWeek,
      name,
      exerciseId: null,
      category: customCategory,
      muscleGroup: customMuscleGroup.trim() || null,
      sets,
      reps,
      durationMinutes: minutes,
      notes: customNotes.trim() || null,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92dvh] w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
        <DialogHeader className="shrink-0 gap-1 border-b border-border/60 px-6 py-5 pr-14 text-left">
          <DialogTitle className="font-heading text-lg font-semibold tracking-tight">
            Add exercise
          </DialogTitle>
          <DialogDescription>
            Add one exercise to your schedule.
          </DialogDescription>
        </DialogHeader>

        <div className="shrink-0 border-b border-border/60 px-6 py-3">
          <div
            role="tablist"
            aria-label="Exercise source"
            className="inline-flex rounded-full border border-border/70 bg-muted/40 p-1"
          >
            <button
              type="button"
              role="tab"
              id="add-exercise-tab-library"
              aria-selected={mode === "library"}
              aria-controls="add-exercise-panel"
              onClick={() => {
                setMode("library");
                setError(null);
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                mode === "library"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Dumbbell className="size-3.5" aria-hidden="true" />
              From library
            </button>
            <button
              type="button"
              role="tab"
              id="add-exercise-tab-custom"
              aria-selected={mode === "custom"}
              aria-controls="add-exercise-panel"
              onClick={() => {
                setMode("custom");
                setError(null);
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                mode === "custom"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <PenLine className="size-3.5" aria-hidden="true" />
              Custom exercise
            </button>
          </div>
        </div>

        <div
          id="add-exercise-panel"
          role="tabpanel"
          aria-labelledby={
            mode === "library"
              ? "add-exercise-tab-library"
              : "add-exercise-tab-custom"
          }
          className={cn(
            "min-h-0 flex-1 overflow-y-auto px-6",
            mode === "library" ? "py-4" : "py-5",
          )}
        >
          {mode === "library" ? (
            <ExercisePickerView
              onSelect={(exercise) => {
                if (!isSubmitting) handlePickLibrary(exercise);
              }}
            />
          ) : (
            <div className="space-y-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-muted-foreground">
                  Exercise name
                </span>
                <Input
                  value={customName}
                  onChange={(event) => {
                    setCustomName(event.target.value);
                    setError(null);
                  }}
                  placeholder="e.g. Bulgarian Split Squat"
                  maxLength={120}
                  autoFocus
                  className="h-9 rounded-xl text-sm"
                />
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-muted-foreground">
                    Category
                  </span>
                  <select
                    value={customCategory}
                    onChange={(event) =>
                      setCustomCategory(
                        event.target.value as ExerciseCategory,
                      )
                    }
                    className={fieldClass}
                  >
                    {EXERCISE_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {formatExerciseLabel(category)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-muted-foreground">
                    Muscle group (optional)
                  </span>
                  <Input
                    value={customMuscleGroup}
                    onChange={(event) =>
                      setCustomMuscleGroup(event.target.value)
                    }
                    placeholder="e.g. Quads"
                    maxLength={80}
                    className="h-9 rounded-xl text-sm"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-muted-foreground">
                    Sets
                  </span>
                  <Input
                    inputMode="numeric"
                    value={customSets}
                    onChange={(event) => {
                      setCustomSets(event.target.value);
                      setError(null);
                    }}
                    placeholder="—"
                    className="h-9 rounded-xl text-sm"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-muted-foreground">
                    Reps
                  </span>
                  <Input
                    inputMode="numeric"
                    value={customReps}
                    onChange={(event) => {
                      setCustomReps(event.target.value);
                      setError(null);
                    }}
                    placeholder="—"
                    className="h-9 rounded-xl text-sm"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-muted-foreground">
                    Minutes (optional)
                  </span>
                  <Input
                    inputMode="numeric"
                    value={customMinutes}
                    onChange={(event) => {
                      setCustomMinutes(event.target.value);
                      setError(null);
                    }}
                    placeholder="—"
                    className="h-9 rounded-xl text-sm"
                  />
                </label>
                <label className="block space-y-1.5 sm:col-span-2">
                  <span className="text-xs font-medium text-muted-foreground">
                    Notes (optional)
                  </span>
                  <textarea
                    value={customNotes}
                    onChange={(event) => {
                      setCustomNotes(event.target.value);
                      setError(null);
                    }}
                    rows={2}
                    maxLength={500}
                    placeholder="Tempo, load, or form cues…"
                    className="w-full resize-y rounded-xl border border-input bg-background px-3.5 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground hover:border-primary/40 focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/15"
                  />
                </label>
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-xl border border-destructive/25 bg-destructive/[0.05] px-3 py-2.5 text-xs font-medium text-destructive"
            >
              <AlertCircle
                className="mt-0.5 size-3.5 shrink-0"
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
          )}
        </div>

        {mode === "custom" && (
          <DialogFooter className="shrink-0 gap-2 border-t border-border/60 px-6 py-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
              className="rounded-full"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleCustomSubmit}
              disabled={isSubmitting}
              className="rounded-full"
            >
              {isSubmitting ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Plus className="size-4" aria-hidden="true" />
              )}
              Add exercise
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
