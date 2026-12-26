"use client";

import {
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Dumbbell,
  Flame,
  HeartPulse,
  Layers,
  Loader2,
  Plus,
  Sparkles,
  StretchHorizontal,
  Trash2,
  type LucideIcon,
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
  DAY_LABELS,
  EXERCISE_CATEGORIES,
  EXERCISE_DIFFICULTIES,
  EXERCISE_FOCUS_TYPES,
} from "@/lib/exercisePlans";
import { cn } from "@/lib/utils";
import type {
  ExerciseCategory,
  ExerciseDifficulty,
  ExerciseFocus,
  ExercisePlanDraft,
  ExercisePlanTemplate,
  ExercisePlanView,
} from "./types";

export interface ExercisePlanFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialPlan?: ExercisePlanView | null;
  templates: ExercisePlanTemplate[];
  onCreate: (draft: ExercisePlanDraft) => Promise<boolean>;
  onUpdate: (id: string, draft: ExercisePlanDraft) => Promise<boolean>;
  onCreateFromTemplate: (template: ExercisePlanTemplate) => Promise<boolean>;
  onSeedStarterPlans: () => Promise<number>;
}

interface ExerciseRowForm {
  key: string;
  dayOfWeek: number;
  name: string;
  category: ExerciseCategory;
  sets: string;
  reps: string;
  durationMinutes: string;
  calories: string;
  muscleGroup: string;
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
  items: ExerciseRowForm[];
}

interface RowErrors {
  name?: string;
  sets?: string;
  reps?: string;
  durationMinutes?: string;
  calories?: string;
}

interface FormErrors {
  name?: string;
  durationMinutes?: string;
  frequencyPerWeek?: string;
  description?: string;
  items?: string;
  rows: Record<string, RowErrors>;
}

type BusyAction = "save" | "template" | "seed" | null;

interface FocusMeta {
  icon: LucideIcon;
  iconWrapClass: string;
  iconClass: string;
}

const CATEGORY_LABELS: Record<ExerciseCategory, string> = {
  strength: "Strength",
  cardio: "Cardio",
  flexibility: "Flexibility",
  hiit: "HIIT",
  mobility: "Mobility",
};

const selectClassName =
  "h-9 w-full rounded-2xl border border-input bg-background px-3 py-1 text-sm transition-colors outline-none hover:border-primary/40 focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/15 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20";

const textareaClassName =
  "min-h-20 w-full resize-y rounded-2xl border border-input bg-background px-3.5 py-2 text-sm transition-colors outline-none placeholder:text-muted-foreground hover:border-primary/40 focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/15 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20";

let rowKeySeed = 0;

function createRowKey(): string {
  rowKeySeed += 1;
  return `exercise-row-${rowKeySeed}`;
}

function normalizeDay(dayOfWeek: number): number {
  if (!Number.isInteger(dayOfWeek)) return 0;
  return ((dayOfWeek % 7) + 7) % 7;
}

function toFocusValue(value: string): ExerciseFocus {
  return (
    EXERCISE_FOCUS_TYPES.find(
      (focus) => focus.toLowerCase() === value.trim().toLowerCase(),
    ) ?? "Strength"
  );
}

function toDifficultyValue(value: string): ExerciseDifficulty {
  return (
    EXERCISE_DIFFICULTIES.find(
      (difficulty) =>
        difficulty.toLowerCase() === value.trim().toLowerCase(),
    ) ?? "All Levels"
  );
}

function toCategoryValue(value: string): ExerciseCategory {
  const normalized = value.trim().toLowerCase();
  return (
    EXERCISE_CATEGORIES.find((category) => category === normalized) ??
    "strength"
  );
}

function getFocusMeta(focus: string): FocusMeta {
  const normalized = focus.trim().toLowerCase();
  if (normalized.includes("cardio")) {
    return {
      icon: HeartPulse,
      iconWrapClass: "bg-rose-500/10",
      iconClass: "text-rose-600 dark:text-rose-400",
    };
  }
  if (normalized.includes("flex")) {
    return {
      icon: StretchHorizontal,
      iconWrapClass: "bg-sky-500/10",
      iconClass: "text-sky-600 dark:text-sky-400",
    };
  }
  if (normalized.includes("high") || normalized.includes("hiit")) {
    return {
      icon: Flame,
      iconWrapClass: "bg-red-500/10",
      iconClass: "text-red-600 dark:text-red-400",
    };
  }
  return {
    icon: Dumbbell,
    iconWrapClass: "bg-primary/10",
    iconClass: "text-primary",
  };
}

function createEmptyRow(
  overrides: Partial<Omit<ExerciseRowForm, "key">> = {},
): ExerciseRowForm {
  return {
    key: createRowKey(),
    dayOfWeek: 0,
    name: "",
    category: "strength",
    sets: "",
    reps: "",
    durationMinutes: "",
    calories: "",
    muscleGroup: "",
    notes: "",
    ...overrides,
  };
}

function createEmptyForm(): PlanFormState {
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

function createFormFromPlan(plan: ExercisePlanView): PlanFormState {
  const sortedItems = [...plan.items].sort(
    (a, b) => a.dayOfWeek - b.dayOfWeek || a.order - b.order,
  );

  return {
    name: plan.name,
    focus: toFocusValue(plan.focus),
    difficulty: toDifficultyValue(plan.difficulty),
    durationMinutes: String(plan.durationMinutes),
    frequencyPerWeek: String(plan.frequencyPerWeek),
    description: plan.description ?? "",
    isActive: plan.isActive,
    items: sortedItems.map((item) =>
      createEmptyRow({
        dayOfWeek: normalizeDay(item.dayOfWeek),
        name: item.name,
        category: toCategoryValue(item.category),
        sets: item.sets == null ? "" : String(item.sets),
        reps: item.reps == null ? "" : String(item.reps),
        durationMinutes:
          item.durationMinutes == null ? "" : String(item.durationMinutes),
        calories: item.calories == null ? "" : String(item.calories),
        muscleGroup: item.muscleGroup ?? "",
        notes: item.notes ?? "",
      }),
    ),
  };
}

function parseInteger(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const value = Number(trimmed);
  return Number.isInteger(value) ? value : null;
}

function validateOptionalRange(
  raw: string,
  label: string,
  min: number,
  max: number,
): string | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const value = Number(trimmed);
  if (!Number.isFinite(value) || !Number.isInteger(value)) {
    return `${label} must be a whole number.`;
  }
  if (value < min || value > max) {
    return `${label} must be between ${min} and ${max}.`;
  }
  return undefined;
}

function validateForm(form: PlanFormState): {
  draft: ExercisePlanDraft | null;
  errors: FormErrors;
} {
  const errors: FormErrors = { rows: {} };

  const name = form.name.trim();
  if (!name) {
    errors.name = "Plan name is required.";
  } else if (name.length > 120) {
    errors.name = "Plan name must be 120 characters or fewer.";
  }

  const durationMinutes = parseInteger(form.durationMinutes);
  if (!form.durationMinutes.trim()) {
    errors.durationMinutes = "Duration is required.";
  } else if (durationMinutes === null) {
    errors.durationMinutes = "Duration must be a whole number of minutes.";
  } else if (durationMinutes < 1 || durationMinutes > 300) {
    errors.durationMinutes = "Duration must be between 1 and 300 minutes.";
  }

  const frequencyPerWeek = parseInteger(form.frequencyPerWeek);
  if (!form.frequencyPerWeek.trim()) {
    errors.frequencyPerWeek = "Frequency is required.";
  } else if (frequencyPerWeek === null) {
    errors.frequencyPerWeek = "Frequency must be a whole number.";
  } else if (frequencyPerWeek < 1 || frequencyPerWeek > 7) {
    errors.frequencyPerWeek =
      "Frequency must be between 1 and 7 days per week.";
  }

  const description = form.description.trim();
  if (description.length > 500) {
    errors.description = "Description must be 500 characters or fewer.";
  }

  if (form.items.length === 0) {
    errors.items = "Add at least one exercise to build your plan.";
  } else if (form.items.length > 50) {
    errors.items = "A plan can contain at most 50 exercises.";
  }

  const rows: Record<string, RowErrors> = {};
  for (const row of form.items) {
    const rowError: RowErrors = {};

    if (!row.name.trim()) {
      rowError.name = "Exercise name is required.";
    } else if (row.name.trim().length > 120) {
      rowError.name = "Exercise name must be 120 characters or fewer.";
    }

    const setsError = validateOptionalRange(row.sets, "Sets", 1, 100);
    if (setsError) rowError.sets = setsError;

    const repsError = validateOptionalRange(row.reps, "Reps", 1, 200);
    if (repsError) rowError.reps = repsError;

    const durationError = validateOptionalRange(
      row.durationMinutes,
      "Duration",
      1,
      300,
    );
    if (durationError) rowError.durationMinutes = durationError;

    const caloriesError = validateOptionalRange(
      row.calories,
      "Calories",
      0,
      5000,
    );
    if (caloriesError) rowError.calories = caloriesError;

    if (Object.keys(rowError).length > 0) {
      rows[row.key] = rowError;
    }
  }
  errors.rows = rows;

  const hasErrors =
    Boolean(
      errors.name ||
        errors.durationMinutes ||
        errors.frequencyPerWeek ||
        errors.description ||
        errors.items,
    ) || Object.keys(rows).length > 0;

  if (hasErrors || durationMinutes === null || frequencyPerWeek === null) {
    return { draft: null, errors };
  }

  const draft: ExercisePlanDraft = {
    name,
    focus: form.focus,
    difficulty: form.difficulty,
    durationMinutes,
    frequencyPerWeek,
    description: description || null,
    isActive: form.isActive,
    items: form.items.map((row, index) => ({
      dayOfWeek: row.dayOfWeek,
      order: index,
      name: row.name.trim(),
      category: row.category,
      muscleGroup: row.muscleGroup.trim() || null,
      sets: parseInteger(row.sets),
      reps: parseInteger(row.reps),
      durationMinutes: parseInteger(row.durationMinutes),
      calories: parseInteger(row.calories),
      notes: row.notes.trim() || null,
    })),
  };

  return { draft, errors };
}

function FieldLabel({
  htmlFor,
  children,
  className,
}: {
  htmlFor: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn(
        "block text-sm font-medium leading-none text-foreground",
        className,
      )}
    >
      {children}
    </label>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p
      id={id}
      className="flex items-start gap-1 text-xs font-medium text-destructive"
    >
      <AlertCircle
        className="mt-0.5 size-3 shrink-0"
        aria-hidden="true"
      />
      <span>{message}</span>
    </p>
  );
}

interface ExercisePlanFormBodyProps {
  initialPlan: ExercisePlanView | null;
  templates: ExercisePlanTemplate[];
  busyRef: { current: boolean };
  onClose: () => void;
  onCreate: (draft: ExercisePlanDraft) => Promise<boolean>;
  onUpdate: (id: string, draft: ExercisePlanDraft) => Promise<boolean>;
  onCreateFromTemplate: (template: ExercisePlanTemplate) => Promise<boolean>;
  onSeedStarterPlans: () => Promise<number>;
}

function ExercisePlanFormBody({
  initialPlan,
  templates,
  busyRef,
  onClose,
  onCreate,
  onUpdate,
  onCreateFromTemplate,
  onSeedStarterPlans,
}: ExercisePlanFormBodyProps) {
  const isEditMode = Boolean(initialPlan);

  const [mode, setMode] = useState<"chooser" | "custom">(
    isEditMode ? "custom" : "chooser",
  );
  const [form, setForm] = useState<PlanFormState>(() =>
    initialPlan ? createFormFromPlan(initialPlan) : createEmptyForm(),
  );
  const [errors, setErrors] = useState<FormErrors>({ rows: {} });
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<BusyAction>(null);
  const [busyTemplateId, setBusyTemplateId] = useState<string | null>(null);

  const effectiveMode = isEditMode ? "custom" : mode;
  const isBusy = busyAction !== null;
  const isSaving = busyAction === "save";
  const isSeeding = busyAction === "seed";

  const hasVisibleErrors =
    Boolean(
      errors.name ||
        errors.durationMinutes ||
        errors.frequencyPerWeek ||
        errors.description ||
        errors.items,
    ) || Object.keys(errors.rows).length > 0;

  const beginBusy = (action: Exclude<BusyAction, null>) => {
    busyRef.current = true;
    setBusyAction(action);
  };

  const endBusy = () => {
    busyRef.current = false;
    setBusyAction(null);
    setBusyTemplateId(null);
  };

  const handleUseTemplate = async (template: ExercisePlanTemplate) => {
    if (isBusy) return;
    setSubmitError(null);
    setStatusMessage(null);
    beginBusy("template");
    setBusyTemplateId(template.id);
    try {
      const ok = await onCreateFromTemplate(template);
      if (ok) {
        onClose();
      } else {
        setSubmitError(
          `Could not create "${template.name}". Please try again.`,
        );
      }
    } catch {
      setSubmitError(`Could not create "${template.name}". Please try again.`);
    } finally {
      endBusy();
    }
  };

  const handleSeedStarterPlans = async () => {
    if (isBusy) return;
    setSubmitError(null);
    setStatusMessage(null);
    beginBusy("seed");
    try {
      const created = await onSeedStarterPlans();
      if (created > 0) {
        onClose();
      } else {
        setStatusMessage("All starter plans are already in your library.");
      }
    } catch {
      setSubmitError("Could not add starter plans. Please try again.");
    } finally {
      endBusy();
    }
  };

  const handleFieldChange = <
    K extends keyof Omit<PlanFormState, "items">,
  >(
    field: K,
    value: PlanFormState[K],
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSubmitError(null);
    const errorKey:
      | "name"
      | "durationMinutes"
      | "frequencyPerWeek"
      | "description"
      | null =
      field === "name" ||
      field === "durationMinutes" ||
      field === "frequencyPerWeek" ||
      field === "description"
        ? field
        : null;
    if (errorKey) {
      setErrors((prev) => {
        if (!prev[errorKey]) return prev;
        return { ...prev, [errorKey]: undefined };
      });
    }
  };

  const addRow = () => {
    if (form.items.length >= 50) return;
    setForm((prev) => ({
      ...prev,
      items: [...prev.items, createEmptyRow()],
    }));
    setSubmitError(null);
    setErrors((prev) => (prev.items ? { ...prev, items: undefined } : prev));
  };

  const removeRow = (key: string) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.filter((row) => row.key !== key),
    }));
    setSubmitError(null);
    setErrors((prev) => {
      if (!prev.rows[key]) return prev;
      const nextRows = { ...prev.rows };
      delete nextRows[key];
      return { ...prev, rows: nextRows };
    });
  };

  const updateRow = (key: string, patch: Partial<ExerciseRowForm>) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((row) =>
        row.key === key ? { ...row, ...patch } : row,
      ),
    }));
    setSubmitError(null);
    setErrors((prev) => {
      const existing = prev.rows[key];
      if (!existing) return prev;

      const nextRowErrors: RowErrors = { ...existing };
      for (const field of ["name", "sets", "reps", "durationMinutes", "calories"] as const) {
        if (field in patch) {
          delete nextRowErrors[field];
        }
      }

      const nextRows = { ...prev.rows };
      if (Object.keys(nextRowErrors).length > 0) {
        nextRows[key] = nextRowErrors;
      } else {
        delete nextRows[key];
      }
      return { ...prev, rows: nextRows };
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isBusy) return;

    const result = validateForm(form);
    setErrors(result.errors);
    setSubmitError(null);
    setStatusMessage(null);
    if (!result.draft) return;

    beginBusy("save");
    try {
      const ok = initialPlan
        ? await onUpdate(initialPlan.id, result.draft)
        : await onCreate(result.draft);
      if (ok) {
        onClose();
      } else {
        setSubmitError("Could not save plan. Please try again.");
      }
    } catch {
      setSubmitError("Could not save plan. Please try again.");
    } finally {
      endBusy();
    }
  };

  const handleBackToChooser = () => {
    if (isBusy) return;
    setMode("chooser");
    setErrors({ rows: {} });
    setSubmitError(null);
  };

  /* ---------------------------- Chooser view ---------------------------- */

  if (effectiveMode === "chooser") {
    return (
      <>
        <DialogHeader className="gap-1.5 border-b border-border/60 px-6 py-5 pr-14 text-left">
          <DialogTitle className="font-heading text-lg font-semibold tracking-tight">
            New exercise plan
          </DialogTitle>
          <DialogDescription>
            Start from a template or build your own.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 px-6 py-5">
          <section aria-label="Starter templates" className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h3 className="flex items-center gap-1.5 font-heading text-sm font-semibold tracking-tight">
                <Sparkles
                  className="size-3.5 text-primary"
                  aria-hidden="true"
                />
                Starter templates
              </h3>
              <span className="text-xs text-muted-foreground">
                {templates.length}{" "}
                {templates.length === 1 ? "routine" : "routines"}
              </span>
            </div>

            {templates.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border/70 px-4 py-8 text-center">
                <p className="text-sm text-muted-foreground">
                  No starter templates are available right now. Build a custom
                  plan instead.
                </p>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {templates.map((template) => {
                  const focusMeta = getFocusMeta(template.focus);
                  const FocusIcon = focusMeta.icon;
                  const isTemplateBusy = busyTemplateId === template.id;

                  return (
                    <article
                      key={template.id}
                      aria-busy={isTemplateBusy}
                      className="flex flex-col rounded-xl border border-border/60 bg-card p-4 transition-colors hover:border-primary/30"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            "flex size-8 shrink-0 items-center justify-center rounded-lg",
                            focusMeta.iconWrapClass,
                            focusMeta.iconClass,
                          )}
                        >
                          <FocusIcon
                            className="size-4"
                            aria-hidden="true"
                          />
                        </span>
                        <div className="min-w-0 flex-1">
                          <h4 className="truncate font-heading text-sm font-semibold leading-tight tracking-tight">
                            {template.name}
                          </h4>
                          <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                            {template.focus} · {template.difficulty} ·{" "}
                            {template.durationMinutes} min ·{" "}
                            {template.frequencyPerWeek}×/week
                          </p>
                        </div>
                      </div>

                      <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                        {template.description}
                      </p>

                      <div className="mt-auto pt-4">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="w-full rounded-full"
                          onClick={() => handleUseTemplate(template)}
                          disabled={isBusy}
                          aria-label={`Use template ${template.name}`}
                        >
                          {isTemplateBusy ? (
                            <Loader2
                              className="animate-spin"
                              aria-hidden="true"
                            />
                          ) : (
                            <Plus aria-hidden="true" />
                          )}
                          {isTemplateBusy ? "Adding…" : "Use template"}
                        </Button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {statusMessage && (
            <p
              role="status"
              className="flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-300"
            >
              <CheckCircle2
                className="mt-0.5 size-3.5 shrink-0"
                aria-hidden="true"
              />
              <span>{statusMessage}</span>
            </p>
          )}

          {submitError && (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
            >
              <AlertCircle
                className="mt-0.5 size-3.5 shrink-0"
                aria-hidden="true"
              />
              <span>{submitError}</span>
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
            <p className="text-xs text-muted-foreground">
              Need something specific? Build it from scratch.
            </p>
            <Button
              type="button"
              size="sm"
              className="shrink-0 gap-1.5 rounded-full"
              onClick={() => {
                setMode("custom");
                setSubmitError(null);
                setStatusMessage(null);
              }}
              disabled={isBusy}
            >
              <Plus aria-hidden="true" />
              Build custom plan
            </Button>
          </div>
        </div>

        <DialogFooter className="sticky bottom-0 z-10 flex-col-reverse items-stretch gap-2 border-t border-border/60 bg-popover px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5 rounded-full"
            onClick={handleSeedStarterPlans}
            disabled={isBusy}
          >
            {isSeeding ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <Layers aria-hidden="true" />
            )}
            {isSeeding ? "Adding starter plans…" : "Add all starter plans"}
          </Button>
          <p className="text-center text-[11px] text-muted-foreground sm:text-right">
            Adds starter routines you don’t already have.
          </p>
        </DialogFooter>
      </>
    );
  }

  /* ----------------------------- Custom view ----------------------------- */

  return (
    <form onSubmit={handleSubmit} noValidate>
      <DialogHeader className="gap-1.5 border-b border-border/60 px-6 py-5 pr-14 text-left">
        {!isEditMode && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="-ml-2 h-7 w-fit gap-1 rounded-lg px-2 text-xs text-muted-foreground"
            onClick={handleBackToChooser}
            disabled={isBusy}
          >
            <ArrowLeft aria-hidden="true" />
            Back to templates
          </Button>
        )}
        <DialogTitle className="font-heading text-lg font-semibold tracking-tight">
          {isEditMode ? "Edit Exercise Plan" : "Build Custom Plan"}
        </DialogTitle>
        <DialogDescription>
          {isEditMode
            ? "Update your plan details, weekly schedule, and exercises."
            : "Set your routine details and add the exercises you want to complete each week."}
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-6 px-6 py-5">
        <section aria-label="Plan details" className="space-y-4">
          <h3 className="font-heading text-sm font-semibold tracking-tight">
            Plan details
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <FieldLabel htmlFor="exercise-plan-name">
                Plan name{" "}
                <span className="text-destructive" aria-hidden="true">
                  *
                </span>
              </FieldLabel>
              <Input
                id="exercise-plan-name"
                value={form.name}
                onChange={(event) =>
                  handleFieldChange("name", event.target.value)
                }
                maxLength={120}
                placeholder="e.g. Morning Strength Routine"
                autoComplete="off"
                disabled={isSaving}
                aria-required="true"
                aria-invalid={Boolean(errors.name) || undefined}
                aria-describedby={
                  errors.name ? "exercise-plan-name-error" : undefined
                }
              />
              <FieldError
                id="exercise-plan-name-error"
                message={errors.name}
              />
            </div>

            <div className="space-y-1.5">
              <FieldLabel htmlFor="exercise-plan-focus">Focus</FieldLabel>
              <select
                id="exercise-plan-focus"
                value={form.focus}
                onChange={(event) =>
                  handleFieldChange(
                    "focus",
                    toFocusValue(event.target.value),
                  )
                }
                className={selectClassName}
                disabled={isSaving}
              >
                {EXERCISE_FOCUS_TYPES.map((focus) => (
                  <option key={focus} value={focus}>
                    {focus}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <FieldLabel htmlFor="exercise-plan-difficulty">
                Difficulty
              </FieldLabel>
              <select
                id="exercise-plan-difficulty"
                value={form.difficulty}
                onChange={(event) =>
                  handleFieldChange(
                    "difficulty",
                    toDifficultyValue(event.target.value),
                  )
                }
                className={selectClassName}
                disabled={isSaving}
              >
                {EXERCISE_DIFFICULTIES.map((difficulty) => (
                  <option key={difficulty} value={difficulty}>
                    {difficulty}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <FieldLabel htmlFor="exercise-plan-duration">
                Duration (minutes)
              </FieldLabel>
              <Input
                id="exercise-plan-duration"
                type="number"
                inputMode="numeric"
                min={1}
                max={300}
                step={1}
                value={form.durationMinutes}
                onChange={(event) =>
                  handleFieldChange("durationMinutes", event.target.value)
                }
                placeholder="45"
                disabled={isSaving}
                aria-required="true"
                aria-invalid={Boolean(errors.durationMinutes) || undefined}
                aria-describedby={
                  errors.durationMinutes
                    ? "exercise-plan-duration-error"
                    : undefined
                }
              />
              <FieldError
                id="exercise-plan-duration-error"
                message={errors.durationMinutes}
              />
            </div>

            <div className="space-y-1.5">
              <FieldLabel htmlFor="exercise-plan-frequency">
                Sessions per week
              </FieldLabel>
              <Input
                id="exercise-plan-frequency"
                type="number"
                inputMode="numeric"
                min={1}
                max={7}
                step={1}
                value={form.frequencyPerWeek}
                onChange={(event) =>
                  handleFieldChange("frequencyPerWeek", event.target.value)
                }
                placeholder="3"
                disabled={isSaving}
                aria-required="true"
                aria-invalid={Boolean(errors.frequencyPerWeek) || undefined}
                aria-describedby={
                  errors.frequencyPerWeek
                    ? "exercise-plan-frequency-error"
                    : undefined
                }
              />
              <FieldError
                id="exercise-plan-frequency-error"
                message={errors.frequencyPerWeek}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <div className="flex items-center justify-between gap-2">
                <FieldLabel htmlFor="exercise-plan-description">
                  Description (optional)
                </FieldLabel>
                <span className="text-[11px] tabular-nums text-muted-foreground">
                  {form.description.length}/500
                </span>
              </div>
              <textarea
                id="exercise-plan-description"
                rows={3}
                maxLength={500}
                value={form.description}
                onChange={(event) =>
                  handleFieldChange("description", event.target.value)
                }
                placeholder="What is this plan for? Any notes on schedule or goals…"
                disabled={isSaving}
                className={textareaClassName}
                aria-invalid={Boolean(errors.description) || undefined}
                aria-describedby={
                  errors.description
                    ? "exercise-plan-description-error"
                    : undefined
                }
              />
              <FieldError
                id="exercise-plan-description-error"
                message={errors.description}
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="exercise-plan-active"
                className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-border/60 bg-muted/30 p-3.5 transition-colors hover:bg-muted/50"
              >
                <input
                  id="exercise-plan-active"
                  type="checkbox"
                  className="mt-0.5 size-4 shrink-0 accent-primary disabled:cursor-not-allowed disabled:opacity-50"
                  checked={form.isActive}
                  onChange={(event) =>
                    handleFieldChange("isActive", event.target.checked)
                  }
                  disabled={isSaving}
                />
                <span className="min-w-0">
                  <span className="block text-sm font-medium leading-tight">
                    Set as active plan
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    Your active plan is highlighted at the top of your
                    dashboard. Setting this active will deactivate your current
                    active plan.
                  </span>
                </span>
              </label>
            </div>
          </div>
        </section>

        <section
          aria-label="Exercises"
          className="space-y-3 border-t border-border/60 pt-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="flex items-center gap-2 font-heading text-sm font-semibold tracking-tight">
                Exercises
                <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium tabular-nums text-muted-foreground">
                  {form.items.length}
                </span>
              </h3>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="shrink-0 gap-1.5 rounded-lg"
              onClick={addRow}
              disabled={isSaving || form.items.length >= 50}
            >
              <Plus aria-hidden="true" />
              Add exercise
            </Button>
          </div>

          {errors.items && (
            <p
              role="alert"
              className="flex items-start gap-1.5 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
            >
              <AlertCircle
                className="mt-0.5 size-3.5 shrink-0"
                aria-hidden="true"
              />
              <span>{errors.items}</span>
            </p>
          )}

          {form.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/70 px-4 py-8 text-center">
              <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Dumbbell className="size-4" aria-hidden="true" />
              </div>
              <p className="mt-2.5 text-sm font-medium">No exercises yet</p>
              <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                Add your first exercise to start building this plan&apos;s
                weekly schedule.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3 gap-1.5 rounded-lg"
                onClick={addRow}
                disabled={isSaving}
              >
                <Plus aria-hidden="true" />
                Add exercise
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {form.items.map((row, index) => {
                const rowErrors = errors.rows[row.key];
                const rowNumber = index + 1;

                return (
                  <div
                    key={row.key}
                    className="space-y-3 rounded-xl border border-border/60 bg-muted/30 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                        <span className="flex size-5 items-center justify-center rounded-full bg-background text-[10px] font-semibold tabular-nums text-foreground/80">
                          {rowNumber}
                        </span>
                        Exercise {rowNumber}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="shrink-0 rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => removeRow(row.key)}
                        disabled={isSaving}
                        aria-label={`Remove exercise ${rowNumber}${
                          row.name.trim() ? `: ${row.name.trim()}` : ""
                        }`}
                        title="Remove exercise"
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_150px]">
                      <div className="space-y-1.5">
                        <FieldLabel
                          htmlFor={`item-${row.key}-name`}
                          className="text-xs text-foreground/85"
                        >
                          Exercise name{" "}
                          <span
                            className="text-destructive"
                            aria-hidden="true"
                          >
                            *
                          </span>
                        </FieldLabel>
                        <Input
                          id={`item-${row.key}-name`}
                          value={row.name}
                          onChange={(event) =>
                            updateRow(row.key, { name: event.target.value })
                          }
                          maxLength={120}
                          placeholder="e.g. Push-Up"
                          autoComplete="off"
                          disabled={isSaving}
                          aria-required="true"
                          aria-invalid={Boolean(rowErrors?.name) || undefined}
                          aria-describedby={
                            rowErrors?.name
                              ? `item-${row.key}-name-error`
                              : undefined
                          }
                        />
                        <FieldError
                          id={`item-${row.key}-name-error`}
                          message={rowErrors?.name}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <FieldLabel
                          htmlFor={`item-${row.key}-day`}
                          className="text-xs text-foreground/85"
                        >
                          Day
                        </FieldLabel>
                        <select
                          id={`item-${row.key}-day`}
                          value={row.dayOfWeek}
                          onChange={(event) =>
                            updateRow(row.key, {
                              dayOfWeek: normalizeDay(
                                Number(event.target.value),
                              ),
                            })
                          }
                          className={selectClassName}
                          disabled={isSaving}
                        >
                          {DAY_LABELS.map((label, dayIndex) => (
                            <option key={label} value={dayIndex}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-6">
                      <div className="col-span-2 space-y-1.5">
                        <FieldLabel
                          htmlFor={`item-${row.key}-category`}
                          className="text-xs text-foreground/85"
                        >
                          Category
                        </FieldLabel>
                        <select
                          id={`item-${row.key}-category`}
                          value={row.category}
                          onChange={(event) =>
                            updateRow(row.key, {
                              category: toCategoryValue(event.target.value),
                            })
                          }
                          className={selectClassName}
                          disabled={isSaving}
                        >
                          {EXERCISE_CATEGORIES.map((category) => (
                            <option key={category} value={category}>
                              {CATEGORY_LABELS[category]}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <FieldLabel
                          htmlFor={`item-${row.key}-sets`}
                          className="text-xs text-foreground/85"
                        >
                          Sets
                        </FieldLabel>
                        <Input
                          id={`item-${row.key}-sets`}
                          type="number"
                          inputMode="numeric"
                          min={1}
                          max={100}
                          step={1}
                          value={row.sets}
                          onChange={(event) =>
                            updateRow(row.key, { sets: event.target.value })
                          }
                          placeholder="3"
                          disabled={isSaving}
                          aria-invalid={Boolean(rowErrors?.sets) || undefined}
                          aria-describedby={
                            rowErrors?.sets
                              ? `item-${row.key}-sets-error`
                              : undefined
                          }
                        />
                        <FieldError
                          id={`item-${row.key}-sets-error`}
                          message={rowErrors?.sets}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <FieldLabel
                          htmlFor={`item-${row.key}-reps`}
                          className="text-xs text-foreground/85"
                        >
                          Reps
                        </FieldLabel>
                        <Input
                          id={`item-${row.key}-reps`}
                          type="number"
                          inputMode="numeric"
                          min={1}
                          max={200}
                          step={1}
                          value={row.reps}
                          onChange={(event) =>
                            updateRow(row.key, { reps: event.target.value })
                          }
                          placeholder="12"
                          disabled={isSaving}
                          aria-invalid={Boolean(rowErrors?.reps) || undefined}
                          aria-describedby={
                            rowErrors?.reps
                              ? `item-${row.key}-reps-error`
                              : undefined
                          }
                        />
                        <FieldError
                          id={`item-${row.key}-reps-error`}
                          message={rowErrors?.reps}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <FieldLabel
                          htmlFor={`item-${row.key}-duration`}
                          className="text-xs text-foreground/85"
                        >
                          Duration
                        </FieldLabel>
                        <Input
                          id={`item-${row.key}-duration`}
                          type="number"
                          inputMode="numeric"
                          min={1}
                          max={300}
                          step={1}
                          value={row.durationMinutes}
                          onChange={(event) =>
                            updateRow(row.key, {
                              durationMinutes: event.target.value,
                            })
                          }
                          placeholder="10"
                          disabled={isSaving}
                          aria-invalid={
                            Boolean(rowErrors?.durationMinutes) || undefined
                          }
                          aria-describedby={
                            rowErrors?.durationMinutes
                              ? `item-${row.key}-duration-error`
                              : undefined
                          }
                        />
                        <FieldError
                          id={`item-${row.key}-duration-error`}
                          message={rowErrors?.durationMinutes}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <FieldLabel
                          htmlFor={`item-${row.key}-calories`}
                          className="text-xs text-foreground/85"
                        >
                          Calories
                        </FieldLabel>
                        <Input
                          id={`item-${row.key}-calories`}
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={5000}
                          step={1}
                          value={row.calories}
                          onChange={(event) =>
                            updateRow(row.key, {
                              calories: event.target.value,
                            })
                          }
                          placeholder="80"
                          disabled={isSaving}
                          aria-invalid={
                            Boolean(rowErrors?.calories) || undefined
                          }
                          aria-describedby={
                            rowErrors?.calories
                              ? `item-${row.key}-calories-error`
                              : undefined
                          }
                        />
                        <FieldError
                          id={`item-${row.key}-calories-error`}
                          message={rowErrors?.calories}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {form.items.length > 0 && form.items.length < 50 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="w-full gap-1.5 rounded-lg border border-dashed border-border/70 text-muted-foreground hover:text-foreground"
              onClick={addRow}
              disabled={isSaving}
            >
              <Plus aria-hidden="true" />
              Add another exercise
            </Button>
          )}
        </section>
      </div>

      <div className="sticky bottom-0 z-10 border-t border-border/60 bg-popover px-6 py-4">
        {(submitError || hasVisibleErrors) && (
          <p
            role="alert"
            className="mb-3 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
          >
            <AlertCircle
              className="mt-0.5 size-3.5 shrink-0"
              aria-hidden="true"
            />
            <span>
              {submitError ??
                "Please fix the highlighted fields before saving."}
            </span>
          </p>
        )}

        <DialogFooter className="flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            className="rounded-lg"
            onClick={onClose}
            disabled={isSaving}
          >
            Cancel
          </Button>
          <Button type="submit" className="rounded-lg" disabled={isBusy}>
            {isSaving ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <CheckCircle2 aria-hidden="true" />
            )}
            {isSaving
              ? "Saving…"
              : isEditMode
                ? "Save Changes"
                : "Create Plan"}
          </Button>
        </DialogFooter>
      </div>
    </form>
  );
}

export function ExercisePlanFormModal({
  open,
  onOpenChange,
  initialPlan = null,
  templates,
  onCreate,
  onUpdate,
  onCreateFromTemplate,
  onSeedStarterPlans,
}: ExercisePlanFormModalProps) {
  const busyRef = useRef(false);

  const handleOpenChange = (next: boolean) => {
    if (!next && busyRef.current) return;
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] gap-0 overflow-y-auto p-0 sm:max-w-2xl">
        <ExercisePlanFormBody
          key={initialPlan?.id ?? "new-plan"}
          initialPlan={initialPlan}
          templates={templates}
          busyRef={busyRef}
          onClose={() => onOpenChange(false)}
          onCreate={onCreate}
          onUpdate={onUpdate}
          onCreateFromTemplate={onCreateFromTemplate}
          onSeedStarterPlans={onSeedStarterPlans}
        />
      </DialogContent>
    </Dialog>
  );
}
