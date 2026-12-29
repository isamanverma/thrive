"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  Loader2,
  X,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { logger } from "@/lib/logger";
import { isDateKey } from "@/lib/mealDate";
import {
  buildImportedMealDrafts,
  nextMondayDateKey,
  parseMealPlanImport,
  MealPlanImportError,
  type ParsedImportPlan,
} from "@/lib/mealPlanImport";
import { buildMealPlanGeneratorPrompt } from "@/lib/mealPlanImportPrompt";
import {
  importMeals,
  type MacroTargets,
  type MealEntryView,
} from "@/lib/mealsClient";
import { cn } from "@/lib/utils";

import { ImportPasteStep, type ImportPasteResult } from "./import/ImportPasteStep";
import { ImportPromptStep } from "./import/ImportPromptStep";
import {
  ImportReviewStep,
  type ImportStartMode,
} from "./import/ImportReviewStep";

type Step = "prompt" | "paste" | "review";

const STEP_IDS: Step[] = ["prompt", "paste", "review"];

const STEP_MASCOTS: Record<Step, string> = {
  prompt: "/mascot/steps/saying-hello.webp",
  paste: "/mascot/steps/thinking.webp",
  review: "/mascot/steps/showing-plan.webp",
};

export interface ImportedMealsResult {
  created: MealEntryView[];
  skipped: number;
  startDateKey: string;
  dayCount: number;
}

export interface ImportMealPlanSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  targets: MacroTargets;
  /** Board's viewed date — default date for a 1-day plan. */
  defaultDateKey: string;
  todayKey: string;
  onImported: (result: ImportedMealsResult) => void;
}

export function ImportMealPlanSheet({
  open,
  onOpenChange,
  targets,
  defaultDateKey,
  todayKey,
  onImported,
}: ImportMealPlanSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="flex w-full flex-col gap-0 overflow-hidden p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-[560px]"
      >
        {open && (
          <ImportSheetBody
            targets={targets}
            defaultDateKey={defaultDateKey}
            todayKey={todayKey}
            onOpenChange={onOpenChange}
            onImported={onImported}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}

function ImportSheetBody({
  targets,
  defaultDateKey,
  todayKey,
  onOpenChange,
  onImported,
}: Omit<ImportMealPlanSheetProps, "open">) {
  const [step, setStep] = useState<Step>("prompt");
  const [promptCopied, setPromptCopied] = useState(false);
  const [returnedFromAi, setReturnedFromAi] = useState(false);
  const [jsonText, setJsonText] = useState("");
  const [parsed, setParsed] = useState<ParsedImportPlan | null>(null);
  const [startMode, setStartMode] = useState<ImportStartMode>("next-monday");
  const [customDate, setCustomDate] = useState(() =>
    isDateKey(defaultDateKey) ? defaultDateKey : todayKey,
  );
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  const prompt = useMemo(
    () => buildMealPlanGeneratorPrompt(targets),
    [targets],
  );

  // After copying, leaving the window/tab is our cue that the user went to
  // their AI chat. When they come back, jump straight to the Paste step.
  const promptCopiedRef = useRef(false);
  const stepRef = useRef<Step>("prompt");
  const leftForAiRef = useRef(false);

  useEffect(() => {
    stepRef.current = step;
  }, [step]);

  useEffect(() => {
    const markLeft = () => {
      if (stepRef.current === "prompt" && promptCopiedRef.current) {
        leftForAiRef.current = true;
      }
    };
    const maybeReturn = () => {
      if (!leftForAiRef.current) return;
      leftForAiRef.current = false;
      if (stepRef.current === "prompt") {
        setReturnedFromAi(true);
        setStep("paste");
      }
    };
    const handleVisibility = () => {
      if (document.visibilityState === "hidden") markLeft();
      else maybeReturn();
    };

    window.addEventListener("blur", markLeft);
    window.addEventListener("focus", maybeReturn);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      window.removeEventListener("blur", markLeft);
      window.removeEventListener("focus", maybeReturn);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  const pasteResult = useMemo<ImportPasteResult | null>(() => {
    if (!jsonText.trim()) return null;
    try {
      return { plan: parseMealPlanImport(jsonText), issues: [] };
    } catch (error) {
      if (error instanceof MealPlanImportError) {
        return { plan: null, issues: error.issues };
      }
      return {
        plan: null,
        issues: ["Couldn't read that JSON. Check it and try again."],
      };
    }
  }, [jsonText]);

  const nextMondayKey = useMemo(
    () => nextMondayDateKey(todayKey),
    [todayKey],
  );
  const isSingleDay = (parsed?.days.length ?? 7) === 1;
  const startDateKey = isSingleDay
    ? customDate
    : startMode === "today"
      ? todayKey
      : startMode === "next-monday"
        ? nextMondayKey
        : customDate;

  const built = useMemo(() => {
    if (!parsed || !isDateKey(startDateKey)) return null;
    try {
      return buildImportedMealDrafts(parsed, startDateKey);
    } catch {
      return null;
    }
  }, [parsed, startDateKey]);

  const openReview = () => {
    if (!pasteResult?.plan) return;
    const single = pasteResult.plan.days.length === 1;
    setParsed(pasteResult.plan);
    setImportError(null);
    if (single) {
      setStartMode("custom");
      setCustomDate(isDateKey(defaultDateKey) ? defaultDateKey : todayKey);
    } else {
      setStartMode("next-monday");
    }
    setStep("review");
  };

  const handleStartModeChange = (mode: ImportStartMode) => {
    if (mode === "custom") {
      const seed =
        startMode === "today"
          ? todayKey
          : startMode === "next-monday"
            ? nextMondayKey
            : customDate;
      setCustomDate(isDateKey(seed) ? seed : todayKey);
    }
    setStartMode(mode);
  };

  const handleImport = async () => {
    if (!built || importing) return;
    setImporting(true);
    setImportError(null);
    try {
      const result = await importMeals(built.drafts);
      onImported({
        created: result.created,
        skipped: result.skipped,
        startDateKey: built.startDate,
        dayCount: built.days.length,
      });
      onOpenChange(false);
    } catch (error) {
      logger.warn("meal-plan-import", "Failed to import meal plan", error);
      setImportError(
        error instanceof Error && error.message
          ? error.message
          : "Couldn't import that plan. Please try again.",
      );
      setImporting(false);
    }
  };

  const stepIndex = step === "prompt" ? 0 : step === "paste" ? 1 : 2;
  const prefersReducedMotion = useReducedMotion();

  const bubble = useMemo(() => {
    if (step === "prompt") {
      return promptCopied
        ? "Now paste it in ChatGPT, Claude, or DeepSeek — then bring the JSON back."
        : "Copy the prompt, then paste it in your AI chat.";
    }
    if (step === "paste") {
      if (pasteResult?.plan) {
        const plan = pasteResult.plan;
        return `Nice! ${plan.mealCount} ${plan.mealCount === 1 ? "meal" : "meals"} detected — tap Review.`;
      }
      if (pasteResult?.issues.length) {
        return "Hmm, that JSON needs a fix — check the notes below.";
      }
      if (returnedFromAi && !jsonText.trim()) {
        return "Welcome back! Paste the JSON it gave you.";
      }
      return "Paste the final JSON your AI gave you.";
    }
    return "Looking good — pick a day, then tap Import!";
  }, [step, promptCopied, pasteResult, returnedFromAi, jsonText]);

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
            <span
              aria-hidden="true"
              className="absolute bottom-1 left-1/2 h-4 w-20 -translate-x-1/2 rounded-full bg-primary/20 blur-md"
            />
            <Image
              src={STEP_MASCOTS[step]}
              alt=""
              width={144}
              height={144}
              className="relative size-24 object-contain drop-shadow-sm sm:size-28"
              priority
            />
          </div>
          <div className="min-w-0 flex-1 pb-1">
            <SheetTitle className="font-heading text-xl font-extrabold leading-tight tracking-tight text-foreground sm:text-[28px]">
              Import meal plan
            </SheetTitle>
            <SheetDescription className="sr-only">
              Import a meal plan from AI-generated JSON.
            </SheetDescription>
            <div
              className="mt-2"
              aria-live="polite"
              aria-atomic="true"
            >
              <motion.p
                key={bubble}
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, y: 6, scale: 0.97 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 420, damping: 32 }
                }
                className="w-fit max-w-full rounded-2xl rounded-bl-md border-2 border-border/80 bg-background px-3.5 py-2 text-xs font-bold leading-snug text-foreground shadow-sm sm:text-sm"
              >
                {bubble}
              </motion.p>
            </div>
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
          <ImportPromptStep
            prompt={prompt}
            targets={targets}
            onCopied={() => {
              promptCopiedRef.current = true;
              setPromptCopied(true);
            }}
          />
        )}
        {step === "paste" && (
          <ImportPasteStep
            value={jsonText}
            onChange={setJsonText}
            onClear={() => setJsonText("")}
            result={pasteResult}
            highlight={returnedFromAi && jsonText.trim().length === 0}
          />
        )}
        {step === "review" && parsed && (
          <ImportReviewStep
            plan={parsed}
            built={built}
            startMode={startMode}
            onStartModeChange={handleStartModeChange}
            customDate={customDate}
            onCustomDateChange={setCustomDate}
            todayKey={todayKey}
            nextMondayKey={nextMondayKey}
            error={importError}
          />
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
              disabled={!pasteResult?.plan}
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
              disabled={!built || importing}
              onClick={() => void handleImport()}
              className="h-12 flex-1 gap-2 rounded-full text-base font-bold"
            >
              {importing && (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              )}
              {built
                ? `Import ${built.totalMeals} ${built.totalMeals === 1 ? "meal" : "meals"}`
                : "Pick a date"}
            </Button>
          </>
        )}
      </div>
    </>
  );
}
