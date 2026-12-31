"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatMiuDateLabel, formatMiuWeight } from "@/lib/miu/format";
import { parseWeightIntent } from "@/lib/miu/intent";
import type { MiuWeightIntent } from "@/lib/miu/types";
import type { ProgressEntryView } from "@/lib/progress";
import {
  fetchProgressOverview,
  logWeightEntry,
} from "@/lib/progressClient";

import { MiuInputHeader } from "./MiuInputHeader";

export interface MiuWeightSaved {
  entry: ProgressEntryView;
  previous: ProgressEntryView | null;
}

export function MiuWeightPanel({
  todayKey,
  onBack,
  onSaved,
}: {
  todayKey: string;
  onBack: () => void;
  onSaved: (result: MiuWeightSaved) => void;
}) {
  const [input, setInput] = useState("");
  const [parsedInput, setParsedInput] = useState<string | null>(null);
  const [intent, setIntent] = useState<MiuWeightIntent | null>(null);
  const [weightText, setWeightText] = useState("");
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
    const parsed = parseWeightIntent(text, todayKey, {
      allowBareNumber: true,
    });
    if (!parsed) {
      setError("Enter a weight in kg, e.g. 82.4 or 82.4 yesterday.");
      return false;
    }
    setIntent(parsed);
    setWeightText(String(parsed.weight));
    setParsedInput(text);
    setError(null);
    return true;
  };

  const save = async () => {
    if (!intent || saving) return;
    const weight = Number(weightText);
    if (!Number.isFinite(weight) || weight < 1 || weight > 500) {
      setError("Weight must be between 1 and 500 kg.");
      return;
    }
    const rounded = Math.round(weight * 100) / 100;
    setSaving(true);
    setError(null);
    try {
      let previous: ProgressEntryView | null = null;
      try {
        const overview = await fetchProgressOverview(intent.dateKey, 7, {
          force: true,
        });
        previous =
          overview.entries.find(
            (entry) => entry.date === intent.dateKey && entry.weight != null,
          ) ?? null;
      } catch {
        previous = null;
      }
      const entry = await logWeightEntry({
        date: intent.dateKey,
        weight: rounded,
      });
      if (!mountedRef.current) return;
      onSaved({ entry, previous });
    } catch (saveError) {
      if (!mountedRef.current) return;
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Failed to save weight entry",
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
      setError("Enter a weight in kg, e.g. 82.4.");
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
    setIntent(null);
    setWeightText("");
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
        {!intent ? (
          <div className="px-4 pb-4 pt-4 text-xs leading-relaxed text-muted-foreground">
            <p>
              Log a weigh-in for today or yesterday. You can type a bare number
              like “82.4” or add “yesterday”. You’ll confirm before it’s saved.
            </p>
          </div>
        ) : (
          <section
            aria-label="Confirm weight"
            className="mx-3 my-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:mx-3.5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Confirm weigh-in
                </p>
                <p className="mt-1 font-heading text-2xl font-semibold leading-none text-foreground">
                  {formatMiuWeight(Number(weightText) || 0)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {formatMiuDateLabel(intent.dateKey, todayKey)}
                </p>
              </div>
              <label className="block w-28 text-[11px] font-medium text-muted-foreground">
                Weight (kg)
                <input
                  type="number"
                  min={1}
                  max={500}
                  step="0.1"
                  inputMode="decimal"
                  value={weightText}
                  onChange={(event) => setWeightText(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      void save();
                    }
                  }}
                  disabled={saving}
                  aria-label="Weight in kilograms"
                  className="mt-1 h-9 w-full rounded-lg border border-border/70 bg-background px-2.5 text-sm font-medium text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
                />
              </label>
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
                {saving ? "Saving…" : "Log weight"}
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
            ? "Press ↵ to log, or type a new weight…"
            : "Weight in kg, e.g. 82.4 or 82.4 yesterday"
        }
        ariaLabel="Log weight"
        icon="scale"
        onBack={onBack}
        backLabel="Back to commands"
        readOnly={saving}
        showSubmit
        submitLabel={parsedInput !== null ? "Confirm weight" : "Continue"}
      />

    </>
  );
}
