"use client";

import { useRef, useState } from "react";
import { AlertCircle, Plus } from "lucide-react";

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

import { ExercisePlanBuilder } from "./ExercisePlanBuilder";
import { ExerciseTemplateGallery } from "./ExerciseTemplateGallery";

export interface ExercisePlanFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialPlan?: ExercisePlanView | null;
  initialTemplate?: ExercisePlanTemplate | null;
  templates: ExercisePlanTemplate[];
  defaultDayOfWeek: number;
  initialMode?: "chooser" | "builder";
  onCreate: (draft: ExercisePlanDraft) => Promise<ExercisePlanView | null>;
  onUpdate: (
    id: string,
    draft: ExercisePlanDraft,
  ) => Promise<ExercisePlanView | null>;
  onCreateFromTemplate: (
    template: ExercisePlanTemplate,
  ) => Promise<ExercisePlanView | null>;
}

export function ExercisePlanFormModal({
  open,
  onOpenChange,
  initialPlan,
  initialTemplate,
  templates,
  defaultDayOfWeek,
  initialMode = "chooser",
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
            initialTemplate={initialTemplate ?? null}
            templates={templates}
            defaultDayOfWeek={defaultDayOfWeek}
            initialMode={initialMode}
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

function ModalBody({
  initialPlan,
  initialTemplate,
  templates,
  defaultDayOfWeek,
  initialMode,
  busyRef,
  onClose,
  onCreate,
  onUpdate,
  onCreateFromTemplate,
}: {
  initialPlan: ExercisePlanView | null;
  initialTemplate: ExercisePlanTemplate | null;
  templates: ExercisePlanTemplate[];
  defaultDayOfWeek: number;
  initialMode: "chooser" | "builder";
  busyRef: { current: boolean };
  onClose: () => void;
  onCreate: (draft: ExercisePlanDraft) => Promise<ExercisePlanView | null>;
  onUpdate: (
    id: string,
    draft: ExercisePlanDraft,
  ) => Promise<ExercisePlanView | null>;
  onCreateFromTemplate: (
    template: ExercisePlanTemplate,
  ) => Promise<ExercisePlanView | null>;
}) {
  const [mode, setMode] = useState<"chooser" | "builder">(
    initialPlan || initialTemplate ? "builder" : initialMode,
  );
  const [selectedTemplate, setSelectedTemplate] =
    useState<ExercisePlanTemplate | null>(initialTemplate);

  if (mode === "builder") {
    return (
      <ExercisePlanBuilder
        initialPlan={initialPlan}
        initialTemplate={initialPlan ? null : selectedTemplate}
        defaultDayOfWeek={defaultDayOfWeek}
        onClose={onClose}
        onBusyChange={(busy) => {
          busyRef.current = busy;
        }}
        onCreate={onCreate}
        onUpdate={onUpdate}
        onBackToTemplates={
          initialPlan
            ? undefined
            : () => {
                setSelectedTemplate(null);
                setMode("chooser");
              }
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
      onCustomize={(template) => {
        setSelectedTemplate(template);
        setMode("builder");
      }}
    />
  );
}

function TemplateChooser({
  templates,
  busyRef,
  onClose,
  onCreateFromTemplate,
  onBuildCustom,
  onCustomize,
}: {
  templates: ExercisePlanTemplate[];
  busyRef: { current: boolean };
  onClose: () => void;
  onCreateFromTemplate: (
    template: ExercisePlanTemplate,
  ) => Promise<ExercisePlanView | null>;
  onBuildCustom: () => void;
  onCustomize: (template: ExercisePlanTemplate) => void;
}) {
  const [busyTemplateId, setBusyTemplateId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const busy = busyTemplateId !== null;

  const handleUse = async (template: ExercisePlanTemplate) => {
    if (busy) return;
    setError(null);
    setBusyTemplateId(template.id);
    busyRef.current = true;
    try {
      const created = await onCreateFromTemplate(template);
      if (created) {
        onClose();
      } else {
        setError(`Couldn't create "${template.name}". Try again.`);
      }
    } catch {
      setError(`Couldn't create "${template.name}". Try again.`);
    } finally {
      busyRef.current = false;
      setBusyTemplateId(null);
    }
  };

  return (
    <>
      <DialogHeader className="shrink-0 gap-1.5 border-b border-border/60 px-6 py-5 pr-14 text-left">
        <DialogTitle className="font-heading text-lg font-semibold tracking-tight">
          New plan
        </DialogTitle>
        <DialogDescription>
          Pick a starting routine or build your own from the exercise library.
        </DialogDescription>
      </DialogHeader>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-5">
        {templates.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border/70 px-4 py-8 text-center text-sm text-muted-foreground">
            No starter routines available. Build a custom plan instead.
          </p>
        ) : (
          <ExerciseTemplateGallery
            templates={templates}
            busyTemplateId={busyTemplateId}
            disabled={busy}
            onUse={(template) => void handleUse(template)}
            onCustomize={onCustomize}
          />
        )}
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

      <div className="flex shrink-0 items-center justify-end gap-3 border-t border-border/60 px-6 py-4">
        <Button
          type="button"
          variant="outline"
          onClick={onBuildCustom}
          disabled={busy}
          className="gap-1.5 rounded-full"
        >
          <Plus className="size-4" aria-hidden="true" />
          Build custom plan
        </Button>
      </div>
    </>
  );
}
