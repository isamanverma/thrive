"use client";

import { type FormEvent, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toLocalDateKey } from "@/lib/mealDate";
import { logWeightEntry } from "@/lib/progressClient";

interface WeightLogDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved?: () => void | Promise<void>;
}

export function WeightLogDialog({
  open,
  onOpenChange,
  onSaved,
}: WeightLogDialogProps) {
  const [date, setDate] = useState(() => toLocalDateKey(new Date()));
  const [weight, setWeight] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setDate(toLocalDateKey(new Date()));
    setWeight("");
    setNotes("");
    setError(null);
  }, [open]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;

    const parsedWeight = Number(weight);
    if (
      !weight.trim() ||
      !Number.isFinite(parsedWeight) ||
      parsedWeight < 1 ||
      parsedWeight > 500
    ) {
      setError("Enter a weight between 1 and 500 kg.");
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setError("Choose a valid date.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await logWeightEntry({
        date,
        weight: parsedWeight,
        notes: notes.trim() || null,
      });
      await onSaved?.();
      onOpenChange(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save weight entry",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Log weight</DialogTitle>
          <DialogDescription>
            Record today&apos;s weigh-in or backfill a previous day. Logging the
            same date again updates that entry.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="weight-date"
                className="text-xs font-medium text-muted-foreground"
              >
                Date
              </label>
              <Input
                id="weight-date"
                type="date"
                value={date}
                max={toLocalDateKey(new Date())}
                onChange={(event) => setDate(event.target.value)}
                disabled={saving}
              />
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="weight-value"
                className="text-xs font-medium text-muted-foreground"
              >
                Weight (kg)
              </label>
              <Input
                id="weight-value"
                type="number"
                inputMode="decimal"
                step="0.1"
                min="1"
                max="500"
                placeholder="e.g. 72.4"
                value={weight}
                onChange={(event) => setWeight(event.target.value)}
                disabled={saving}
                autoFocus
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="weight-notes"
              className="text-xs font-medium text-muted-foreground"
            >
              Notes (optional)
            </label>
            <textarea
              id="weight-notes"
              rows={3}
              maxLength={500}
              placeholder="Morning weigh-in, how you felt, etc."
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              disabled={saving}
              className="min-h-20 w-full resize-y rounded-2xl border border-input bg-background px-3.5 py-2 text-sm transition-colors outline-none placeholder:text-muted-foreground hover:border-primary/40 focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-destructive/30 bg-destructive/[0.07] px-3 py-2 text-xs font-medium text-destructive"
            >
              {error}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="size-4 animate-spin" />}
              Save weight
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
