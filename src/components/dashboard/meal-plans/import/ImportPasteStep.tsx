"use client";

import {
  AlertCircle,
  CheckCircle2,
  ClipboardPaste,
  ShieldCheck,
  X,
} from "lucide-react";

import type { ParsedImportPlan } from "@/lib/mealPlanImport";
import { cn } from "@/lib/utils";

export interface ImportPasteResult {
  plan: ParsedImportPlan | null;
  issues: string[];
}

export interface ImportPasteStepProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  result: ImportPasteResult | null;
  /** True right after the user returns from their AI chat. */
  highlight?: boolean;
}

const MAX_VISIBLE_ISSUES = 4;

export function ImportPasteStep({
  value,
  onChange,
  onClear,
  result,
  highlight = false,
}: ImportPasteStepProps) {
  const hasValue = value.trim().length > 0;
  const plan = result?.plan ?? null;
  const issues = result?.issues ?? [];
  const hasIssues = issues.length > 0;
  const visibleIssues = issues.slice(0, MAX_VISIBLE_ISSUES);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold tracking-tight text-foreground">
          Paste JSON
        </h2>
        {hasValue && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <X className="size-3.5" aria-hidden="true" />
            Clear
          </button>
        )}
      </div>

      <div className="relative">
        <textarea
          id="meal-plan-import-json"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoFocus
          aria-label="Meal plan JSON"
          aria-invalid={hasIssues || undefined}
          aria-describedby="meal-plan-import-status"
          className={cn(
            "min-h-[320px] w-full resize-none rounded-3xl border border-input bg-background p-4 font-mono text-sm leading-relaxed shadow-sm outline-none transition-colors placeholder:text-muted-foreground/55 focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/15 aria-invalid:border-destructive aria-invalid:ring-destructive/15",
            highlight &&
              !hasValue &&
              "border-primary/60 ring-4 ring-primary/10 focus-visible:border-primary focus-visible:ring-primary/20",
          )}
        />
        {!hasValue && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2.5 px-6 text-center">
            <span
              className={cn(
                "flex size-12 items-center justify-center rounded-2xl border-2 transition-colors",
                highlight
                  ? "border-primary bg-primary text-primary-foreground shadow-md"
                  : "border-border/70 bg-muted/50 text-muted-foreground",
              )}
            >
              <ClipboardPaste className="size-5" aria-hidden="true" />
            </span>
            <p
              className={cn(
                "text-sm font-bold",
                highlight ? "text-primary" : "text-foreground",
              )}
            >
              Paste your JSON here
            </p>
          </div>
        )}
      </div>

      <div id="meal-plan-import-status" aria-live="polite" className="min-h-6">
        {plan && !hasIssues && (
          <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.07] px-4 py-3 text-sm text-emerald-800 dark:text-emerald-300">
            <CheckCircle2
              className="size-4 shrink-0"
              aria-hidden="true"
            />
            <span className="font-bold">Schema passed</span>
            <span className="ml-auto shrink-0 text-xs tabular-nums opacity-80">
              {plan.mealCount} {plan.mealCount === 1 ? "meal" : "meals"} ·{" "}
              {plan.days.length} {plan.days.length === 1 ? "day" : "days"}
            </span>
          </div>
        )}
        {hasIssues && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/[0.06] px-4 py-3 text-sm text-destructive"
          >
            <AlertCircle
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="font-bold">
                Fix {issues.length} {issues.length === 1 ? "issue" : "issues"}
              </p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed">
                {visibleIssues.map((issue, index) => (
                  <li key={`${index}-${issue}`} className="break-words">
                    {issue}
                  </li>
                ))}
              </ul>
              {issues.length > visibleIssues.length && (
                <p className="mt-1.5 text-xs opacity-80">
                  +{issues.length - visibleIssues.length} more
                </p>
              )}
            </div>
          </div>
        )}
        {!plan && !hasIssues && (
          <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck
              className="size-3.5 text-primary/70"
              aria-hidden="true"
            />
            1-day or 7-day plan · checked automatically
          </p>
        )}
      </div>
    </div>
  );
}
