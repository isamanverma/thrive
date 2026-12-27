"use client";

import { NumberTicker } from "@/components/magicui/number-ticker";
import { formatWeightKg } from "@/lib/format";
import { MACRO_COLORS } from "@/lib/macroColors";
import type { computeTargets } from "@/lib/nutritionTargets";
import { cn } from "@/lib/utils";

import { SectionHeading } from "./SectionHeading";

function bmiCategory(bmi: number): string {
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Normal";
  if (bmi < 30) return "Overweight";
  return "Obese";
}

export function TargetPreview({
  previewTargets,
  previewWeight,
  bmi,
  hasCompleteMetrics,
}: {
  previewTargets: ReturnType<typeof computeTargets>;
  previewWeight: number | null;
  bmi: number | null;
  hasCompleteMetrics: boolean;
}) {
  const proteinCalories = previewTargets.protein * 4;
  const carbCalories = previewTargets.carbs * 4;
  const fatCalories = previewTargets.fat * 9;
  const macroCalories = proteinCalories + carbCalories + fatCalories || 1;
  const proteinPct = (proteinCalories / macroCalories) * 100;
  const carbPct = (carbCalories / macroCalories) * 100;
  const fatPct = (fatCalories / macroCalories) * 100;

  return (
    <section className="pb-6">
      <SectionHeading title="Daily target" />
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <span
                aria-hidden="true"
                className={cn("size-1.5 rounded-full", MACRO_COLORS.calories.bg)}
              />
              Calories
            </p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <NumberTicker
                value={previewTargets.calories}
                className={cn(
                  "inline-block font-heading text-4xl font-semibold leading-none tracking-tight",
                  MACRO_COLORS.calories.text,
                )}
              />
              <span className="text-sm text-muted-foreground">kcal</span>
              {!hasCompleteMetrics && (
                <span className="text-xs text-muted-foreground">· default</span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6 sm:gap-8">
            {[
              {
                label: "Protein",
                value: previewTargets.protein,
                color: MACRO_COLORS.protein,
              },
              {
                label: "Carbs",
                value: previewTargets.carbs,
                color: MACRO_COLORS.carbs,
              },
              {
                label: "Fat",
                value: previewTargets.fat,
                color: MACRO_COLORS.fat,
              },
            ].map((macro) => (
              <div key={macro.label}>
                <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <span
                    aria-hidden="true"
                    className={cn("size-1.5 rounded-full", macro.color.bg)}
                  />
                  {macro.label}
                </p>
                <p className="mt-1 text-lg font-semibold tabular-nums leading-none text-foreground">
                  <NumberTicker value={macro.value} />
                  <span className="ml-0.5 text-xs font-medium text-muted-foreground">
                    g
                  </span>
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex h-1.5 overflow-hidden rounded-full bg-muted">
          <span
            className={cn(
              "h-full transition-[width] duration-500 ease-out",
              MACRO_COLORS.protein.bg,
            )}
            style={{ width: `${proteinPct}%` }}
          />
          <span
            className={cn(
              "h-full transition-[width] duration-500 ease-out",
              MACRO_COLORS.carbs.bg,
            )}
            style={{ width: `${carbPct}%` }}
          />
          <span
            className={cn(
              "h-full transition-[width] duration-500 ease-out",
              MACRO_COLORS.fat.bg,
            )}
            style={{ width: `${fatPct}%` }}
          />
        </div>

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
          {previewWeight != null
            ? `Your profile weight of ${formatWeightKg(previewWeight)} is used until you log a weigh-in in Progress.`
            : "This profile weight is used until you log one in Progress."}
        </p>
      </div>
    </section>
  );
}
