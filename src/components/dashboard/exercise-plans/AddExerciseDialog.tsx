"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Loader2, Plus } from "lucide-react";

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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DAY_LABELS, type ExercisePlanView } from "@/lib/exercisePlans";
import type { ExerciseSummary } from "@/lib/exerciseTypes";
import { formatExerciseLabel } from "@/lib/exerciseLabels";

export interface AddExercisePayload {
  planId: string;
  dayOfWeek: number;
  sets: number | null;
  reps: number | null;
  durationMinutes: number | null;
  calories: number | null;
  notes: string | null;
  exercise: ExerciseSummary;
}

export interface AddExerciseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  exercise: ExerciseSummary | null;
  plans: ExercisePlanView[];
  defaultDayOfWeek: number;
  onCreatePlan?: () => void;
  onSubmit: (payload: AddExercisePayload) => Promise<boolean>;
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
  exercise,
  plans,
  defaultDayOfWeek,
  onCreatePlan,
  onSubmit,
}: AddExerciseDialogProps) {
  const defaultPlanId = useMemo(
    () =>
      plans.find((plan) => plan.isActive && !plan.completed)?.id ??
      plans.find((plan) => !plan.completed)?.id ??
      plans[0]?.id ??
      "",
    [plans],
  );
  const [planId, setPlanId] = useState(defaultPlanId);
  const [dayOfWeek, setDayOfWeek] = useState(String(defaultDayOfWeek));
  const [sets, setSets] = useState("3");
  const [reps, setReps] = useState("10");
  const [durationMinutes, setDurationMinutes] = useState("");
  const [calories, setCalories] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setPlanId(defaultPlanId);
    setDayOfWeek(String(defaultDayOfWeek));
    setSets("3");
    setReps("10");
    setDurationMinutes("");
    setCalories("");
    setNotes("");
    setError(null);
    setIsSaving(false);
  }, [open, exercise?.id, defaultPlanId, defaultDayOfWeek]);

  const handleSubmit = async () => {
    if (!exercise || isSaving) return;
    if (!planId) {
      setError("Create a plan before adding exercises.");
      return;
    }
    const parsedSets = parseOptionalInt(sets);
    const parsedReps = parseOptionalInt(reps);
    const parsedDuration = parseOptionalInt(durationMinutes);
    const parsedCalories = parseOptionalInt(calories);
    if (parsedSets === "invalid" || (parsedSets !== null && (parsedSets < 1 || parsedSets > 100))) {
      setError("Sets must be a whole number between 1 and 100.");
      return;
    }
    if (parsedReps === "invalid" || (parsedReps !== null && (parsedReps < 1 || parsedReps > 200))) {
      setError("Reps must be a whole number between 1 and 200.");
      return;
    }
    if (
      parsedDuration === "invalid" ||
      (parsedDuration !== null && (parsedDuration < 1 || parsedDuration > 300))
    ) {
      setError("Duration must be a whole number between 1 and 300 minutes.");
      return;
    }
    if (
      parsedCalories === "invalid" ||
      (parsedCalories !== null && (parsedCalories < 0 || parsedCalories > 5000))
    ) {
      setError("Calories must be a whole number between 0 and 5000.");
      return;
    }

    setError(null);
    setIsSaving(true);
    try {
      const ok = await onSubmit({
        planId,
        dayOfWeek: Number(dayOfWeek),
        sets: parsedSets,
        reps: parsedReps,
        durationMinutes: parsedDuration,
        calories: parsedCalories,
        notes: notes.trim() || null,
        exercise,
      });
      if (ok) onOpenChange(false);
    } catch {
      setError("Couldn't add that exercise. Try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!isSaving) onOpenChange(next); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-lg font-semibold tracking-tight">
            Add to plan
          </DialogTitle>
          <DialogDescription>
            {exercise
              ? `${exercise.name} · ${formatExerciseLabel(exercise.target)} · ${formatExerciseLabel(exercise.equipment)}`
              : "Choose an exercise to add to one of your plans."}
          </DialogDescription>
        </DialogHeader>

        {plans.length === 0 ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              You don&apos;t have an exercise plan yet. Create one first, then
              add exercises from the library.
            </p>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                className="rounded-full"
                onClick={() => {
                  onOpenChange(false);
                  onCreatePlan?.();
                }}
              >
                <Plus className="size-4" aria-hidden="true" />
                New plan
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1.5">
                  <span className="text-xs font-medium text-muted-foreground">Plan</span>
                  <Select value={planId} onValueChange={setPlanId}>
                    <SelectTrigger className="h-9 w-full rounded-xl text-sm" aria-label="Plan">
                      <SelectValue placeholder="Plan" />
                    </SelectTrigger>
                    <SelectContent>
                      {plans.map((plan) => (
                        <SelectItem key={plan.id} value={plan.id}>
                          {plan.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </label>
                <label className="space-y-1.5">
                  <span className="text-xs font-medium text-muted-foreground">Day</span>
                  <Select value={dayOfWeek} onValueChange={setDayOfWeek}>
                    <SelectTrigger className="h-9 w-full rounded-xl text-sm" aria-label="Day of week">
                      <SelectValue placeholder="Day" />
                    </SelectTrigger>
                    <SelectContent>
                      {DAY_LABELS.map((label, index) => (
                        <SelectItem key={label} value={String(index)}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </label>
              </div>

              <div className="grid grid-cols-4 gap-2">
                <label className="space-y-1.5">
                  <span className="text-xs font-medium text-muted-foreground">Sets</span>
                  <Input
                    inputMode="numeric"
                    value={sets}
                    onChange={(event) => setSets(event.target.value)}
                    className="h-9 rounded-xl px-3 text-sm"
                  />
                </label>
                <label className="space-y-1.5">
                  <span className="text-xs font-medium text-muted-foreground">Reps</span>
                  <Input
                    inputMode="numeric"
                    value={reps}
                    onChange={(event) => setReps(event.target.value)}
                    className="h-9 rounded-xl px-3 text-sm"
                  />
                </label>
                <label className="space-y-1.5">
                  <span className="text-xs font-medium text-muted-foreground">Min</span>
                  <Input
                    inputMode="numeric"
                    value={durationMinutes}
                    onChange={(event) => setDurationMinutes(event.target.value)}
                    placeholder="—"
                    className="h-9 rounded-xl px-3 text-sm"
                  />
                </label>
                <label className="space-y-1.5">
                  <span className="text-xs font-medium text-muted-foreground">Kcal</span>
                  <Input
                    inputMode="numeric"
                    value={calories}
                    onChange={(event) => setCalories(event.target.value)}
                    placeholder="—"
                    className="h-9 rounded-xl px-3 text-sm"
                  />
                </label>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-muted-foreground">Notes (optional)</span>
                <Input
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="e.g. slow tempo, 60s rest"
                  className="h-9 rounded-xl text-sm"
                />
              </label>

              {error && (
                <p role="alert" className="flex items-start gap-1.5 text-xs font-medium text-destructive">
                  <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                  {error}
                </p>
              )}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={() => onOpenChange(false)}
                disabled={isSaving}
              >
                Cancel
              </Button>
              <Button
                type="button"
                className="rounded-full"
                onClick={() => void handleSubmit()}
                disabled={isSaving || !exercise}
              >
                {isSaving ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Plus className="size-4" aria-hidden="true" />
                )}
                Add exercise
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
