"use client";

import { useState } from "react";
import { AlertCircle, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { ExercisePlanView } from "@/lib/exercisePlans";
import type { ExercisePlanTemplate } from "@/lib/exercisePlanTemplates";

import { ExerciseTemplateGallery } from "./ExerciseTemplateGallery";

export interface ExercisePlansEmptyStateProps {
  templates: ExercisePlanTemplate[];
  onUseTemplate: (template: ExercisePlanTemplate) => Promise<ExercisePlanView | null>;
  onCustomizeTemplate: (template: ExercisePlanTemplate) => void;
  onAddExercise: () => void;
  onBuildCustom: () => void;
}

export function ExercisePlansEmptyState({
  templates,
  onUseTemplate,
  onCustomizeTemplate,
  onAddExercise,
  onBuildCustom,
}: ExercisePlansEmptyStateProps) {
  const [busyTemplateId, setBusyTemplateId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const busy = busyTemplateId !== null;

  const handleUse = async (template: ExercisePlanTemplate) => {
    if (busy) return;
    setError(null);
    setBusyTemplateId(template.id);
    try {
      const created = await onUseTemplate(template);
      if (!created) {
        setError(`Couldn't create "${template.name}". Try again.`);
      }
    } catch {
      setError(`Couldn't create "${template.name}". Try again.`);
    } finally {
      setBusyTemplateId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-semibold tracking-tight">
            Start fresh
          </h2>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            Pick a ready-made routine, add one exercise on its own, or start
            from scratch. Every library exercise includes a demo, target
            muscles, and instructions.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            onClick={onAddExercise}
            disabled={busy}
            className="gap-1.5 rounded-full"
          >
            <Plus className="size-4" aria-hidden="true" />
            Add exercise
          </Button>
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
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-destructive/25 bg-destructive/[0.05] px-3 py-2.5 text-xs font-medium text-destructive"
        >
          <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <ExerciseTemplateGallery
        templates={templates}
        busyTemplateId={busyTemplateId}
        disabled={busy}
        onUse={(template) => void handleUse(template)}
        onCustomize={onCustomizeTemplate}
        className="lg:grid-cols-3"
      />
    </div>
  );
}
