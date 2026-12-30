"use client";

import { Activity, Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useActivityVisual } from "@/hooks/useActivityVisual";
import type { ExerciseActivityView } from "@/lib/exerciseActivities";
import { formatShortDate } from "@/lib/format";
import { cn } from "@/lib/utils";

interface ExerciseActivityCardProps {
  activity: ExerciseActivityView;
  compact?: boolean;
  showDate?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
  className?: string;
}

function intensityLabel(intensity: ExerciseActivityView["intensity"]): string {
  if (!intensity) return "";
  return intensity.charAt(0).toUpperCase() + intensity.slice(1);
}

export function ExerciseActivityCard({
  activity,
  compact = false,
  showDate = false,
  onEdit,
  onDelete,
  className,
}: ExerciseActivityCardProps) {
  const visual = useActivityVisual({
    activityId: activity.id,
    title: activity.title,
    visualDataUrl: activity.visualDataUrl,
  });
  const compactMeta = [
    `${activity.durationMinutes} min`,
    showDate ? formatShortDate(activity.date) : "",
    activity.replacesPlan ? "replaced" : "extra",
  ]
    .filter(Boolean)
    .join(" · ");
  const meta = [
    `${activity.durationMinutes} min`,
    intensityLabel(activity.intensity),
    showDate ? formatShortDate(activity.date) : "",
  ]
    .filter(Boolean)
    .join(" · ");

  if (compact) {
    return (
      <div
        className={cn(
          "flex min-w-0 items-center gap-2 rounded-xl border px-2 py-1.5",
          activity.replacesPlan
            ? "border-amber-500/35 bg-amber-500/[0.06]"
            : "border-border/60 bg-card",
          className,
        )}
        title={`${activity.title} · ${meta}`}
      >
        <div className="relative size-7 shrink-0 overflow-hidden rounded-md bg-muted">
          {visual ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={visual}
              alt={activity.title}
              width={28}
              height={28}
              className="size-full object-cover"
            />
          ) : (
            <span className="flex size-full items-center justify-center text-primary/70">
              <Activity className="size-3.5" aria-hidden="true" />
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11px] font-semibold leading-tight">
            {activity.title}
          </p>
          <p className="truncate text-[10px] leading-tight text-muted-foreground">
            {compactMeta}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "group/activity flex items-center gap-3 rounded-2xl border p-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors",
        activity.replacesPlan
          ? "border-amber-500/35 bg-amber-500/[0.045]"
          : "border-border/60 bg-card",
        className,
      )}
    >
      <div className="relative size-12 shrink-0 overflow-hidden rounded-xl border border-border/50 bg-muted sm:size-14">
        {visual ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={visual}
            alt={activity.title}
            width={56}
            height={56}
            className="size-full object-cover"
          />
        ) : (
          <span className="flex size-full items-center justify-center bg-gradient-to-br from-sky-500/20 via-primary/10 to-transparent text-primary">
            <Activity className="size-5" aria-hidden="true" />
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <h4 className="truncate text-sm font-semibold leading-snug sm:text-[15px]">
          {activity.title}
        </h4>
        <p className="mt-1 truncate text-[11px] font-medium leading-tight text-muted-foreground">
          {meta}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span
            className={cn(
              "inline-flex h-5 items-center gap-1 rounded-md px-1.5 text-[10px] font-semibold",
              activity.replacesPlan
                ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                : "bg-sky-500/10 text-sky-700 dark:text-sky-300",
            )}
          >
            {activity.replacesPlan ? "Instead of plan" : "Extra activity"}
          </span>
        </div>
      </div>

      {(onEdit || onDelete) && (
        <div className="flex shrink-0 items-center gap-0.5">
          {onEdit && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={onEdit}
              aria-label={`Edit ${activity.title}`}
              className="text-muted-foreground hover:text-foreground"
            >
              <Pencil className="size-3.5" aria-hidden="true" />
            </Button>
          )}
          {onDelete && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={onDelete}
              aria-label={`Delete ${activity.title}`}
              className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
