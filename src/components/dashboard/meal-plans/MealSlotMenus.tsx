"use client";

import { useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Copy,
  MoveRight,
  Pencil,
  Plus,
  Trash2,
  Undo2,
} from "lucide-react";

import {
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
} from "@/components/ui/context-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu";
import type { MealEntryView, MealType, MealTypeCapitalized } from "./types";

const SLOT_ORDER: MealType[] = ["breakfast", "lunch", "snack", "dinner"];
const SLOT_LABEL: Record<MealType, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  snack: "Snack",
  dinner: "Dinner",
};

export interface SlotMenuActions {
  entries: MealEntryView[];
  mealType: MealTypeCapitalized;
  mealKey: MealType;
  dayIndex: number;
  dayLabels: string[];
  hasPlanned: boolean;
  hasEaten: boolean;
  onAdd: () => void;
  onEditEntry: (entry: MealEntryView) => void;
  onMarkEaten: () => void;
  onMarkPlanned: () => void;
  onMoveTo: (targetDayIndex: number, targetSlot: MealType) => void;
  onDuplicateCard: () => void;
  onDuplicateAsPlanned: () => void;
  onDeleteEntries: (entries: MealEntryView[]) => void;
}

function moveTargets(actions: SlotMenuActions) {
  return actions.dayLabels
    .map((label, dayIndex) => ({
      dayIndex,
      label,
      slots: SLOT_ORDER.filter(
        (slot) =>
          !(dayIndex === actions.dayIndex && slot === actions.mealKey),
      ),
    }))
    .filter((day) => day.slots.length > 0);
}

function QuickStatusItems({
  actions,
  Item,
  Separator,
}: {
  actions: SlotMenuActions;
  Item: typeof DropdownMenuItem;
  Separator: typeof DropdownMenuSeparator;
}) {
  if (!actions.hasPlanned && !actions.hasEaten) return null;
  return (
    <>
      {actions.hasPlanned && (
        <Item onSelect={actions.onMarkEaten} className="text-xs">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          Ate it
        </Item>
      )}
      {actions.hasEaten && (
        <Item onSelect={actions.onMarkPlanned} className="text-xs">
          <Undo2 className="h-3.5 w-3.5" />
          Un-plan
        </Item>
      )}
      <Separator />
    </>
  );
}

export function SlotDropdownItems({ actions }: { actions: SlotMenuActions }) {
  const singleEntry = actions.entries.length === 1;
  const targets = moveTargets(actions);

  return (
    <>
      <QuickStatusItems
        actions={actions}
        Item={DropdownMenuItem}
        Separator={DropdownMenuSeparator}
      />
      <DropdownMenuSub>
        <DropdownMenuSubTrigger className="text-xs">
          <MoveRight className="h-3.5 w-3.5" />
          Move to…
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent className="max-h-72 min-w-44 overflow-y-auto">
          {targets.map((day) => (
            <DropdownMenuSub key={day.dayIndex}>
              <DropdownMenuSubTrigger className="text-xs">
                {day.label}
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="min-w-36">
                {day.slots.map((slot) => (
                  <DropdownMenuItem
                    key={slot}
                    className="text-xs"
                    onSelect={() => actions.onMoveTo(day.dayIndex, slot)}
                  >
                    {SLOT_LABEL[slot]}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          ))}
        </DropdownMenuSubContent>
      </DropdownMenuSub>
      <DropdownMenuItem onSelect={actions.onAdd} className="text-xs">
        <Plus className="h-3.5 w-3.5" />
        Add another meal
      </DropdownMenuItem>
      <DropdownMenuItem onSelect={actions.onDuplicateCard} className="text-xs">
        <Copy className="h-3.5 w-3.5" />
        Duplicate card
      </DropdownMenuItem>
      <DropdownMenuItem
        onSelect={actions.onDuplicateAsPlanned}
        className="text-xs"
      >
        <CalendarDays className="h-3.5 w-3.5" />
        Duplicate as planned
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      {singleEntry ? (
        <>
          <DropdownMenuItem
            onSelect={() => actions.onEditEntry(actions.entries[0])}
            className="text-xs"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onSelect={() => actions.onDeleteEntries(actions.entries)}
            className="text-xs"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </DropdownMenuItem>
        </>
      ) : (
        <>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger className="text-xs">
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="max-h-64 min-w-48 overflow-y-auto">
              {actions.entries.map((entry) => (
                <DropdownMenuItem
                  key={entry.id}
                  onSelect={() => actions.onEditEntry(entry)}
                  className="text-xs"
                >
                  <span className="truncate">{entry.title}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger className="text-xs text-destructive focus:text-destructive">
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="max-h-64 min-w-48 overflow-y-auto">
              <DropdownMenuItem
                variant="destructive"
                onSelect={() => actions.onDeleteEntries(actions.entries)}
                className="text-xs"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete whole card
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {actions.entries.map((entry) => (
                <DropdownMenuItem
                  key={entry.id}
                  variant="destructive"
                  onSelect={() => actions.onDeleteEntries([entry])}
                  className="text-xs"
                >
                  <span className="truncate">{entry.title}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </>
      )}
    </>
  );
}

export function SlotContextItems({ actions }: { actions: SlotMenuActions }) {
  const singleEntry = actions.entries.length === 1;
  const targets = moveTargets(actions);

  return (
    <>
      <QuickStatusItems
        actions={actions}
        Item={ContextMenuItem}
        Separator={ContextMenuSeparator}
      />
      <ContextMenuSub>
        <ContextMenuSubTrigger>
          <MoveRight className="h-3.5 w-3.5" />
          Move to…
        </ContextMenuSubTrigger>
        <ContextMenuSubContent className="max-h-72 min-w-44 overflow-y-auto">
          {targets.map((day) => (
            <ContextMenuSub key={day.dayIndex}>
              <ContextMenuSubTrigger>{day.label}</ContextMenuSubTrigger>
              <ContextMenuSubContent className="min-w-36">
                {day.slots.map((slot) => (
                  <ContextMenuItem
                    key={slot}
                    onSelect={() => actions.onMoveTo(day.dayIndex, slot)}
                  >
                    {SLOT_LABEL[slot]}
                  </ContextMenuItem>
                ))}
              </ContextMenuSubContent>
            </ContextMenuSub>
          ))}
        </ContextMenuSubContent>
      </ContextMenuSub>
      <ContextMenuItem onSelect={actions.onAdd}>
        <Plus className="h-3.5 w-3.5" />
        Add another meal
      </ContextMenuItem>
      <ContextMenuItem onSelect={actions.onDuplicateCard}>
        <Copy className="h-3.5 w-3.5" />
        Duplicate card
      </ContextMenuItem>
      <ContextMenuItem onSelect={actions.onDuplicateAsPlanned}>
        <CalendarDays className="h-3.5 w-3.5" />
        Duplicate as planned
      </ContextMenuItem>
      <ContextMenuSeparator />
      {singleEntry ? (
        <>
          <ContextMenuItem onSelect={() => actions.onEditEntry(actions.entries[0])}>
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem
            variant="destructive"
            onSelect={() => actions.onDeleteEntries(actions.entries)}
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </ContextMenuItem>
        </>
      ) : (
        <>
          <ContextMenuSub>
            <ContextMenuSubTrigger>
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </ContextMenuSubTrigger>
            <ContextMenuSubContent className="max-h-64 min-w-48 overflow-y-auto">
              {actions.entries.map((entry) => (
                <ContextMenuItem
                  key={entry.id}
                  onSelect={() => actions.onEditEntry(entry)}
                >
                  <span className="truncate">{entry.title}</span>
                </ContextMenuItem>
              ))}
            </ContextMenuSubContent>
          </ContextMenuSub>
          <ContextMenuSub>
            <ContextMenuSubTrigger className="text-destructive data-[state=open]:text-destructive">
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </ContextMenuSubTrigger>
            <ContextMenuSubContent className="max-h-64 min-w-48 overflow-y-auto">
              <ContextMenuItem
                variant="destructive"
                onSelect={() => actions.onDeleteEntries(actions.entries)}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete whole card
              </ContextMenuItem>
              <ContextMenuSeparator />
              {actions.entries.map((entry) => (
                <ContextMenuItem
                  key={entry.id}
                  variant="destructive"
                  onSelect={() => actions.onDeleteEntries([entry])}
                >
                  <span className="truncate">{entry.title}</span>
                </ContextMenuItem>
              ))}
            </ContextMenuSubContent>
          </ContextMenuSub>
        </>
      )}
    </>
  );
}

/** Picker shown when a multi-meal card is clicked, so users can choose which meal to view/edit. */
export function SlotEntriesDialog({
  open,
  onOpenChange,
  actions,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  actions: SlotMenuActions;
}) {
  const run = (callback: () => void) => {
    onOpenChange(false);
    callback();
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold">
            {actions.mealType} · {actions.dayLabels[actions.dayIndex]}
          </DialogTitle>
          <DialogDescription>
            Choose a meal to view and refine, or add another.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-1.5">
          {actions.entries.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => run(() => actions.onEditEntry(entry))}
              className="flex min-h-12 items-center justify-between gap-3 rounded-2xl border border-border/70 px-3 py-2.5 text-left transition-colors hover:border-primary/40 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-foreground">
                  {entry.title}
                </span>
                <span className="mt-0.5 block text-[11px] text-muted-foreground">
                  {entry.completed ? "Eaten" : "Planned"} ·{" "}
                  {entry.macros.calories} kcal
                </span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </button>
          ))}
          <button
            type="button"
            onClick={() => run(actions.onAdd)}
            className="flex min-h-11 items-center gap-2 rounded-2xl border border-dashed border-border/80 px-3 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
          >
            <Plus className="size-4" aria-hidden="true" />
            Add another meal
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Touch long-press action menu: offers Ate it / Un-plan / Move to… plus the
 * card actions so touch users have parity with the dropdown/keyboard menu.
 */
export function SlotTouchMenu({
  open,
  onOpenChange,
  actions,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  actions: SlotMenuActions;
}) {
  const [showMove, setShowMove] = useState(false);
  const targets = moveTargets(actions);

  const run = (callback: () => void) => {
    onOpenChange(false);
    setShowMove(false);
    callback();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) setShowMove(false);
      }}
    >
      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold">
            {actions.mealType} · {actions.dayLabels[actions.dayIndex]}
          </DialogTitle>
          <DialogDescription>
            {actions.entries.map((entry) => entry.title).join(" · ")}
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-1.5">
          {showMove ? (
            <>
              <p className="px-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Move to
              </p>
              {targets.map((day) => (
                <div key={day.dayIndex} className="space-y-1">
                  <p className="px-1 text-[11px] font-medium text-muted-foreground">
                    {day.label}
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {day.slots.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => run(() => actions.onMoveTo(day.dayIndex, slot))}
                        className="min-h-11 rounded-xl border border-border/70 px-3 text-left text-xs font-medium transition-colors hover:border-primary/40 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                      >
                        {SLOT_LABEL[slot]}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </>
          ) : (
            <>
              {actions.hasPlanned && (
                <button
                  type="button"
                  onClick={() => run(actions.onMarkEaten)}
                  className="flex min-h-11 items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-3 text-sm font-semibold text-emerald-700 dark:text-emerald-300"
                >
                  <CheckCircle2 className="size-4" aria-hidden="true" />
                  Ate it
                </button>
              )}
              {actions.hasEaten && (
                <button
                  type="button"
                  onClick={() => run(actions.onMarkPlanned)}
                  className="flex min-h-11 items-center gap-2 rounded-xl border border-border/70 px-3 text-sm font-medium"
                >
                  <Undo2 className="size-4" aria-hidden="true" />
                  Un-plan
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowMove(true)}
                className="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-border/70 px-3 text-sm font-medium"
              >
                <span className="flex items-center gap-2">
                  <MoveRight className="size-4" aria-hidden="true" />
                  Move to…
                </span>
                <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => run(actions.onAdd)}
                className="flex min-h-11 items-center gap-2 rounded-xl border border-border/70 px-3 text-sm font-medium"
              >
                <Plus className="size-4" aria-hidden="true" />
                Add another meal
              </button>
              <button
                type="button"
                onClick={() => run(actions.onDuplicateCard)}
                className="flex min-h-11 items-center gap-2 rounded-xl border border-border/70 px-3 text-sm font-medium"
              >
                <Copy className="size-4" aria-hidden="true" />
                Duplicate card
              </button>
              <button
                type="button"
                onClick={() => run(actions.onDuplicateAsPlanned)}
                className="flex min-h-11 items-center gap-2 rounded-xl border border-border/70 px-3 text-sm font-medium"
              >
                <CalendarDays className="size-4" aria-hidden="true" />
                Duplicate as planned
              </button>
              {actions.entries.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => run(() => actions.onEditEntry(entry))}
                  className="flex min-h-11 items-center gap-2 rounded-xl border border-border/70 px-3 text-left text-sm font-medium"
                >
                  <Pencil className="size-4 shrink-0" aria-hidden="true" />
                  <span className="min-w-0 truncate">
                    {actions.entries.length === 1
                      ? "Edit"
                      : `Edit: ${entry.title}`}
                  </span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => run(() => actions.onDeleteEntries(actions.entries))}
                className="flex min-h-11 items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-3 text-sm font-semibold text-destructive"
              >
                <Trash2 className="size-4" aria-hidden="true" />
                Delete
              </button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
