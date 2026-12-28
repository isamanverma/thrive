"use client";

import type { FormEvent } from "react";
import { Loader2, RotateCcw, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatWeightKg } from "@/lib/format";
import { MACRO_COLORS } from "@/lib/macroColors";
import type { MacroTargets } from "@/lib/mealEntry";
import { cn } from "@/lib/utils";

import { SegmentedControl } from "./SegmentedControl";
import { StatusMessage } from "./StatusMessage";
import {
  activeTargetsFromForm,
  TARGET_LIMITS,
  type SaveStatus,
  type TargetsForm,
} from "./profileForm";

function bmiCategory(bmi: number): string {
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Normal";
  if (bmi < 30) return "Overweight";
  return "Obese";
}

function MacroBar({ targets }: { targets: MacroTargets }) {
  const proteinCalories = targets.protein * 4;
  const carbCalories = targets.carbs * 4;
  const fatCalories = targets.fat * 9;
  const total = proteinCalories + carbCalories + fatCalories || 1;
  const segments = [
    { key: "protein", pct: (proteinCalories / total) * 100 },
    { key: "carbs", pct: (carbCalories / total) * 100 },
    { key: "fat", pct: (fatCalories / total) * 100 },
  ] as const;

  return (
    <div className="flex h-1.5 overflow-hidden rounded-full bg-muted">
      {segments.map((segment) => (
        <span
          key={segment.key}
          className={cn(
            "h-full transition-[width] duration-500 ease-out",
            MACRO_COLORS[segment.key].bg,
          )}
          style={{ width: `${segment.pct}%` }}
        />
      ))}
    </div>
  );
}

function MacroStat({
  label,
  value,
  unit,
  colorKey,
}: {
  label: string;
  value: number;
  unit: string;
  colorKey: "calories" | "protein" | "carbs" | "fat";
}) {
  return (
    <div className="rounded-xl border border-border/60 bg-background/60 px-3.5 py-3">
      <p className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
        <span
          aria-hidden="true"
          className={cn("size-1.5 rounded-full", MACRO_COLORS[colorKey].bg)}
        />
        {label}
      </p>
      <p className="mt-1 text-lg font-semibold tabular-nums leading-none text-foreground">
        {value}
        <span className="ml-1 text-xs font-medium text-muted-foreground">
          {unit}
        </span>
      </p>
    </div>
  );
}

export function TargetsSection({
  targetsForm,
  recommendedTargets,
  previewWeight,
  usingLatestWeighIn,
  bmi,
  hasCompleteMetrics,
  targetsStatus,
  targetsError,
  validationError,
  isTargetsDirty,
  onModeChange,
  onUpdate,
  onUseRecommendedValues,
  onSubmit,
}: {
  targetsForm: TargetsForm;
  recommendedTargets: MacroTargets;
  previewWeight: number | null;
  usingLatestWeighIn: boolean;
  bmi: number | null;
  hasCompleteMetrics: boolean;
  targetsStatus: SaveStatus;
  targetsError: string | null;
  validationError: string | null;
  isTargetsDirty: boolean;
  onModeChange: (mode: TargetsForm["mode"]) => void;
  onUpdate: (patch: Partial<TargetsForm>) => void;
  onUseRecommendedValues: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const saving = targetsStatus === "saving";
  const activeTargets = activeTargetsFromForm(
    targetsForm,
    recommendedTargets,
  );
  const macroCalories =
    activeTargets.protein * 4 + activeTargets.carbs * 4 + activeTargets.fat * 9;
  const custom = targetsForm.mode === "custom";

  const inputs: Array<{
    key: "calories" | "protein" | "carbs" | "fat";
    label: string;
    unit: string;
  }> = [
    { key: "calories", label: "Calories", unit: "kcal" },
    { key: "protein", label: "Protein", unit: "g" },
    { key: "carbs", label: "Carbs", unit: "g" },
    { key: "fat", label: "Fat", unit: "g" },
  ];

  return (
    <form
      onSubmit={onSubmit}
      className="overflow-hidden rounded-2xl border border-border/70 bg-card"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 px-5 py-5 sm:px-6">
        <div className="min-w-0 max-w-md">
          <h2
            id="settings-target-mode"
            className="text-sm font-semibold text-foreground"
          >
            Daily goals
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Use a recommendation based on your profile, or set your own calorie
            and macro targets.
          </p>
        </div>
        <SegmentedControl
          labelId="settings-target-mode"
          value={targetsForm.mode}
          onChange={onModeChange}
          className="w-full grid-cols-2 sm:w-64"
          options={[
            { value: "recommended", label: "Recommended" },
            { value: "custom", label: "Custom" },
          ]}
        />
      </div>

      <div className="border-t border-border/60 px-5 py-5 sm:px-6">
        {custom ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-muted-foreground">
                Recommended for you:{" "}
                <span className="font-medium text-foreground tabular-nums">
                  {recommendedTargets.calories} kcal
                </span>{" "}
                · {recommendedTargets.protein}g protein ·{" "}
                {recommendedTargets.carbs}g carbs · {recommendedTargets.fat}g
                fat
              </p>
              <button
                type="button"
                onClick={onUseRecommendedValues}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                <RotateCcw className="size-3" />
                Fill recommended
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {inputs.map((field) => (
                <div key={field.key} className="min-w-0">
                  <label
                    htmlFor={`settings-target-${field.key}`}
                    className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-1.5 rounded-full",
                        MACRO_COLORS[field.key].bg,
                      )}
                    />
                    {field.label}
                  </label>
                  <div className="relative">
                    <Input
                      id={`settings-target-${field.key}`}
                      type="number"
                      inputMode="numeric"
                      min={TARGET_LIMITS[field.key].min}
                      max={TARGET_LIMITS[field.key].max}
                      step={1}
                      value={targetsForm[field.key]}
                      onChange={(e) =>
                        onUpdate({ [field.key]: e.target.value })
                      }
                      className="h-11 rounded-lg px-3 pr-12 text-base font-semibold tabular-nums"
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-muted-foreground">
                      {field.unit}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div>
              <MacroBar targets={activeTargets} />
              <p className="mt-2 text-[11px] tabular-nums text-muted-foreground">
                Macros add up to{" "}
                <span className="font-medium text-foreground">
                  {macroCalories} kcal
                </span>
                {macroCalories !== activeTargets.calories && (
                  <>
                    {" "}
                    vs. a {activeTargets.calories} kcal goal
                  </>
                )}
                .
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:gap-x-6">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-1.5 rounded-full",
                      MACRO_COLORS.calories.bg,
                    )}
                  />
                  Calories
                </p>
                <p className="mt-1.5 flex items-baseline gap-1.5">
                  <span
                    className={cn(
                      "font-heading text-4xl font-semibold leading-none tracking-tight tabular-nums",
                      MACRO_COLORS.calories.text,
                    )}
                  >
                    {recommendedTargets.calories}
                  </span>
                  <span className="text-sm text-muted-foreground">kcal</span>
                  {!hasCompleteMetrics && (
                    <span className="text-xs text-muted-foreground">
                      · default
                    </span>
                  )}
                </p>
              </div>
              <div className="grid w-full grid-cols-3 gap-2 sm:w-auto sm:max-w-sm sm:flex-1 sm:gap-3">
                <MacroStat
                  label="Protein"
                  value={recommendedTargets.protein}
                  unit="g"
                  colorKey="protein"
                />
                <MacroStat
                  label="Carbs"
                  value={recommendedTargets.carbs}
                  unit="g"
                  colorKey="carbs"
                />
                <MacroStat
                  label="Fat"
                  value={recommendedTargets.fat}
                  unit="g"
                  colorKey="fat"
                />
              </div>
            </div>
            <MacroBar targets={recommendedTargets} />
            <p className="text-xs tabular-nums text-muted-foreground">
              BMI{" "}
              {bmi != null ? (
                <>
                  <strong className="font-semibold text-foreground">
                    {bmi.toFixed(1)}
                  </strong>{" "}
                  · {bmiCategory(bmi)}
                </>
              ) : (
                "—"
              )}
            </p>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Your latest weigh-in overrides starting weight for daily targets.{" "}
              {usingLatestWeighIn
                ? `Based on your latest weigh-in of ${formatWeightKg(previewWeight)}.`
                : previewWeight != null
                  ? `Your profile weight of ${formatWeightKg(previewWeight)} is used until you log a weigh-in in Progress.`
                  : "Add your weight in Profile to personalize this estimate."}
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 bg-muted/20 px-5 py-3.5 sm:px-6">
        <div className="min-w-0 flex-1" aria-live="polite">
          {targetsStatus === "idle" ? (
            validationError ? (
              <span className="text-xs text-destructive">
                {validationError}
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-1.5 shrink-0 rounded-full",
                    isTargetsDirty ? "bg-amber-500" : "bg-emerald-500/70",
                  )}
                />
                {isTargetsDirty
                  ? "Unsaved changes"
                  : custom
                    ? "Using your custom targets"
                    : "Using recommended targets"}
              </span>
            )
          ) : (
            <StatusMessage
              status={targetsStatus}
              error={targetsError}
              savedText="Targets saved"
            />
          )}
        </div>
        <Button
          type="submit"
          size="sm"
          disabled={saving || !isTargetsDirty || !!validationError}
          className="h-10 shrink-0 gap-1.5 rounded-lg px-4 text-sm font-semibold"
        >
          {saving ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          Save targets
        </Button>
      </div>
    </form>
  );
}
