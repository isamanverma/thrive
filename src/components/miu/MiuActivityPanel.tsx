"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { ExerciseActivityView } from "@/lib/exerciseActivities";
import { createExerciseActivity } from "@/lib/exerciseActivitiesClient";
import { formatMiuDateLabel, formatMiuDuration } from "@/lib/miu/format";
import { parseActivityIntent } from "@/lib/miu/intent";
import { cn } from "@/lib/utils";

import { MiuInputHeader } from "./MiuInputHeader";

const INTENSITIES: Array<{
  value: "light" | "moderate" | "vigorous";
  label: string;
}> = [
  { value: "light", label: "Light" },
  { value: "moderate", label: "Moderate" },
  { value: "vigorous", label: "Vigorous" },
];

function capitalize(value: string): string {
  if (!value) return value;
  return value[0].toUpperCase() + value.slice(1);
}

export function MiuActivityPanel({
  todayKey,
  onBack,
  onSaved,
}: {
  todayKey: string;
  onBack: () => void;
  onSaved: (activity: ExerciseActivityView) => void;
}) {
  const [input, setInput] = useState("");
  const [parsedInput, setParsedInput] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [durationText, setDurationText] = useState("30");
  const [intensity, setIntensity] = useState<"light" | "moderate" | "vigorous">(
    "moderate",
  );
  const [dateKey, setDateKey] = useState(todayKey);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const applyParsed = (text: string): boolean => {
    const intent = parseActivityIntent(text, todayKey);
    if (!intent) {
      setError(
        "Add an activity for today or yesterday, e.g. \"30 min run\".",
      );
      return false;
    }
    setTitle(intent.title);
    setDurationText(String(intent.durationMinutes));
    setIntensity(intent.intensity);
    setDateKey(intent.dateKey);
    setParsedInput(text);
    setError(null);
    return true;
  };

  const save = async () => {
    if (saving) return;
    const cleanTitle = title.trim();
    const minutes = Number(durationText);
    if (!cleanTitle) {
      setError("Add an activity title, e.g. \"Run\".");
      return;
    }
    if (
      !Number.isFinite(minutes) ||
      !Number.isInteger(minutes) ||
      minutes < 1 ||
      minutes > 600
    ) {
      setError("Duration must be a whole number from 1 to 600 minutes.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const created = await createExerciseActivity({
        date: dateKey,
        title: cleanTitle.slice(0, 80),
        durationMinutes: minutes,
        intensity,
        replacesPlan: false,
      });
      if (!mountedRef.current) return;
      onSaved(created);
    } catch (saveError) {
      if (!mountedRef.current) return;
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Failed to log activity",
      );
    } finally {
      if (mountedRef.current) setSaving(false);
    }
  };

  const handleSubmit = () => {
    if (saving) return;
    const trimmed = input.trim();
    if (parsedInput !== null) {
      if (!trimmed || trimmed === parsedInput) {
        void save();
        return;
      }
      applyParsed(trimmed);
      return;
    }
    if (!trimmed) {
      setError("Describe an activity, e.g. \"30 min run\".");
      return;
    }
    applyParsed(trimmed);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (
      event.key === "Backspace" &&
      input === "" &&
      parsedInput === null &&
      !saving
    ) {
      event.preventDefault();
      onBack();
    }
  };

  const startOver = () => {
    setInput("");
    setParsedInput(null);
    setTitle("");
    setDurationText("30");
    setIntensity("moderate");
    setDateKey(todayKey);
    setError(null);
    inputRef.current?.focus();
  };

  return (
    <>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {error && (
          <div
            role="alert"
            className="mx-3 mt-3 flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive sm:mx-3.5"
          >
            <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
        {parsedInput === null ? (
          <div className="px-4 pb-4 pt-4 text-xs leading-relaxed text-muted-foreground">
            <p>
              Describe an activity with an optional duration and intensity —
              “30 min run”, “45 min light walk yesterday”, “1 hour yoga”.
              You’ll confirm before it’s saved.
            </p>
          </div>
        ) : (
          <section
            aria-label="Confirm activity"
            className="mx-3 my-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:mx-3.5"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Confirm activity
              </p>
              <p className="text-xs text-muted-foreground">
                {formatMiuDateLabel(dateKey, todayKey)}
              </p>
            </div>
            <label className="mt-3 block text-[11px] font-medium text-muted-foreground">
              Activity
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    void save();
                  }
                }}
                disabled={saving}
                aria-label="Activity title"
                className="mt-1 h-9 w-full rounded-lg border border-border/70 bg-background px-2.5 text-sm font-medium text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
              />
            </label>
            <div className="mt-3 grid grid-cols-[110px_1fr] gap-3">
              <label className="block text-[11px] font-medium text-muted-foreground">
                Duration
                <span className="relative mt-1 block">
                  <input
                    type="number"
                    min={1}
                    max={600}
                    inputMode="numeric"
                    value={durationText}
                    onChange={(event) => setDurationText(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        void save();
                      }
                    }}
                    disabled={saving}
                    aria-label="Duration in minutes"
                    className="h-9 w-full rounded-lg border border-border/70 bg-background px-2.5 pr-8 text-sm font-medium text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
                  />
                  <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground">
                    min
                  </span>
                </span>
              </label>
              <div className="block text-[11px] font-medium text-muted-foreground">
                Intensity
                <div
                  role="group"
                  aria-label="Activity intensity"
                  className="mt-1 grid grid-cols-3 gap-1"
                >
                  {INTENSITIES.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={intensity === option.value}
                      disabled={saving}
                      onClick={() => setIntensity(option.value)}
                      className={cn(
                        "h-9 rounded-lg border px-1.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60",
                        intensity === option.value
                          ? "border-primary/50 bg-primary/10 text-primary"
                          : "border-border/70 bg-background text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                      )}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                disabled={saving}
                onClick={() => void save()}
                className="h-9 flex-1 rounded-full px-4 text-xs font-semibold"
              >
                {saving && (
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                )}
                {saving
                  ? "Saving…"
                  : `Log activity · ${capitalize(formatMiuDuration(Number(durationText) > 0 ? Number(durationText) : 0))}`}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={saving}
                onClick={startOver}
                className="h-9 rounded-full px-3 text-xs text-muted-foreground"
              >
                Start over
              </Button>
            </div>
          </section>
        )}
      </div>
      <MiuInputHeader
        inputRef={inputRef}
        value={input}
        onChange={setInput}
        onSubmit={handleSubmit}
        onKeyDown={handleKeyDown}
        placeholder={
          parsedInput !== null
            ? "Press ↵ to log, or type a new activity…"
            : "e.g. 30 min run, 45 min walk yesterday"
        }
        ariaLabel="Describe an activity"
        icon="activity"
        onBack={onBack}
        backLabel="Back to commands"
        readOnly={saving}
        showSubmit
        submitLabel={parsedInput !== null ? "Confirm activity" : "Continue"}
      />

    </>
  );
}
