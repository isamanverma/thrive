"use client";

import { useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Dumbbell,
  LibraryBig,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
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
import {
  DAY_NAMES,
  EXERCISE_CATEGORIES,
  EXERCISE_DIFFICULTIES,
  EXERCISE_FOCUS_TYPES,
  type ExerciseCategory,
  type ExerciseDifficulty,
  type ExerciseFocus,
  type ExercisePlanDraft,
  type ExercisePlanView,
} from "@/lib/exercisePlans";
import {
  formatExerciseLabel,
  inferExerciseCategory,
} from "@/lib/exerciseLabels";
import type { ExerciseSummary } from "@/lib/exerciseTypes";
import { cn } from "@/lib/utils";

import { ExercisePickerView } from "./ExercisePickerView";
import { ExerciseThumbnail } from "./ExerciseThumbnail";

export interface ExercisePlanBuilderProps {
  initialPlan: ExercisePlanView | null;
  onClose: () => void;
  onBusyChange: (busy: boolean) => void;
  onCreate: (draft: ExercisePlanDraft) => Promise<boolean>;
  onUpdate: (id: string, draft: ExercisePlanDraft) => Promise<boolean>;
  onBackToTemplates?: () => void;
}

interface ItemRowForm {
  key: string;
  dayOfWeek: number;
  exerciseId: string | null;
  name: string;
  image: string | null;
  meta: string | null;
  category: ExerciseCategory;
  muscleGroup: string;
  sets: string;
  reps: string;
  durationMinutes: string;
  calories: string;
  notes: string;
}

interface PlanFormState {
  name: string;
  focus: ExerciseFocus;
  difficulty: ExerciseDifficulty;
  durationMinutes: string;
  frequencyPerWeek: string;
  description: string;
  isActive: boolean;
  items: ItemRowForm[];
}

let rowKeySeed = 0;
function nextRowKey(): string {
  rowKeySeed += 1;
  return `plan-item-${rowKeySeed}`;
}

function todayMondayIndex(): number {
  return (new Date().getDay() + 6) % 7;
}

function toFocus(value: string): ExerciseFocus {
  return (
    EXERCISE_FOCUS_TYPES.find(
      (focus) => focus.toLowerCase() === value.trim().toLowerCase(),
    ) ?? "Strength"
  );
}

function toDifficulty(value: string): ExerciseDifficulty {
  return (
    EXERCISE_DIFFICULTIES.find(
      (difficulty) => difficulty.toLowerCase() === value.trim().toLowerCase(),
    ) ?? "All Levels"
  );
}

function toCategory(value: string): ExerciseCategory {
  const normalized = value.trim().toLowerCase();
  return (
    EXERCISE_CATEGORIES.find((category) => category === normalized) ??
    "strength"
  );
}

function emptyRow(overrides: Partial<Omit<ItemRowForm, "key">> = {}): ItemRowForm {
  return {
    key: nextRowKey(),
    dayOfWeek: todayMondayIndex(),
    exerciseId: null,
    name: "",
    image: null,
    meta: null,
    category: "strength",
    muscleGroup: "",
    sets: "",
    reps: "",
    durationMinutes: "",
    calories: "",
    notes: "",
    ...overrides,
  };
}

function rowFromExercise(exercise: ExerciseSummary): ItemRowForm {
  return emptyRow({
    exerciseId: exercise.id,
    name: exercise.name,
    image: exercise.image,
    meta: `${formatExerciseLabel(exercise.target)} · ${formatExerciseLabel(exercise.equipment)}`,
    category: inferExerciseCategory(exercise.bodyPart, exercise.name),
    muscleGroup: exercise.target,
    sets: "3",
    reps: "10",
  });
}

function emptyForm(): PlanFormState {
  return {
    name: "",
    focus: "Strength",
    difficulty: "Beginner",
    durationMinutes: "45",
    frequencyPerWeek: "3",
    description: "",
    isActive: false,
    items: [],
  };
}

function formFromPlan(plan: ExercisePlanView): PlanFormState {
  const sorted = [...plan.items].sort(
    (a, b) => a.dayOfWeek - b.dayOfWeek || a.order - b.order,
  );
  return {
    name: plan.name,
    focus: toFocus(plan.focus),
    difficulty: toDifficulty(plan.difficulty),
    durationMinutes: String(plan.durationMinutes),
    frequencyPerWeek: String(plan.frequencyPerWeek),
    description: plan.description ?? "",
    isActive: plan.isActive,
    items: sorted.map((item) =>
      emptyRow({
        dayOfWeek: item.dayOfWeek,
        exerciseId: item.exerciseId,
        name: item.name,
        image: item.exercise?.image ?? null,
        meta: item.exercise
          ? `${formatExerciseLabel(item.exercise.target)} · ${formatExerciseLabel(item.exercise.equipment)}`
          : null,
        category: toCategory(item.category),
        muscleGroup: item.muscleGroup ?? "",
        sets: item.sets == null ? "" : String(item.sets),
        reps: item.reps == null ? "" : String(item.reps),
        durationMinutes:
          item.durationMinutes == null ? "" : String(item.durationMinutes),
        calories: item.calories == null ? "" : String(item.calories),
        notes: item.notes ?? "",
      }),
    ),
  };
}

function parseOptionalInt(raw: string): number | null | "invalid" {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (!/^\d+$/.test(trimmed)) return "invalid";
  const value = Number(trimmed);
  return Number.isSafeInteger(value) ? value : "invalid";
}

function validate(
  form: PlanFormState,
): { draft: ExercisePlanDraft | null; error: string | null } {
  const name = form.name.trim();
  if (!name) return { draft: null, error: "Plan name is required." };
  if (name.length > 120) {
    return { draft: null, error: "Plan name must be 120 characters or fewer." };
  }
  const duration = parseOptionalInt(form.durationMinutes);
  if (duration === null || duration === "invalid" || duration < 1 || duration > 300) {
    return {
      draft: null,
      error: "Duration must be a whole number between 1 and 300 minutes.",
    };
  }
  const frequency = parseOptionalInt(form.frequencyPerWeek);
  if (frequency === null || frequency === "invalid" || frequency < 1 || frequency > 7) {
    return {
      draft: null,
      error: "Frequency must be a whole number between 1 and 7 days per week.",
    };
  }
  if (form.description.trim().length > 500) {
    return { draft: null, error: "Description must be 500 characters or fewer." };
  }
  if (form.items.length === 0) {
    return { draft: null, error: "Add at least one exercise to your plan." };
  }
  if (form.items.length > 50) {
    return { draft: null, error: "A plan can contain at most 50 exercises." };
  }

  const dayCounts = new Map<number, number>();
  const items = [];
  for (const [index, row] of form.items.entries()) {
    const rowName = row.name.trim();
    if (!rowName) {
      return {
        draft: null,
        error: `Exercise ${index + 1} needs a name (remove it or add a name).`,
      };
    }
    if (rowName.length > 120) {
      return {
        draft: null,
        error: `Exercise ${index + 1} name must be 120 characters or fewer.`,
      };
    }
    const sets = parseOptionalInt(row.sets);
    if (sets === "invalid" || (sets !== null && (sets < 1 || sets > 100))) {
      return {
        draft: null,
        error: `${rowName}: sets must be a whole number between 1 and 100.`,
      };
    }
    const reps = parseOptionalInt(row.reps);
    if (reps === "invalid" || (reps !== null && (reps < 1 || reps > 200))) {
      return {
        draft: null,
        error: `${rowName}: reps must be a whole number between 1 and 200.`,
      };
    }
    const durationMinutes = parseOptionalInt(row.durationMinutes);
    if (
      durationMinutes === "invalid" ||
      (durationMinutes !== null && (durationMinutes < 1 || durationMinutes > 300))
    ) {
      return {
        draft: null,
        error: `${rowName}: duration must be a whole number between 1 and 300 minutes.`,
      };
    }
    const calories = parseOptionalInt(row.calories);
    if (
      calories === "invalid" ||
      (calories !== null && (calories < 0 || calories > 5000))
    ) {
      return {
        draft: null,
        error: `${rowName}: calories must be a whole number between 0 and 5000.`,
      };
    }
    if (row.notes.trim().length > 500) {
      return {
        draft: null,
        error: `${rowName}: notes must be 500 characters or fewer.`,
      };
    }
    const order = dayCounts.get(row.dayOfWeek) ?? 0;
    dayCounts.set(row.dayOfWeek, order + 1);
    items.push({
      dayOfWeek: row.dayOfWeek,
      order,
      name: rowName,
      exerciseId: row.exerciseId,
      category: row.category,
      muscleGroup: row.muscleGroup.trim() || null,
      sets,
      reps,
      durationMinutes,
      calories,
      notes: row.notes.trim() || null,
    });
  }

  return {
    draft: {
      name,
      focus: form.focus,
      difficulty: form.difficulty,
      durationMinutes: duration,
      frequencyPerWeek: frequency,
      description: form.description.trim() || null,
      isActive: form.isActive,
      items,
    },
    error: null,
  };
}

export function ExercisePlanBuilder({
  initialPlan,
  onClose,
  onBusyChange,
  onCreate,
  onUpdate,
  onBackToTemplates,
}: ExercisePlanBuilderProps) {
  const [form, setForm] = useState<PlanFormState>(() =>
    initialPlan ? formFromPlan(initialPlan) : emptyForm(),
  );
  const [showPicker, setShowPicker] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const setField = <K extends keyof Omit<PlanFormState, "items">>(
    field: K,
    value: PlanFormState[K],
  ) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    setError(null);
  };

  const updateRow = (key: string, patch: Partial<ItemRowForm>) => {
    setForm((previous) => ({
      ...previous,
      items: previous.items.map((row) =>
        row.key === key ? { ...row, ...patch } : row,
      ),
    }));
    setError(null);
  };

  const addLibraryExercise = (exercise: ExerciseSummary) => {
    if (form.items.length >= 50) {
      setError("A plan can contain at most 50 exercises.");
      setShowPicker(false);
      return;
    }
    setForm((previous) => ({
      ...previous,
      items: [...previous.items, rowFromExercise(exercise)],
    }));
    setError(null);
    setShowPicker(false);
  };

  const addCustomRow = () => {
    if (form.items.length >= 50) {
      setError("A plan can contain at most 50 exercises.");
      return;
    }
    setForm((previous) => ({
      ...previous,
      items: [...previous.items, emptyRow({ sets: "3", reps: "10" })],
    }));
    setError(null);
  };

  const removeRow = (key: string) => {
    setForm((previous) => ({
      ...previous,
      items: previous.items.filter((row) => row.key !== key),
    }));
    setError(null);
  };

  const handleSubmit = async () => {
    if (isSaving) return;
    const result = validate(form);
    if (!result.draft) {
      setError(result.error);
      return;
    }
    setError(null);
    setIsSaving(true);
    onBusyChange(true);
    try {
      const ok = initialPlan
        ? await onUpdate(initialPlan.id, result.draft)
        : await onCreate(result.draft);
      if (ok) {
        onClose();
      } else {
        setError("Could not save plan. Please try again.");
      }
    } catch {
      setError("Could not save plan. Please try again.");
    } finally {
      setIsSaving(false);
      onBusyChange(false);
    }
  };

  if (showPicker) {
    return (
      <>
        <DialogHeader className="shrink-0 gap-1.5 border-b border-border/60 px-6 py-5 pr-14 text-left">
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => setShowPicker(false)}
            className="mb-1 w-fit gap-1 rounded-full px-1.5 text-xs text-muted-foreground"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back to plan
          </Button>
          <DialogTitle className="font-heading text-lg font-semibold tracking-tight">
            Add from library
          </DialogTitle>
          <DialogDescription>
            Pick an exercise to add to your plan. You can adjust the day, sets,
            and reps afterwards.
          </DialogDescription>
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
          <ExercisePickerView onSelect={addLibraryExercise} />
        </div>
      </>
    );
  }

  const selectClass =
    "h-9 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none transition-colors hover:border-primary/40 focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <>
      <DialogHeader className="shrink-0 gap-1.5 border-b border-border/60 px-6 py-5 pr-14 text-left">
        {onBackToTemplates && (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={onBackToTemplates}
            disabled={isSaving}
            className="mb-1 w-fit gap-1 rounded-full px-1.5 text-xs text-muted-foreground"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back to templates
          </Button>
        )}
        <DialogTitle className="font-heading text-lg font-semibold tracking-tight">
          {initialPlan ? "Edit exercise plan" : "Build a custom plan"}
        </DialogTitle>
        <DialogDescription>
          Choose exercises from the library or add your own, then set the
          weekly schedule.
        </DialogDescription>
      </DialogHeader>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5">
        <div className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-muted-foreground">Plan name</span>
            <Input
              value={form.name}
              onChange={(event) => setField("name", event.target.value)}
              placeholder="e.g. Morning Strength"
              maxLength={120}
              aria-invalid={error?.startsWith("Plan name") || undefined}
              className="h-9 rounded-xl text-sm"
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">Focus</span>
              <select
                value={form.focus}
                onChange={(event) =>
                  setField("focus", event.target.value as ExerciseFocus)
                }
                className={selectClass}
              >
                {EXERCISE_FOCUS_TYPES.map((focus) => (
                  <option key={focus} value={focus}>
                    {focus}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">Difficulty</span>
              <select
                value={form.difficulty}
                onChange={(event) =>
                  setField("difficulty", event.target.value as ExerciseDifficulty)
                }
                className={selectClass}
              >
                {EXERCISE_DIFFICULTIES.map((difficulty) => (
                  <option key={difficulty} value={difficulty}>
                    {difficulty}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                Session length (min)
              </span>
              <Input
                inputMode="numeric"
                value={form.durationMinutes}
                onChange={(event) => setField("durationMinutes", event.target.value)}
                className="h-9 rounded-xl text-sm"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                Days per week
              </span>
              <Input
                inputMode="numeric"
                value={form.frequencyPerWeek}
                onChange={(event) => setField("frequencyPerWeek", event.target.value)}
                className="h-9 rounded-xl text-sm"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              Description (optional)
            </span>
            <textarea
              value={form.description}
              onChange={(event) => setField("description", event.target.value)}
              rows={2}
              maxLength={500}
              placeholder="What this plan is for…"
              className="w-full resize-y rounded-xl border border-input bg-background px-3.5 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground hover:border-primary/40 focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/15"
            />
          </label>
        </div>

        <section aria-label="Plan exercises" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-heading text-sm font-semibold tracking-tight">
                Exercises
              </h3>
              <p className="text-[11px] text-muted-foreground">
                {form.items.length} of 50 · grouped by weekday
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowPicker(true)}
                className="h-8 gap-1.5 rounded-full px-3 text-xs"
              >
                <LibraryBig className="size-3.5" aria-hidden="true" />
                Add from library
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={addCustomRow}
                className="h-8 gap-1.5 rounded-full px-3 text-xs"
              >
                <Plus className="size-3.5" aria-hidden="true" />
                Custom
              </Button>
            </div>
          </div>

          {form.items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border/70 px-5 py-8 text-center">
              <Dumbbell
                className="mx-auto size-5 text-muted-foreground"
                aria-hidden="true"
              />
              <p className="mt-2 text-sm font-medium">No exercises yet</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Add from the 1,324-exercise library or create a custom entry.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {form.items.map((row) => {
                const isCustom = !row.exerciseId;
                return (
                  <li
                    key={row.key}
                    className="rounded-2xl border border-border/60 bg-card p-3"
                  >
                    <div className="flex items-start gap-3">
                      <ExerciseThumbnail
                        image={row.image}
                        alt=""
                        className="size-12 rounded-xl"
                      />
                      <div className="min-w-0 flex-1 space-y-2.5">
                        {isCustom ? (
                          <Input
                            value={row.name}
                            onChange={(event) =>
                              updateRow(row.key, { name: event.target.value })
                            }
                            placeholder="Exercise name"
                            aria-label="Custom exercise name"
                            maxLength={120}
                            className="h-9 rounded-xl text-sm"
                          />
                        ) : (
                          <div>
                            <p className="text-sm font-semibold leading-snug">
                              {row.name}
                            </p>
                            {row.meta && (
                              <p className="mt-0.5 text-[11px] text-muted-foreground">
                                {row.meta}
                              </p>
                            )}
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-2">
                          <Select
                            value={String(row.dayOfWeek)}
                            onValueChange={(value) =>
                              updateRow(row.key, { dayOfWeek: Number(value) })
                            }
                          >
                            <SelectTrigger
                              aria-label={`Day for ${row.name || "exercise"}`}
                              className="h-8 w-28 rounded-lg text-xs"
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {DAY_NAMES.map((day, index) => (
                                <SelectItem key={day} value={String(index)}>
                                  {day}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {isCustom && (
                            <>
                              <select
                                value={row.category}
                                onChange={(event) =>
                                  updateRow(row.key, {
                                    category: event.target.value as ExerciseCategory,
                                  })
                                }
                                aria-label="Category"
                                className="h-8 rounded-lg border border-input bg-background px-2 text-xs outline-none focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/15"
                              >
                                {EXERCISE_CATEGORIES.map((category) => (
                                  <option key={category} value={category}>
                                    {formatExerciseLabel(category)}
                                  </option>
                                ))}
                              </select>
                              <Input
                                value={row.muscleGroup}
                                onChange={(event) =>
                                  updateRow(row.key, {
                                    muscleGroup: event.target.value,
                                  })
                                }
                                placeholder="Muscle group"
                                aria-label="Muscle group"
                                className="h-8 w-32 rounded-lg px-2 text-xs"
                              />
                            </>
                          )}
                        </div>

                        <div className="grid grid-cols-4 gap-2">
                          {(
                            [
                              ["sets", "Sets"],
                              ["reps", "Reps"],
                              ["durationMinutes", "Min"],
                              ["calories", "Kcal"],
                            ] as const
                          ).map(([field, label]) => (
                            <label key={field} className="space-y-1">
                              <span className="block text-[10px] font-medium text-muted-foreground">
                                {label}
                              </span>
                              <Input
                                inputMode="numeric"
                                value={row[field]}
                                onChange={(event) =>
                                  updateRow(row.key, {
                                    [field]: event.target.value,
                                  })
                                }
                                placeholder="—"
                                className="h-8 rounded-lg px-2 text-xs"
                              />
                            </label>
                          ))}
                        </div>

                        <Input
                          value={row.notes}
                          onChange={(event) =>
                            updateRow(row.key, { notes: event.target.value })
                          }
                          placeholder="Notes (optional)"
                          maxLength={500}
                          aria-label={`Notes for ${row.name || "exercise"}`}
                          className="h-8 rounded-lg text-xs"
                        />
                      </div>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => removeRow(row.key)}
                        aria-label={`Remove ${row.name || "exercise"}`}
                        className="size-8 shrink-0 rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {error && (
          <div
            role="alert"
            className={cn(
              "flex items-start gap-2 rounded-xl border border-destructive/25 bg-destructive/[0.05] px-3 py-2.5 text-xs font-medium text-destructive",
            )}
          >
            <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
      </div>

      <DialogFooter className="shrink-0 gap-2 border-t border-border/60 px-6 py-4">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isSaving}
          className="rounded-full"
        >
          Cancel
        </Button>
        <Button
          type="button"
          onClick={() => void handleSubmit()}
          disabled={isSaving}
          className="rounded-full"
        >
          {isSaving && (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          )}
          {initialPlan ? "Save changes" : "Create plan"}
        </Button>
      </DialogFooter>
    </>
  );
}
