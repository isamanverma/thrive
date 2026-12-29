"use client";

import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { ExercisePlanTemplate } from "@/lib/exercisePlanTemplates";
import { cn } from "@/lib/utils";

export interface ExerciseTemplateGalleryProps {
  templates: ExercisePlanTemplate[];
  busyTemplateId: string | null;
  disabled?: boolean;
  onUse: (template: ExercisePlanTemplate) => void;
  className?: string;
}

export function ExerciseTemplateGallery({
  templates,
  busyTemplateId,
  disabled = false,
  onUse,
  className,
}: ExerciseTemplateGalleryProps) {
  return (
    <div className={cn("grid gap-3 sm:grid-cols-2", className)}>
      {templates.map((template) => {
        const busy = busyTemplateId === template.id;
        const days = new Set(template.items.map((item) => item.dayOfWeek)).size;
        return (
          <article
            key={template.id}
            aria-busy={busy || undefined}
            className="flex flex-col rounded-xl border border-border/70 bg-card p-4"
          >
            <h3 className="font-heading text-sm font-semibold tracking-tight">
              {template.name}
            </h3>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              {template.focus} · {template.difficulty} ·{" "}
              {template.durationMinutes} min · {template.frequencyPerWeek}× per
              week
            </p>
            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
              {template.description}
            </p>
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="text-[11px] text-muted-foreground">
                {template.items.length} exercises · {days}{" "}
                {days === 1 ? "day" : "days"}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onUse(template)}
                disabled={disabled}
                aria-label={`Use template ${template.name}`}
                className="h-8 rounded-full px-3 text-xs"
              >
                {busy && (
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                )}
                Use plan
              </Button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
