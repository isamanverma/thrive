"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import {
  Activity,
  Bike,
  Check,
  ChevronDown,
  Clock3,
  Dumbbell,
  Footprints,
  HeartPulse,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Trophy,
  Waves,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  ACTIVITY_DURATION_MAX,
  ACTIVITY_DURATION_MIN,
  type ActivityIntensity,
  type ExerciseActivityView,
} from "@/lib/exerciseActivities";
import type { CreateExerciseActivityInput } from "@/lib/exerciseActivitiesClient";
import { cn } from "@/lib/utils";

const ACTIVITY_SUGGESTIONS = [
  { name: "Run", icon: Footprints },
  { name: "Walk", icon: Footprints },
  { name: "Cycle", icon: Bike },
  { name: "Badminton", icon: Trophy },
  { name: "Gym", icon: Dumbbell },
  { name: "Yoga", icon: HeartPulse },
  { name: "Swim", icon: Waves },
  { name: "Cricket", icon: Trophy },
] as const;

const QUICK_DURATIONS = [15, 30, 45, 60, 90, 120] as const;

const INTENSITY_BY_LEVEL: Array<ActivityIntensity | null> = [
  null,
  "light",
  "moderate",
  "vigorous",
];

export interface ExerciseActivityDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dateKey: string;
  hasScheduledExercises: boolean;
  initialActivity?: ExerciseActivityView | null;
  onSave: (input: CreateExerciseActivityInput) => Promise<void>;
}

export function ExerciseActivityDialog({
  open,
  onOpenChange,
  dateKey,
  hasScheduledExercises,
  initialActivity = null,
  onSave,
}: ExerciseActivityDialogProps) {
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState("30");
  const [intensity, setIntensity] = useState<ActivityIntensity | null>(null);
  const [replacesPlan, setReplacesPlan] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const targetDate = initialActivity?.date ?? dateKey;
  const isEditing = Boolean(initialActivity);

  useEffect(() => {
    if (!open) return;
    setTitle(initialActivity?.title ?? "");
    setDuration(String(initialActivity?.durationMinutes ?? 30));
    setIntensity(initialActivity?.intensity ?? null);
    setReplacesPlan(
      initialActivity ? initialActivity.replacesPlan : hasScheduledExercises,
    );
    setError(null);
    setSaving(false);
  }, [open, initialActivity, hasScheduledExercises]);

  const normalizedTitle = title.trim().toLowerCase();
  const intensityLevel =
    intensity === "light"
      ? 1
      : intensity === "moderate"
        ? 2
        : intensity === "vigorous"
          ? 3
          : 0;
  const intensityFillClass =
    intensityLevel === 1
      ? "bg-emerald-500"
      : intensityLevel === 2
        ? "bg-amber-500"
        : "bg-rose-500";
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    const trimmed = title.trim();
    const minutes = Number(duration);
    if (!trimmed) {
      setError("Name your activity.");
      return;
    }
    if (
      !Number.isInteger(minutes) ||
      minutes < ACTIVITY_DURATION_MIN ||
      minutes > ACTIVITY_DURATION_MAX
    ) {
      setError(
        `Duration must be between ${ACTIVITY_DURATION_MIN} and ${ACTIVITY_DURATION_MAX} minutes.`,
      );
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave({
        date: targetDate,
        title: trimmed,
        durationMinutes: minutes,
        intensity,
        replacesPlan,
      });
      onOpenChange(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Couldn't save this activity.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        tabIndex={-1}
        showCloseButton={false}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          const content = event.currentTarget as HTMLElement | null;
          content?.focus({ preventScroll: true });
        }}
        className="flex max-h-[calc(100dvh-2rem)] w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-[600px]"
      >
        <DialogClose asChild>
          <button
            type="button"
            aria-label="Close"
            className="absolute right-3.5 top-3.5 z-20 flex size-9 items-center justify-center rounded-full border border-border/60 bg-background/80 text-muted-foreground shadow-sm backdrop-blur-sm transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:right-4 sm:top-4"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </DialogClose>
        <DialogHeader className="relative shrink-0 overflow-hidden border-b border-border/60 bg-gradient-to-br from-primary/[0.12] via-amber-500/[0.06] to-transparent px-5 py-5 pr-14 text-left sm:px-8 sm:py-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-8 -top-10 size-40 rounded-full bg-primary/10 blur-2xl"
          />
          <div className="relative z-10 flex min-h-[88px] max-w-[70%] flex-col justify-center sm:min-h-[116px]">
            <DialogTitle className="font-heading text-2xl font-semibold tracking-tight sm:text-[28px]">
              {isEditing ? "Edit activity" : "Log activity"}
            </DialogTitle>
            <DialogDescription className="sr-only">
              {isEditing
                ? "Update this activity."
                : "Log a movement outside your plan."}
            </DialogDescription>
          </div>
          <Image
            src="/mascot/steps/jogging.webp"
            alt=""
            width={144}
            height={144}
            priority
            className="pointer-events-none absolute -bottom-1 right-12 h-28 w-28 object-contain object-bottom sm:right-16 sm:h-36 sm:w-36"
          />
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
          noValidate
        >
          <div className="min-h-0 flex-1 space-y-4 px-5 py-5 sm:px-8 sm:py-6">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="activity-title"
                aria-label="Activity"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Search or type an activity"
                maxLength={80}
                autoComplete="off"
                disabled={saving}
                className="h-12 rounded-2xl pl-11 pr-4 text-sm font-medium sm:h-14 sm:text-base"
              />
            </div>

            <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-4">
              {ACTIVITY_SUGGESTIONS.map((item) => {
                const Icon = item.icon ?? Activity;
                const active = normalizedTitle === item.name.toLowerCase();
                return (
                  <button
                    key={item.name}
                    type="button"
                    disabled={saving}
                    aria-pressed={active}
                    onClick={() => setTitle(item.name)}
                    className={cn(
                      "flex h-9 min-w-0 items-center gap-2 rounded-xl border px-2.5 text-left text-xs font-medium transition-colors disabled:opacity-50",
                      active
                        ? "border-primary/40 bg-primary/10 text-primary"
                        : "border-border/70 bg-muted/20 text-foreground hover:border-border hover:bg-muted/50",
                    )}
                  >
                    <Icon
                      className={cn(
                        "size-3.5 shrink-0",
                        active ? "text-primary" : "text-muted-foreground",
                      )}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex h-12 shrink-0 items-center gap-1 rounded-2xl border border-border/70 bg-background pl-3.5 pr-1 transition-colors focus-within:border-primary focus-within:ring-[3px] focus-within:ring-primary/15">
                <Clock3
                  className="size-[18px] shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  id="activity-duration"
                  type="number"
                  inputMode="numeric"
                  min={ACTIVITY_DURATION_MIN}
                  max={ACTIVITY_DURATION_MAX}
                  aria-label="Duration in minutes"
                  value={duration}
                  onChange={(event) => setDuration(event.target.value)}
                  disabled={saving}
                  className="h-full w-12 appearance-none bg-transparent pl-1.5 text-center text-sm font-semibold tabular-nums text-foreground outline-none sm:text-base [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
                <span className="text-xs font-medium text-muted-foreground">
                  min
                </span>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      disabled={saving}
                      aria-label="Choose duration"
                      className="ml-1 flex size-9 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-50"
                    >
                      <ChevronDown className="size-4" aria-hidden="true" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="min-w-32">
                    {QUICK_DURATIONS.map((minutes) => (
                      <DropdownMenuItem
                        key={minutes}
                        onSelect={() => setDuration(String(minutes))}
                        className="justify-between"
                      >
                        <span>{minutes} min</span>
                        {Number(duration) === minutes && (
                          <Check
                            className="size-3.5 text-primary"
                            aria-hidden="true"
                          />
                        )}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <div
                title="Intensity (optional)"
                className="flex h-12 min-w-[140px] flex-1 items-center rounded-2xl border border-border/70 bg-background px-4 transition-colors focus-within:border-primary focus-within:ring-[3px] focus-within:ring-primary/15"
              >
                <div className="relative flex h-5 w-full items-center">
                  <div className="pointer-events-none h-3.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-200",
                        intensityLevel > 0 && intensityFillClass,
                      )}
                      style={{
                        width: `${(intensityLevel / 3) * 100}%`,
                      }}
                    />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={3}
                    step={1}
                    value={intensityLevel}
                    disabled={saving}
                    aria-label="Intensity (optional): light, moderate, vigorous"
                    aria-valuetext={
                      intensity
                        ? intensity.charAt(0).toUpperCase() + intensity.slice(1)
                        : "None"
                    }
                    onChange={(event) =>
                      setIntensity(
                        INTENSITY_BY_LEVEL[Number(event.target.value)] ?? null,
                      )
                    }
                    className="absolute inset-0 h-5 w-full cursor-pointer appearance-none bg-transparent outline-none disabled:cursor-not-allowed disabled:opacity-50 [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border [&::-moz-range-thumb]:border-border [&::-moz-range-thumb]:bg-background [&::-moz-range-track]:bg-transparent [&::-webkit-slider-runnable-track]:h-5 [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-border [&::-webkit-slider-thumb]:bg-background [&::-webkit-slider-thumb]:shadow-[0_1px_4px_rgba(0,0,0,0.18)]"
                  />
                </div>
              </div>
            </div>

            <div
              role="radiogroup"
              aria-label="How this activity counts"
              className="grid grid-cols-2 gap-1 rounded-2xl border border-border/70 bg-muted/30 p-1"
            >
              <button
                type="button"
                role="radio"
                aria-checked={replacesPlan}
                disabled={saving}
                onClick={() => setReplacesPlan(true)}
                title="Unfinished exercises are skipped; completed ones stay done."
                className={cn(
                  "flex h-11 items-center justify-center gap-2 rounded-xl px-2 text-sm font-semibold transition-all disabled:opacity-50",
                  replacesPlan
                    ? "bg-background text-foreground shadow-sm ring-1 ring-border/60"
                    : "text-muted-foreground hover:bg-background/60 hover:text-foreground",
                )}
              >
                <RefreshCw className="size-4" aria-hidden="true" />
                Instead of my plan
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={!replacesPlan}
                disabled={saving}
                onClick={() => setReplacesPlan(false)}
                title="Keep your scheduled exercises and log this in addition."
                className={cn(
                  "flex h-11 items-center justify-center gap-2 rounded-xl px-2 text-sm font-semibold transition-all disabled:opacity-50",
                  !replacesPlan
                    ? "bg-background text-foreground shadow-sm ring-1 ring-border/60"
                    : "text-muted-foreground hover:bg-background/60 hover:text-foreground",
                )}
              >
                <Plus className="size-4" aria-hidden="true" />
                Extra activity
              </button>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-destructive/30 bg-destructive/[0.07] px-3 py-2 text-xs font-medium text-destructive"
              >
                {error}
              </p>
            )}
          </div>

          <DialogFooter className="shrink-0 border-t border-border/60 bg-muted/20 px-5 py-4 sm:px-8 sm:py-5">
            <Button
              type="button"
              variant="outline"
              className="h-11 rounded-full px-5"
              disabled={saving}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="h-11 rounded-full px-6"
              disabled={saving}
            >
              {saving && (
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              )}
              {isEditing ? "Save changes" : "Log activity"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
