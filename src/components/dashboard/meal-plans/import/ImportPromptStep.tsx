"use client";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  FileJson,
  FileText,
  Flame,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

import { MacroBreakdown } from "@/components/meals/MacroBreakdown";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/format";
import type { MacroTargets } from "@/lib/mealEntry";

export interface ImportPromptStepProps {
  prompt: string;
  targets: MacroTargets;
  onCopied?: () => void;
}

const PROMPT_MODES = [
  { icon: FileText, title: "Convert a plan", hint: "Table, list or text" },
  { icon: Sparkles, title: "Create a plan", hint: "Answer a few questions" },
];

export function ImportPromptStep({
  prompt,
  targets,
  onCopied,
}: ImportPromptStepProps) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      onCopied?.();
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Couldn't copy — select the prompt text instead.");
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold tracking-tight text-foreground">
        Copy prompt
      </h2>

      <section
        aria-label="Your daily targets"
        className="rounded-3xl border border-border/70 bg-background/70 p-4 sm:p-5"
      >
        <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
          Daily targets
        </span>
        <div className="mt-2 flex items-baseline gap-2 text-primary">
          <Flame className="size-6 shrink-0 self-center" aria-hidden="true" />
          <span className="font-heading text-4xl font-bold leading-none tabular-nums tracking-tight">
            {formatNumber(targets.calories)}
          </span>
          <span className="text-sm font-semibold text-muted-foreground">
            kcal
          </span>
        </div>
        <MacroBreakdown
          protein={targets.protein}
          carbs={targets.carbs}
          fat={targets.fat}
          className="mt-4 h-10 text-sm sm:h-11 sm:text-[15px]"
        />
      </section>

      <div className="grid grid-cols-2 gap-3">
        {PROMPT_MODES.map((mode) => {
          const Icon = mode.icon;
          return (
            <div
              key={mode.title}
              className="rounded-3xl border border-border/70 bg-muted/20 p-4"
            >
              <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-bold text-foreground">
                {mode.title}
              </p>
              <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
                {mode.hint}
              </p>
            </div>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-3xl border border-border/70 bg-muted/20">
        <div className="flex items-center gap-2 px-4 py-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <FileJson className="size-4" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1 truncate text-sm font-bold text-foreground">
            Meal Plan Generator
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void handleCopy()}
            className="h-10 shrink-0 gap-1.5 rounded-full border-primary/30 bg-primary/[0.06] px-4 text-sm font-bold text-primary hover:border-primary/45 hover:bg-primary/10 hover:text-primary"
          >
            {copied ? (
              <Check
                className="size-4 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
            ) : (
              <Copy className="size-4" aria-hidden="true" />
            )}
            {copied ? "Copied" : "Copy"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => setExpanded((value) => !value)}
            aria-expanded={expanded}
            aria-controls="meal-plan-prompt"
            aria-label={expanded ? "Hide prompt" : "Show prompt"}
            title={expanded ? "Hide prompt" : "Show prompt"}
            className="size-10 shrink-0 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            {expanded ? (
              <ChevronUp className="size-5" aria-hidden="true" />
            ) : (
              <ChevronDown className="size-5" aria-hidden="true" />
            )}
          </Button>
        </div>

        {expanded ? (
          <pre
            id="meal-plan-prompt"
            className="max-h-[360px] overflow-y-auto whitespace-pre-wrap break-words border-t border-border/50 bg-background/50 p-4 font-mono text-xs leading-relaxed text-foreground/85"
          >
            {prompt}
          </pre>
        ) : (
          <button
            type="button"
            onClick={() => setExpanded(true)}
            aria-label="Show prompt"
            className="group relative block w-full border-t border-border/50 bg-background/40 px-4 pb-6 pt-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/40"
          >
            <pre className="max-h-[96px] overflow-hidden whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-muted-foreground/80">
              {prompt}
            </pre>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 flex h-14 items-end justify-center bg-gradient-to-t from-muted via-muted/80 to-transparent pb-2"
            >
              <ChevronDown className="size-5 text-muted-foreground transition-transform group-hover:translate-y-0.5 motion-reduce:transition-none" />
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
