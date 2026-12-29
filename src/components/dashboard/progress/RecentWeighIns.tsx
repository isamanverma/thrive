"use client";

import { useRef, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { formatShortDate, formatWeightKg } from "@/lib/format";
import type { ProgressEntryView } from "@/lib/progress";
import { deleteWeightEntry } from "@/lib/progressClient";

interface RecentWeighInsProps {
  entries: ProgressEntryView[];
  onEdit: (entry: ProgressEntryView) => void;
  /** Silent refresh after a successful delete. */
  onChanged: () => void | Promise<void>;
  /** Optimistically remove the row before the request resolves. */
  onDeleteStart?: (entry: ProgressEntryView) => void;
  /** Restore the row if the delete request fails. */
  onDeleteError?: (entry: ProgressEntryView) => void;
}

function hasWeight(
  entry: ProgressEntryView,
): entry is ProgressEntryView & { weight: number } {
  return typeof entry.weight === "number" && Number.isFinite(entry.weight);
}

/**
 * Recent weigh-ins list shown under the weight trend chart. Each row can be
 * edited or deleted (only entries with a numeric weight). Delete asks for
 * confirmation and refreshes the overview silently afterwards.
 */
export function RecentWeighIns({
  entries,
  onEdit,
  onChanged,
  onDeleteStart,
  onDeleteError,
}: RecentWeighInsProps) {
  const [pendingDelete, setPendingDelete] = useState<ProgressEntryView | null>(
    null,
  );
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const deletingRef = useRef(false);

  if (entries.length === 0) return null;

  const sortedEntries = [...entries].sort(
    (a, b) =>
      b.date.localeCompare(a.date) ||
      (b.createdAt ?? "").localeCompare(a.createdAt ?? ""),
  );

  const handleConfirmDelete = async () => {
    const target = pendingDelete;
    if (!target || deletingRef.current) return;
    deletingRef.current = true;
    setPendingDelete(null);
    setDeleteError(null);
    onDeleteStart?.(target);
    try {
      await deleteWeightEntry(target.id);
      void onChanged();
      toast.success("Weigh-in deleted");
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : "Failed to delete weight entry";
      setDeleteError(message);
      onDeleteError?.(target);
      toast.error(message);
    } finally {
      deletingRef.current = false;
    }
  };

  return (
    <div className="mt-4 border-t border-border/60 pt-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          Recent weigh-ins
        </h3>
        <span className="text-[11px] text-muted-foreground">
          {sortedEntries.length}{" "}
          {sortedEntries.length === 1 ? "entry" : "entries"}
        </span>
      </div>

      {deleteError && (
        <p
          role="alert"
          className="mt-2 rounded-xl border border-destructive/30 bg-destructive/[0.07] px-3 py-2 text-[11px] font-medium text-destructive"
        >
          {deleteError}
        </p>
      )}

      <ul className="mt-2 max-h-56 space-y-1.5 overflow-y-auto pr-0.5">
        {sortedEntries.map((entry) => {
          const weighted = hasWeight(entry);
          const dateLabel = formatShortDate(entry.date);
          return (
            <li
              key={entry.id}
              className="flex items-start justify-between gap-2 rounded-xl border border-border/60 bg-muted/20 px-3 py-2"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span className="text-xs font-medium tabular-nums">
                    {dateLabel}
                  </span>
                  <span className="text-sm font-semibold tabular-nums">
                    {weighted ? formatWeightKg(entry.weight) : "—"}
                  </span>
                </div>
                {entry.notes && (
                  <p className="mt-0.5 line-clamp-2 break-words text-[11px] leading-snug text-muted-foreground">
                    {entry.notes}
                  </p>
                )}
              </div>

              {weighted && (
                <div className="flex shrink-0 items-center gap-0.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-10 sm:size-8"
                    aria-label={`Edit weigh-in from ${dateLabel}`}
                    onClick={() => onEdit(entry)}
                  >
                    <Pencil className="size-3.5" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-10 text-destructive hover:bg-destructive/10 hover:text-destructive sm:size-8"
                    aria-label={`Delete weigh-in from ${dateLabel}`}
                    onClick={() => {
                      setDeleteError(null);
                      setPendingDelete(entry);
                    }}
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  </Button>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setPendingDelete(null);
        }}
        title="Delete this weigh-in?"
        description={
          pendingDelete
            ? `${formatShortDate(pendingDelete.date)} · ${
                hasWeight(pendingDelete)
                  ? formatWeightKg(pendingDelete.weight)
                  : "No weight"
              }. This removes it from your weight trend and can't be undone.`
            : undefined
        }
        confirmLabel="Delete"
        destructive
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
