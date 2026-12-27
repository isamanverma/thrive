"use client";

import { useState } from "react";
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
import { formatMediumDate } from "@/lib/format";
import { isDateKey } from "@/lib/mealDate";

interface CopyDayDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sourceDateKey: string;
  defaultTargetDateKey: string;
  loading?: boolean;
  onConfirm: (targetDateKey: string) => void | Promise<void>;
}

export function CopyDayDialog({
  open,
  onOpenChange,
  sourceDateKey,
  defaultTargetDateKey,
  loading = false,
  onConfirm,
}: CopyDayDialogProps) {
  const [targetDate, setTargetDate] = useState(defaultTargetDateKey);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (loading) return;
    if (!isDateKey(targetDate)) {
      setError("Choose a valid target date.");
      return;
    }
    if (targetDate === sourceDateKey) {
      setError("Pick a different date from the source day.");
      return;
    }
    setError(null);
    await onConfirm(targetDate);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold">
            Copy day as planned
          </DialogTitle>
          <DialogDescription>
            Copies every meal from {formatMediumDate(sourceDateKey)} to the
            target date as planned meals. Eaten totals are untouched and
            duplicates are skipped.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-1.5">
          <label
            htmlFor="copy-day-target"
            className="text-xs font-medium text-muted-foreground"
          >
            Target date
          </label>
          <Input
            id="copy-day-target"
            type="date"
            value={targetDate}
            onChange={(event) => {
              setTargetDate(event.target.value);
              setError(null);
            }}
            disabled={loading}
            className="h-11 rounded-xl sm:h-10"
          />
          {error && (
            <p role="alert" className="text-xs font-medium text-destructive">
              {error}
            </p>
          )}
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
            className="min-h-11 rounded-full sm:min-h-9"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={() => void submit()}
            disabled={loading}
            className="min-h-11 gap-2 rounded-full sm:min-h-9"
          >
            {loading && <Loader2 className="size-4 animate-spin" />}
            Copy as planned
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
