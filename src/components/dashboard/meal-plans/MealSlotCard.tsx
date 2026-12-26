"use client";

import type {
  MealEntryView,
  MealType,
  MealTypeCapitalized,
} from "./types";

import {
  Check,
  Cookie,
  Copy,
  Coffee,
  Flame,
  GripVertical,
  MoreVertical,
  Pencil,
  Plus,
  Trash2,
  Utensils,
  UtensilsCrossed,
} from "lucide-react";
import React, { useCallback, useEffect, useRef, useState } from "react";

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { MealCardArt } from "./MealCardArt";

const mealTypeIcons: Record<MealTypeCapitalized, React.ElementType> = {
  Breakfast: Coffee,
  Lunch: UtensilsCrossed,
  Snack: Cookie,
  Dinner: Utensils,
};

const statusDotOnArt: Record<MealTypeCapitalized, string> = {
  Breakfast: "bg-orange-300",
  Lunch: "bg-sky-300",
  Snack: "bg-amber-300",
  Dinner: "bg-rose-300",
};

const LONG_PRESS_MS = 320;
const LONG_PRESS_MOVE_TOLERANCE_PX = 10;

interface MealSlotCardProps {
  entries: MealEntryView[];
  mealType: MealTypeCapitalized;
  mealKey: MealType;
  dayIndex: number;
  isToday?: boolean;
  isDropTarget?: boolean;
  isDragging?: boolean;
  disabled?: boolean;
  onAdd: () => void;
  onEditEntry: (entry: MealEntryView) => void;
  onDuplicateCard: () => void;
  onDeleteEntries: (entries: MealEntryView[]) => void;
  onDragStart: (event: React.DragEvent) => void;
  onDragEnd: () => void;
  onTouchDragStart: (clientX: number, clientY: number) => void;
  onTouchDragMove: (clientX: number, clientY: number) => void;
  onTouchDragEnd: (clientX: number, clientY: number) => void;
  onTouchDragCancel: () => void;
  onDragOver: (event: React.DragEvent<HTMLDivElement>) => void;
  onDrop: (event: React.DragEvent<HTMLDivElement>) => void;
}

function MealSlotCardInner({
  entries,
  mealType,
  mealKey,
  dayIndex,
  isToday = false,
  isDropTarget = false,
  isDragging = false,
  disabled = false,
  onAdd,
  onEditEntry,
  onDuplicateCard,
  onDeleteEntries,
  onDragStart,
  onDragEnd,
  onTouchDragStart,
  onTouchDragMove,
  onTouchDragEnd,
  onTouchDragCancel,
  onDragOver,
  onDrop,
}: MealSlotCardProps) {
  const totalCalories = entries.reduce(
    (sum, entry) => sum + entry.macros.calories,
    0,
  );
  const hasEntries = entries.length > 0;
  const singleEntry = entries.length === 1;
  const primaryEntry = entries[0];
  const MealIcon = mealTypeIcons[mealType];

  const [isPressing, setIsPressing] = useState(false);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressStartRef = useRef<{ x: number; y: number } | null>(null);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const touchDraggingRef = useRef(false);

  const clearLongPressTimer = useCallback(() => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  }, []);

  const resetTouchState = useCallback(() => {
    clearLongPressTimer();
    longPressStartRef.current = null;
    lastPointRef.current = null;
    touchDraggingRef.current = false;
    setIsPressing(false);
  }, [clearLongPressTimer]);

  useEffect(
    () => () => {
      clearLongPressTimer();
      longPressStartRef.current = null;
      lastPointRef.current = null;
      touchDraggingRef.current = false;
    },
    [clearLongPressTimer],
  );

  const handleTouchPointerDown = (event: React.PointerEvent<HTMLSpanElement>) => {
    if (disabled || event.pointerType !== "touch") return;
    event.preventDefault();
    event.stopPropagation();

    const start = { x: event.clientX, y: event.clientY };
    longPressStartRef.current = start;
    lastPointRef.current = start;
    touchDraggingRef.current = false;
    setIsPressing(true);

    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture can fail if the pointer is already gone.
    }

    clearLongPressTimer();
    longPressTimerRef.current = window.setTimeout(() => {
      longPressTimerRef.current = null;
      const point = lastPointRef.current ?? start;
      touchDraggingRef.current = true;
      onTouchDragStart(point.x, point.y);
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate(10);
      }
    }, LONG_PRESS_MS);
  };

  const handleTouchPointerMove = (event: React.PointerEvent<HTMLSpanElement>) => {
    if (event.pointerType !== "touch") return;

    if (touchDraggingRef.current) {
      event.preventDefault();
      event.stopPropagation();
      onTouchDragMove(event.clientX, event.clientY);
      return;
    }

    const start = longPressStartRef.current;
    if (!start) return;
    lastPointRef.current = { x: event.clientX, y: event.clientY };
    if (
      Math.hypot(event.clientX - start.x, event.clientY - start.y) >
      LONG_PRESS_MOVE_TOLERANCE_PX
    ) {
      clearLongPressTimer();
      longPressStartRef.current = null;
      setIsPressing(false);
    }
  };

  const handleTouchPointerUp = (event: React.PointerEvent<HTMLSpanElement>) => {
    if (event.pointerType !== "touch") return;

    const wasDragging = touchDraggingRef.current;
    const endPoint = { x: event.clientX, y: event.clientY };
    resetTouchState();

    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // ignore
    }

    if (wasDragging) {
      event.preventDefault();
      event.stopPropagation();
      onTouchDragEnd(endPoint.x, endPoint.y);
    }
  };

  const handleTouchPointerCancel = (
    event: React.PointerEvent<HTMLSpanElement>,
  ) => {
    if (event.pointerType !== "touch") return;
    const wasDragging = touchDraggingRef.current;
    resetTouchState();
    if (wasDragging) onTouchDragCancel();
  };

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild disabled={disabled || !hasEntries}>
        <div
          role="group"
          tabIndex={hasEntries && !disabled ? 0 : -1}
          aria-label={
            hasEntries
              ? `${mealType} for day ${dayIndex + 1}: ${entries.length} ${
                  entries.length === 1 ? "entry" : "entries"
                }, ${totalCalories} kcal. Press Enter to add another meal.`
              : undefined
          }
          data-drop-day-index={dayIndex}
          data-drop-slot={mealKey}
          draggable={hasEntries && !disabled}
          title={
            hasEntries
              ? entries.map((entry) => entry.title).join(" · ")
              : undefined
          }
          onDragStart={(event) => {
            if (disabled || !hasEntries) {
              event.preventDefault();
              return;
            }
            onDragStart(event);
          }}
          onDragEnd={onDragEnd}
          onDragOver={onDragOver}
          onDrop={onDrop}
          onKeyDown={(event) => {
            if (event.target !== event.currentTarget || disabled) return;
            if (!hasEntries) return;
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              onAdd();
            }
          }}
          onClick={(event) => {
            if (disabled || !hasEntries) return;
            const target = event.target as Node;
            if (!event.currentTarget.contains(target)) return;
            if ((target as HTMLElement).closest("button, [data-drag-handle]")) {
              return;
            }
            onAdd();
          }}
          className={cn(
            "group/slot relative flex h-full min-h-0 w-full flex-col overflow-hidden rounded-2xl border bg-card text-left transition-[border-color,background-color,box-shadow,opacity] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-1 focus-visible:ring-offset-background motion-reduce:transition-none",
            hasEntries
              ? "border-border/70 shadow-[0_1px_2px_rgba(15,23,42,0.06),0_12px_28px_-18px_rgba(15,23,42,0.35)] hover:shadow-[0_4px_10px_rgba(15,23,42,0.08),0_18px_34px_-18px_rgba(15,23,42,0.45)]"
              : "border-dashed border-border/70 bg-muted/15 hover:border-primary/40 hover:bg-muted/30",
            isDropTarget &&
              "border-solid border-primary bg-primary/10 ring-2 ring-inset ring-primary/35",
            isToday && !isDropTarget && "border-primary/60 ring-1 ring-primary/15",
            hasEntries && !disabled && "cursor-grab active:cursor-grabbing",
            isDragging && "opacity-45 ring-2 ring-primary/35",
            isPressing && !isDragging && "border-primary/50",
            disabled && "opacity-60",
          )}
        >
          {hasEntries ? (
            <>
              <div className="absolute inset-0 overflow-hidden">
                <MealCardArt
                  entryId={primaryEntry.id}
                  title={primaryEntry.title}
                  mealType={mealType}
                  visualUrl={primaryEntry.visualUrl}
                  className="transition-transform duration-500 ease-out group-hover/slot:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover/slot:scale-100"
                />
              </div>
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.48) 45%, rgba(0,0,0,0.04) 78%, rgba(0,0,0,0) 100%)",
                }}
              />

              <span className="absolute left-2 top-2 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-black/45 text-white ring-1 ring-[rgba(255,255,255,0.25)] backdrop-blur-md shadow-sm">
                <MealIcon className="h-3 w-3" />
              </span>

              <div className="relative z-10 flex min-h-0 flex-1 flex-col justify-end p-2.5 pt-9">
                <div className="mb-1.5 space-y-0.5">
                  {singleEntry ? (
                    <div className="flex items-start gap-1.5">
                      {primaryEntry.completed ? (
                        <Check className="mt-[1px] h-3 w-3 shrink-0 text-white" />
                      ) : (
                        <span
                          className={cn(
                            "mt-[3px] h-1.5 w-1.5 shrink-0 rounded-full",
                            statusDotOnArt[mealType],
                          )}
                        />
                      )}
                      <p
                        className={cn(
                          "line-clamp-3 text-[11px] font-semibold leading-[1.25] text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.55)]",
                          primaryEntry.completed && "text-white",
                        )}
                      >
                        {primaryEntry.title}
                      </p>
                    </div>
                  ) : (
                    <>
                      {entries.slice(0, 2).map((entry) => (
                        <div
                          key={entry.id}
                          className="flex items-center gap-1.5"
                        >
                          {entry.completed ? (
                            <Check className="h-2.5 w-2.5 shrink-0 text-white" />
                          ) : (
                            <span
                              className={cn(
                                "h-1.5 w-1.5 shrink-0 rounded-full",
                                statusDotOnArt[mealType],
                              )}
                            />
                          )}
                          <p
                            className={cn(
                              "truncate text-[10px] font-semibold leading-[1.25] text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.55)]",
                              entry.completed && "text-white",
                            )}
                          >
                            {entry.title}
                          </p>
                        </div>
                      ))}
                      {entries.length > 2 && (
                        <p className="pl-4 text-[9px] font-medium text-white">
                          +{entries.length - 2} more
                        </p>
                      )}
                    </>
                  )}
                </div>

                <div className="flex items-center justify-between gap-1">
                  <span className="inline-flex items-center gap-1 rounded-full bg-black/45 px-2 py-1 text-[10px] font-semibold leading-none text-white ring-1 ring-[rgba(255,255,255,0.22)] backdrop-blur-md">
                    <Flame className="h-2.5 w-2.5 shrink-0 text-orange-300" />
                    <span className="tabular-nums">{totalCalories}</span>
                    <span className="text-[9px] font-medium text-white">
                      kcal
                    </span>
                  </span>

                  <span
                    role="presentation"
                    data-drag-handle
                    title="Drag to move this card"
                    onPointerDown={handleTouchPointerDown}
                    onPointerMove={handleTouchPointerMove}
                    onPointerUp={handleTouchPointerUp}
                    onPointerCancel={handleTouchPointerCancel}
                    onContextMenu={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                    }}
                    className="-mb-1 -mr-1 flex h-6 w-6 touch-none select-none items-center justify-center rounded-full text-white transition-colors hover:bg-[rgba(255,255,255,0.14)] hover:text-white"
                  >
                    <GripVertical className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={(event) => event.stopPropagation()}
                    aria-label={`Actions for ${mealType} on day ${dayIndex + 1}`}
                    className="absolute right-2 top-2 z-20 flex h-6 w-6 items-center justify-center rounded-full bg-black/45 text-white ring-1 ring-[rgba(255,255,255,0.25)] backdrop-blur-md shadow-sm transition-colors hover:bg-black/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgba(255,255,255,0.6)] disabled:pointer-events-none disabled:opacity-50"
                  >
                    <MoreVertical className="h-3 w-3" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-40">
                  <DropdownMenuItem
                    onSelect={onDuplicateCard}
                    className="text-xs"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Duplicate
                  </DropdownMenuItem>

                  {singleEntry ? (
                    <>
                      <DropdownMenuItem
                        onSelect={() => onEditEntry(entries[0])}
                        className="text-xs"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        variant="destructive"
                        onSelect={() => onDeleteEntries(entries)}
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
                          {entries.map((entry) => (
                            <DropdownMenuItem
                              key={entry.id}
                              onSelect={() => onEditEntry(entry)}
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
                            onSelect={() => onDeleteEntries(entries)}
                            className="text-xs"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete whole card
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          {entries.map((entry) => (
                            <DropdownMenuItem
                              key={entry.id}
                              variant="destructive"
                              onSelect={() => onDeleteEntries([entry])}
                              className="text-xs"
                            >
                              <span className="truncate">{entry.title}</span>
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuSubContent>
                      </DropdownMenuSub>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <button
              type="button"
              disabled={disabled}
              onClick={onAdd}
              aria-label={`Add ${mealType.toLowerCase()} for day ${dayIndex + 1}`}
              className={cn(
                "group flex h-full min-h-0 w-full flex-col items-center justify-center rounded-2xl p-2 text-muted-foreground transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/50 disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none",
                isToday &&
                  !isDropTarget &&
                  "bg-primary/5 ring-1 ring-inset ring-primary/25",
                isDropTarget && "bg-primary/5",
              )}
            >
              {isDropTarget ? (
                <span className="text-[10px] font-semibold text-primary">
                  Drop here
                </span>
              ) : (
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-background/60 text-muted-foreground shadow-sm ring-1 ring-border/60 transition-transform group-hover:scale-105 group-hover:text-primary">
                  <Plus className="h-3.5 w-3.5" />
                </span>
              )}
            </button>
          )}
        </div>
      </ContextMenuTrigger>

      <ContextMenuContent className="min-w-40">
        <ContextMenuItem onSelect={onDuplicateCard}>
          <Copy className="h-3.5 w-3.5" />
          Duplicate
        </ContextMenuItem>

        {singleEntry ? (
          <>
            <ContextMenuItem onSelect={() => onEditEntry(entries[0])}>
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem
              variant="destructive"
              onSelect={() => onDeleteEntries(entries)}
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
                {entries.map((entry) => (
                  <ContextMenuItem
                    key={entry.id}
                    onSelect={() => onEditEntry(entry)}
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
                  onSelect={() => onDeleteEntries(entries)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete whole card
                </ContextMenuItem>
                <ContextMenuSeparator />
                {entries.map((entry) => (
                  <ContextMenuItem
                    key={entry.id}
                    variant="destructive"
                    onSelect={() => onDeleteEntries([entry])}
                  >
                    <span className="truncate">{entry.title}</span>
                  </ContextMenuItem>
                ))}
              </ContextMenuSubContent>
            </ContextMenuSub>
          </>
        )}
      </ContextMenuContent>
    </ContextMenu>
  );
}

export const MealSlotCard = React.memo(MealSlotCardInner);
