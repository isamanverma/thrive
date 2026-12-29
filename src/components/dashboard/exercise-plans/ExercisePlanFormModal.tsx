"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
  Dumbbell,
  Flame,
  HeartPulse,
  Layers,
  Loader2,
  Plus,
  Sparkles,
  StretchHorizontal,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type {
  ExercisePlanDraft,
  ExercisePlanView,
} from "@/lib/exercisePlans";
import type { ExercisePlanTemplate } from "@/lib/exercisePlanTemplates";
import { cn } from "@/lib/utils";

import { ExercisePlanBuilder } from "./ExercisePlanBuilder";

export interface ExercisePlanFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialPlan?: ExercisePlanView | null;
  templates: ExercisePlanTemplate[];
  onCreate: (draft: ExercisePlanDraft) => Promise<boolean>;
  onUpdate: (id: string, draft: ExercisePlanDraft) => Promise<boolean>;
  onCreateFromTemplate: (template: ExercisePlanTemplate) => Promise<boolean>;
}

function focusMeta(focus: string): {
  icon: LucideIcon;
  wrapClass: string;
  iconClass: string;
} {
  const normalized = focus.toLowerCase();
  if (normalized.includes("cardio")) {
    return {
      icon: HeartPulse,
      wrapClass: "bg-rose-500/10",
      iconClass: "text-rose-600 dark:text-rose-400",
    };
  }
  if (normalized.includes("flex")) {
    return {
      icon: StretchHorizontal,
      wrapClass: "bg-sky-500/10",
      iconClass: "text-sky-600 dark:text-sky-400",
    };
  }
  if (normalized.includes("high") || normalized.includes("hiit")) {
    return {
      icon: Flame,
      wrapClass: "bg-red-500/10",
      iconClass: "text-red-600 dark:text-red-400",
    };
  }
  return {
    icon: Dumbbell,
    wrapClass: "bg-primary/10",
    iconClass: "text-primary",
  };
}

export function ExercisePlanFormModal({
  open,
  onOpenChange,
  initialPlan,
  templates,
  onCreate,
  onUpdate,
  onCreateFromTemplate,
}: ExercisePlanFormModalProps) {
  const busyRef = useRef(false);
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && busyRef.current) return;
        onOpenChange(next);
      }}
    >
      <DialogContent className="flex max-h-[92dvh] w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl">
        {open && (
          <ModalBody
            initialPlan={initialPlan ?? null}
            templates={templates}
            busyRef={busyRef}
            onClose={() => onOpenChange(false)}
            onCreate={onCreate}
            onUpdate={onUpdate}
            onCreateFromTemplate={onCreateFromTemplate}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

interface ModalBodyProps {
  initialPlan: ExercisePlanView | null;
  templates: ExercisePlanTemplate[];
  busyRef: { current: boolean };
  onClose: () => void;
  onCreate: (draft: ExercisePlanDraft) => Promise<boolean>;
  onUpdate: (id: string, draft: ExercisePlanDraft) => Promise<boolean>;
  onCreateFromTemplate: (template: ExercisePlanTemplate) => Promise<boolean>;
}

function ModalBody({
  initialPlan,
  templates,
  busyRef,
  onClose,
  onCreate,
  onUpdate,
  onCreateFromTemplate,
}: ModalBodyProps) {
  const [mode, setMode] = useState<"chooser" | "builder">(
    initialPlan ? "builder" : "chooser",
  );

  const handleBusyChange = (busy: boolean) => {
    busyRef.current = busy;
  };

  if (mode === "builder") {
    return (
      <ExercisePlanBuilder
        initialPlan={initialPlan}
        onClose={onClose}
        onBusyChange={handleBusyChange}
        onCreate={onCreate}
        onUpdate={onUpdate}
        onBackToTemplates={
          initialPlan ? undefined : () => setMode("chooser")
        }
      />
    );
  }

  return (
    <TemplateChooser
      templates={templates}
      busyRef={busyRef}
      onClose={onClose}
      onCreateFromTemplate={onCreateFromTemplate}
      onBuildCustom={() => setMode("builder")}
    />
  );
}

function TemplateChooser({
  templates,
  busyRef,
  onClose,
  onCreateFromTemplate,
  onBuildCustom,
}: {
  templates: ExercisePlanTemplate[];
  busyRef: { current: boolean };
  onClose: () => void;
  onCreateFromTemplate: (template: ExercisePlanTemplate) => Promise<boolean>;
  onBuildCustom: () => void;
}) {
  const [busyTemplateId, setBusyTemplateId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const isBusy = busyTemplateId !== null;

  const handleUseTemplate = async (template: ExercisePlanTemplate) => {
    if (isBusy) return;
    setError(null);
    setBusyTemplateId(template.id);
    busyRef.current = true;
    try {
      const ok = await onCreateFromTemplate(template);
      if (ok) {
        onClose();
      } else {
        setError(`Could not create "${template.name}". Please try again.`);
      }
    } catch {
      setError(`Could not create "${template.name}". Please try again.`);
    } finally {
      busyRef.current = false;
      setBusyTemplateId(null);
    }
  };

  return (
    <>
      <DialogHeader className="shrink-0 gap-1.5 border-b border-border/60 px-6 py-5 pr-14 text-left">
        <DialogTitle className="font-heading text-lg font-semibold tracking-tight">
          New exercise plan
        </DialogTitle>
        <DialogDescription>
          Start from a ready-made routine or build your own from 1,324
          exercises.
        </DialogDescription>
      </DialogHeader>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5">
        <section aria-label="Starter templates" className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h3 className="flex items-center gap-1.5 font-heading text-sm font-semibold tracking-tight">
              <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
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
                No starter templates right now. Build a custom plan instead.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {templates.map((template) => {
                const meta = focusMeta(template.focus);
                const FocusIcon = meta.icon;
                const isTemplateBusy = busyTemplateId === template.id;
                const exerciseDays = new Set(
                  template.items.map((item) => item.dayOfWeek),
                ).size;
                return (
                  <article
                    key={template.id}
                    aria-busy={isTemplateBusy || undefined}
                    className="flex flex-col rounded-xl border border-border/60 bg-card p-4 transition-colors hover:border-primary/30"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={cn(
                          "flex size-8 shrink-0 items-center justify-center rounded-lg",
                          meta.wrapClass,
                          meta.iconClass,
                        )}
                      >
                        <FocusIcon className="size-4" aria-hidden="true" />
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
                    <p className="mt-2 text-[11px] font-medium text-muted-foreground">
                      {template.items.length} exercises · {exerciseDays}{" "}
                      {exerciseDays === 1 ? "day" : "days"} per week
                    </p>

                    <div className="mt-auto pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="w-full rounded-full"
                        onClick={() => void handleUseTemplate(template)}
                        disabled={isBusy}
                        aria-label={`Use template ${template.name}`}
                      >
                        {isTemplateBusy ? (
                          <Loader2 className="animate-spin" aria-hidden="true" />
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

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-destructive/25 bg-destructive/[0.05] px-3 py-2.5 text-xs font-medium text-destructive"
          >
            <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-border/60 px-6 py-4">
        <p className="hidden text-xs text-muted-foreground sm:block">
          Templates include exercise demos from the library.
        </p>
        <div className="flex w-full justify-end gap-2 sm:w-auto">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isBusy}
            className="rounded-full"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={onBuildCustom}
            disabled={isBusy}
            className="gap-1.5 rounded-full"
          >
            <Layers className="size-4" aria-hidden="true" />
            Build custom plan
          </Button>
        </div>
      </div>
    </>
  );
}
