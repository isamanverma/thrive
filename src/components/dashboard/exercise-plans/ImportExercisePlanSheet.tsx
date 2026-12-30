"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  FileJson,
  Loader2,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { DAY_NAMES, type ExercisePlanDraft } from "@/lib/exercisePlans";
import {
  ExercisePlanImportError,
  parseExercisePlanImport,
  type ParsedExercisePlanImport,
} from "@/lib/exercisePlanImport";
import { buildExercisePlanImportPrompt } from "@/lib/exercisePlanImportPrompt";
import { logger } from "@/lib/logger";
import { cn } from "@/lib/utils";

type Step = "prompt" | "paste" | "review";

const STEP_IDS: Step[] = ["prompt", "paste", "review"];
const STEP_MASCOTS: Record<Step, string> = {
  prompt: "/mascot/steps/saying-hello.webp",
  paste: "/mascot/steps/thinking.webp",
  review: "/mascot/steps/showing-plan.webp",
};
const MAX_VISIBLE_ISSUES = 4;

export interface ImportExercisePlanSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImportPlans: (drafts: ExercisePlanDraft[]) => Promise<number>;
}

function itemMetrics(item: {
  sets?: number | null;
  reps?: number | null;
  durationMinutes?: number | null;
}): string {
  const parts: string[] = [];
  if (item.sets != null && item.reps != null) {
    parts.push(`${item.sets} × ${item.reps}`);
  }
  if (item.durationMinutes != null) {
    parts.push(`${item.durationMinutes} min`);
  }
  return parts.join(" · ");
}

export function ImportExercisePlanSheet({
  open,
  onOpenChange,
  onImportPlans,
}: ImportExercisePlanSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="flex w-full flex-col gap-0 overflow-hidden p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-[560px]"
      >
        {open && (
          <ImportSheetBody
            onOpenChange={onOpenChange}
            onImportPlans={onImportPlans}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}

function ImportSheetBody({
  onOpenChange,
  onImportPlans,
}: {
  onOpenChange: (open: boolean) => void;
  onImportPlans: (drafts: ExercisePlanDraft[]) => Promise<number>;
}) {
  const [step, setStep] = useState<Step>("prompt");
  const [promptCopied, setPromptCopied] = useState(false);
  const [promptExpanded, setPromptExpanded] = useState(false);
  const [jsonText, setJsonText] = useState("");
  const [parsed, setParsed] = useState<ParsedExercisePlanImport | null>(null);
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  const prompt = useMemo(() => buildExercisePlanImportPrompt(), []);

  const pasteResult = useMemo<{
    parsed: ParsedExercisePlanImport | null;
    issues: string[];
  } | null>(() => {
    if (!jsonText.trim()) return null;
    try {
      return { parsed: parseExercisePlanImport(jsonText), issues: [] };
    } catch (error) {
      if (error instanceof ExercisePlanImportError) {
        return { parsed: null, issues: error.issues };
      }
      return {
        parsed: null,
        issues: ["Couldn't read that JSON. Check it and try again."],
      };
    }
  }, [jsonText]);

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setPromptCopied(true);
    } catch {
      toast.error("Couldn't copy — select the prompt text instead.");
    }
  };

  const openReview = () => {
    if (!pasteResult?.parsed) return;
    setParsed(pasteResult.parsed);
    setImportError(null);
    setStep("review");
  };

  const handleImport = async () => {
    if (!parsed || importing) return;
    setImporting(true);
    setImportError(null);
    try {
      await onImportPlans(parsed.plans);
      onOpenChange(false);
    } catch (error) {
      logger.warn("exercise-plan-import", "Failed to import exercise plan", error);
      setImportError(
        error instanceof Error && error.message
          ? error.message
          : "Couldn't import that plan. Please try again.",
      );
      setImporting(false);
    }
  };

  const stepIndex = step === "prompt" ? 0 : step === "paste" ? 1 : 2;
  const bubble =
    step === "prompt"
      ? promptCopied
        ? "Now paste it in ChatGPT, Claude, or DeepSeek, then bring the JSON back."
        : "Copy the prompt, then paste it in your AI chat."
      : step === "paste"
        ? pasteResult?.parsed
          ? `${pasteResult.parsed.totalPlans} ${pasteResult.parsed.totalPlans === 1 ? "plan" : "plans"} · ${pasteResult.parsed.totalItems} exercises detected.`
          : pasteResult?.issues.length
            ? "That JSON needs a quick fix — see the notes below."
            : "Paste the JSON your AI gave you."
        : "Looking good — review your plans, then import.";

  return (
    <>
      <div className="relative shrink-0 overflow-hidden border-b border-border/60 bg-gradient-to-br from-primary/[0.12] via-primary/[0.04] to-transparent px-6 pb-5 pt-5">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={() => onOpenChange(false)}
          aria-label="Close import panel"
          className="absolute right-4 top-4 z-20 rounded-full text-muted-foreground hover:bg-background/70"
        >
          <X className="size-4" aria-hidden="true" />
        </Button>

        <div className="flex items-end gap-4 pr-8">
          <div className="relative shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={STEP_MASCOTS[step]}
              alt=""
              width={112}
              height={112}
              className="size-24 object-contain drop-shadow-sm sm:size-28"
            />
          </div>
          <div className="min-w-0 flex-1 pb-1">
            <SheetTitle className="font-heading text-xl font-extrabold leading-tight tracking-tight text-foreground sm:text-[26px]">
              Import exercise plan
            </SheetTitle>
            <SheetDescription className="sr-only">
              Import exercise plans from JSON.
            </SheetDescription>
            <p className="mt-2 w-fit max-w-full rounded-2xl rounded-bl-md border-2 border-border/80 bg-background px-3.5 py-2 text-xs font-bold leading-snug text-foreground shadow-sm sm:text-sm">
              {bubble}
            </p>
          </div>
        </div>

        <div
          role="progressbar"
          aria-label="Import progress"
          aria-valuemin={1}
          aria-valuemax={STEP_IDS.length}
          aria-valuenow={stepIndex + 1}
          className="mt-4 flex items-center justify-center gap-1.5"
        >
          {STEP_IDS.map((id, index) => (
            <span
              key={id}
              aria-hidden="true"
              className={cn(
                "h-1.5 rounded-full transition-all duration-300 motion-reduce:transition-none",
                index === stepIndex
                  ? "w-7 bg-primary"
                  : index < stepIndex
                    ? "w-1.5 bg-primary/45"
                    : "w-1.5 bg-muted-foreground/25",
              )}
            />
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-5">
        {step === "prompt" && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold tracking-tight text-foreground">
              Copy prompt
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Paste this prompt into your AI chat to create a workout plan or
              convert an existing routine into importable JSON.
            </p>
            <div className="overflow-hidden rounded-3xl border border-border/70 bg-muted/20">
              <div className="flex items-center gap-2 px-4 py-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <FileJson className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-bold text-foreground">
                  Exercise Plan Generator
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void handleCopyPrompt()}
                  className="h-9 shrink-0 gap-1.5 rounded-full border-primary/30 bg-primary/[0.06] px-3.5 text-xs font-bold text-primary hover:border-primary/45 hover:bg-primary/10 hover:text-primary"
                >
                  {promptCopied ? (
                    <Check className="size-3.5" aria-hidden="true" />
                  ) : (
                    <Copy className="size-3.5" aria-hidden="true" />
                  )}
                  {promptCopied ? "Copied" : "Copy"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setPromptExpanded((value) => !value)}
                  aria-expanded={promptExpanded}
                  aria-label={promptExpanded ? "Hide prompt" : "Show prompt"}
                  className="size-9 shrink-0 rounded-full text-muted-foreground"
                >
                  {promptExpanded ? (
                    <ChevronUp className="size-4" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="size-4" aria-hidden="true" />
                  )}
                </Button>
              </div>
              <pre
                className={cn(
                  "whitespace-pre-wrap break-words border-t border-border/50 bg-background/50 p-4 font-mono text-xs leading-relaxed text-foreground/85",
                  !promptExpanded && "max-h-[132px] overflow-hidden",
                )}
              >
                {prompt}
              </pre>
            </div>
          </div>
        )}

        {step === "paste" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold tracking-tight text-foreground">
                Paste JSON
              </h2>
              {jsonText.trim() && (
                <button
                  type="button"
                  onClick={() => setJsonText("")}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X className="size-3.5" aria-hidden="true" />
                  Clear
                </button>
              )}
            </div>
            <textarea
              value={jsonText}
              onChange={(event) => setJsonText(event.target.value)}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              autoFocus
              aria-label="Exercise plan JSON"
              aria-invalid={Boolean(pasteResult?.issues.length) || undefined}
              className="min-h-[300px] w-full resize-none rounded-3xl border border-input bg-background p-4 font-mono text-sm leading-relaxed shadow-sm outline-none transition-colors placeholder:text-muted-foreground/55 focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/15 aria-invalid:border-destructive aria-invalid:ring-destructive/15"
              placeholder={`{\n  "plans": [\n    {\n      "name": "Push Pull Legs",\n      "focus": "Muscle Building",\n      "difficulty": "Intermediate",\n      "duration": 60,\n      "frequency": 5,\n      "description": "A balanced weekly strength training program.",\n      "exercises": [\n        {\n          "name": "Bench Press",\n          "day": "Monday",\n          "sets": 3,\n          "reps": 10,\n          "minutes": 10,\n          "notes": "Maintain controlled movement and proper form."\n        }\n      ]\n    }\n  ]\n}`}
            />
            <div aria-live="polite">
              {pasteResult?.parsed && (
                <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.07] px-4 py-3 text-sm text-emerald-800 dark:text-emerald-300">
                  <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
                  <span className="font-bold">Schema passed</span>
                  <span className="ml-auto shrink-0 text-xs tabular-nums opacity-80">
                    {pasteResult.parsed.totalPlans}{" "}
                    {pasteResult.parsed.totalPlans === 1 ? "plan" : "plans"} ·{" "}
                    {pasteResult.parsed.totalItems} exercises
                  </span>
                </div>
              )}
              {pasteResult && pasteResult.issues.length > 0 && (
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
                      Fix {pasteResult.issues.length}{" "}
                      {pasteResult.issues.length === 1 ? "issue" : "issues"}
                    </p>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed">
                      {pasteResult.issues
                        .slice(0, MAX_VISIBLE_ISSUES)
                        .map((issue, index) => (
                          <li key={`${index}-${issue}`} className="break-words">
                            {issue}
                          </li>
                        ))}
                    </ul>
                    {pasteResult.issues.length > MAX_VISIBLE_ISSUES && (
                      <p className="mt-1.5 text-xs opacity-80">
                        +{pasteResult.issues.length - MAX_VISIBLE_ISSUES} more
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {step === "review" && parsed && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold tracking-tight text-foreground">
                Review
              </h2>
              <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                {parsed.totalPlans}{" "}
                {parsed.totalPlans === 1 ? "plan" : "plans"} ·{" "}
                {parsed.totalItems} exercises
              </span>
            </div>
            {importError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-2xl border border-destructive/30 bg-destructive/[0.06] px-4 py-3 text-sm text-destructive"
              >
                <AlertCircle
                  className="mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />
                <span className="min-w-0 break-words">{importError}</span>
              </div>
            )}
            <div className="space-y-3">
              {parsed.plans.map((plan, planIndex) => (
                <section
                  key={`${plan.name}-${planIndex}`}
                  className="overflow-hidden rounded-3xl border border-border/70"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border/50 bg-muted/30 px-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-foreground">
                        {plan.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {plan.focus} · {plan.difficulty} ·{" "}
                        {plan.durationMinutes} min · {plan.frequencyPerWeek}×
                        / week
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-background px-2.5 py-1 text-[11px] font-semibold tabular-nums text-muted-foreground ring-1 ring-border/60">
                      {plan.items.length} exercises
                    </span>
                  </div>
                  <ul className="divide-y divide-border/50">
                    {plan.items.map((item, itemIndex) => {
                      const metrics = itemMetrics(item);
                      return (
                        <li
                          key={`${item.dayOfWeek}-${itemIndex}-${item.name}`}
                          className="flex items-center gap-3 px-4 py-2.5"
                        >
                          <span className="w-8 shrink-0 text-[10px] font-semibold uppercase tracking-wide text-primary/80">
                            {DAY_NAMES[item.dayOfWeek] ?? ""}
                          </span>
                          <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                            {item.name}
                          </span>
                          {metrics && (
                            <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                              {metrics}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2.5 border-t border-border/60 bg-background/95 px-6 py-4">
        {step === "prompt" && (
          <Button
            type="button"
            onClick={() => setStep("paste")}
            className="h-12 w-full gap-2 rounded-full text-base font-bold"
          >
            {promptCopied ? "Paste its JSON" : "Paste JSON"}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        )}
        {step === "paste" && (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setStep("prompt")}
              className="h-12 gap-1.5 rounded-full px-5 text-base font-bold"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back
            </Button>
            <Button
              type="button"
              disabled={!pasteResult?.parsed}
              onClick={openReview}
              className="h-12 flex-1 gap-2 rounded-full text-base font-bold"
            >
              Review
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </>
        )}
        {step === "review" && (
          <>
            <Button
              type="button"
              variant="outline"
              disabled={importing}
              onClick={() => {
                setImportError(null);
                setStep("paste");
              }}
              className="h-12 gap-1.5 rounded-full px-5 text-base font-bold"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back
            </Button>
            <Button
              type="button"
              disabled={importing}
              onClick={() => void handleImport()}
              className="h-12 flex-1 gap-2 rounded-full text-base font-bold"
            >
              {importing && (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              )}
              Import {parsed?.totalItems ?? 0} exercises
            </Button>
          </>
        )}
      </div>
    </>
  );
}
