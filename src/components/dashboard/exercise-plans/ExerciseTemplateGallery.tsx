"use client";

import { useState } from "react";
import { ChevronRight, Clock3, Loader2, Pencil, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DAY_NAMES } from "@/lib/exercisePlans";
import type {
  ExercisePlanTemplate,
  ExercisePlanTemplateItem,
} from "@/lib/exercisePlanTemplates";
import { getTemplateExerciseImage } from "@/lib/exerciseTemplateMedia";
import { cn } from "@/lib/utils";

import { ExerciseThumbnail } from "./ExerciseThumbnail";

export interface ExerciseTemplateGalleryProps {
  templates: ExercisePlanTemplate[];
  busyTemplateId: string | null;
  disabled?: boolean;
  onUse: (template: ExercisePlanTemplate) => void;
  onCustomize: (template: ExercisePlanTemplate) => void;
  className?: string;
}

function itemMetrics(item: ExercisePlanTemplateItem): string {
  const parts: string[] = [];
  if (item.sets != null && item.reps != null) {
    parts.push(`${item.sets} × ${item.reps}`);
  } else if (item.sets != null) {
    parts.push(`${item.sets} sets`);
  } else if (item.reps != null) {
    parts.push(`${item.reps} reps`);
  }
  if (item.durationMinutes != null) {
    parts.push(`${item.durationMinutes} min`);
  }
  return parts.join(" · ");
}

function previewItems(items: ExercisePlanTemplateItem[]): ExercisePlanTemplateItem[] {
  const seen = new Set<string | null>();
  const picked: ExercisePlanTemplateItem[] = [];
  for (const item of items) {
    if (seen.has(item.exerciseId)) continue;
    if (!getTemplateExerciseImage(item.exerciseId)) continue;
    seen.add(item.exerciseId);
    picked.push(item);
    if (picked.length === 3) break;
  }
  return picked;
}

export function ExerciseTemplateGallery({
  templates,
  busyTemplateId,
  disabled = false,
  onUse,
  onCustomize,
  className,
}: ExerciseTemplateGalleryProps) {
  const [previewTemplate, setPreviewTemplate] =
    useState<ExercisePlanTemplate | null>(null);

  const previewBusy =
    previewTemplate !== null && busyTemplateId === previewTemplate.id;
  const previewSortedItems = previewTemplate
    ? [...previewTemplate.items].sort(
        (a, b) => a.dayOfWeek - b.dayOfWeek || a.order - b.order,
      )
    : [];
  const previewDays = previewTemplate
    ? new Set(previewTemplate.items.map((item) => item.dayOfWeek)).size
    : 0;

  return (
    <>
      <div className={cn("grid gap-3 sm:grid-cols-2", className)}>
        {templates.map((template) => {
          const busy = busyTemplateId === template.id;
          const days = new Set(template.items.map((item) => item.dayOfWeek))
            .size;
          const thumbs = previewItems(template.items);
          return (
            <button
              key={template.id}
              type="button"
              aria-busy={busy || undefined}
              onClick={() => setPreviewTemplate(template)}
              disabled={disabled}
              aria-label={`View exercises in ${template.name}`}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card text-left transition-all hover:border-primary/40 hover:shadow-[0_8px_24px_-16px_rgba(0,0,0,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:pointer-events-none disabled:opacity-60"
            >
              <div className="relative grid h-28 grid-cols-3 gap-px overflow-hidden bg-border/40">
                {thumbs.map((item, index) => (
                  <div
                    key={`${template.id}-${item.exerciseId}-${index}`}
                    className="flex items-center justify-center bg-white p-2"
                  >
                    <ExerciseThumbnail
                      image={getTemplateExerciseImage(item.exerciseId)}
                      alt=""
                      name={item.name}
                      category={item.category}
                      muscleGroup={item.muscleGroup}
                      className="size-full object-contain"
                    />
                  </div>
                ))}
                {busy && (
                  <span className="absolute inset-0 flex items-center justify-center bg-background/70">
                    <Loader2
                      className="size-5 animate-spin text-primary"
                      aria-hidden="true"
                    />
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-heading text-[15px] font-semibold leading-snug tracking-tight">
                      {template.name}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {template.focus} · {template.difficulty} ·{" "}
                      {template.durationMinutes} min
                    </p>
                  </div>
                  <ChevronRight
                    className="mt-1 size-4 shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {template.description}
                </p>
                <div className="mt-auto flex items-center justify-between gap-2 pt-4 text-[11px]">
                  <span className="text-muted-foreground">
                    {template.items.length} exercises · {days}{" "}
                    {days === 1 ? "day" : "days"}
                  </span>
                  <span className="font-medium text-primary">View plan</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <Dialog
        open={previewTemplate !== null}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setPreviewTemplate(null);
        }}
      >
        <DialogContent className="flex max-h-[88dvh] w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl">
          {previewTemplate && (
            <>
              <DialogHeader className="shrink-0 gap-2 border-b border-border/60 px-6 py-5 pr-14 text-left">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <DialogTitle className="font-heading text-lg font-semibold tracking-tight">
                      {previewTemplate.name}
                    </DialogTitle>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground">
                      <span>{previewTemplate.focus}</span>
                      <span aria-hidden="true">·</span>
                      <span>{previewTemplate.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock3 className="size-3" aria-hidden="true" />
                        {previewTemplate.durationMinutes} min
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{previewTemplate.frequencyPerWeek}× / week</span>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-muted/70 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                    {previewTemplate.items.length} exercises · {previewDays}{" "}
                    {previewDays === 1 ? "day" : "days"}
                  </span>
                </div>
                <DialogDescription className="text-xs leading-relaxed text-muted-foreground">
                  {previewTemplate.description}
                </DialogDescription>
              </DialogHeader>

              <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {previewSortedItems.map((item, index) => {
                    const metrics = itemMetrics(item);
                    const detailLine = [item.muscleGroup, metrics]
                      .filter(Boolean)
                      .join(" · ");
                    return (
                      <div
                        key={`${item.dayOfWeek}-${item.order}-${item.exerciseId}-${index}`}
                        className="flex min-w-0 items-center gap-3 rounded-2xl border border-border/60 bg-card p-3"
                      >
                        <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/50 bg-white p-1">
                          <ExerciseThumbnail
                            image={getTemplateExerciseImage(item.exerciseId)}
                            alt=""
                            name={item.name}
                            category={item.category}
                            muscleGroup={item.muscleGroup}
                            className="size-full object-contain"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="shrink-0 rounded-full bg-primary/[0.08] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-primary">
                              {DAY_NAMES[item.dayOfWeek] ?? ""}
                            </span>
                            <p className="min-w-0 flex-1 truncate text-sm font-semibold leading-snug">
                              {item.name}
                            </p>
                          </div>
                          {detailLine && (
                            <p className="mt-1 truncate text-[11px] text-muted-foreground">
                              {detailLine}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <DialogFooter className="shrink-0 flex-row flex-wrap items-center justify-between gap-2 border-t border-border/60 px-6 py-4 sm:justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    const template = previewTemplate;
                    setPreviewTemplate(null);
                    onUse(template);
                  }}
                  disabled={disabled || previewBusy}
                  className="rounded-full"
                >
                  {previewBusy ? (
                    <Loader2
                      className="size-3.5 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Plus className="size-3.5" aria-hidden="true" />
                  )}
                  Use plan
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    const template = previewTemplate;
                    setPreviewTemplate(null);
                    onCustomize(template);
                  }}
                  disabled={disabled || previewBusy}
                  className="gap-1.5 rounded-full"
                >
                  <Pencil className="size-3.5" aria-hidden="true" />
                  Customize plan
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
