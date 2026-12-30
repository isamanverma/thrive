"use client";

import type {
  MealEntryView,
  MealType,
  MealTypeCapitalized,
} from "./types";

import {
  CalendarDays,
  Check,
  Cookie,
  Coffee,
  Flame,
  GripVertical,
  MoreVertical,
  RefreshCw,
  Utensils,
  UtensilsCrossed,
} from "lucide-react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useMealVisual } from "@/hooks/useMealVisual";
import { kcalConfidenceClass } from "@/components/meals/mealState";
import { cn } from "@/lib/utils";
import { MealCardArt } from "./MealCardArt";
import {
  SlotContextItems,
  SlotDropdownItems,
  SlotEntriesDialog,
  SlotTouchMenu,
  type SlotMenuActions,
} from "./MealSlotMenus";

const mealTypeIcons: Record<MealTypeCapitalized, React.ElementType> = {
  Breakfast: Coffee,
  Lunch: UtensilsCrossed,
  Snack: Cookie,
  Dinner: Utensils,
};

const LONG_PRESS_MS = 320;
const LONG_PRESS_MOVE_TOLERANCE_PX = 10;
const TOUCH_MENU_PRESS_MS = 450;

interface MealSlotCardProps {
  entries: MealEntryView[];
  mealType: MealTypeCapitalized;
  mealKey: MealType;
  dayIndex: number;
  dayLabels: string[];
  isToday?: boolean;
  isFuture?: boolean;
  isDropTarget?: boolean;
  isDragging?: boolean;
  disabled?: boolean;
  selected?: boolean;
  onSelect?: () => void;
  onAdd: () => void;
  onEditEntry: (entry: MealEntryView) => void;
  onOpenReceipt?: (entry: MealEntryView) => void;
  onMarkEaten?: () => void;
  onMarkPlanned?: () => void;
  onMoveTo?: (targetDayIndex: number, targetSlot: MealType) => void;
  onDuplicateCard: () => void;
  onDuplicateAsPlanned?: () => void;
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
  dayLabels,
  isToday = false,
  isFuture = false,
  isDropTarget = false,
  isDragging = false,
  disabled = false,
  selected = false,
  onSelect,
  onAdd,
  onEditEntry,
  onOpenReceipt,
  onMarkEaten,
  onMarkPlanned,
  onMoveTo,
  onDuplicateCard,
  onDuplicateAsPlanned,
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
  const eatenCalories = entries
    .filter((entry) => entry.completed)
    .reduce((sum, entry) => sum + entry.macros.calories, 0);
  const plannedCalories = entries
    .filter((entry) => !entry.completed)
    .reduce((sum, entry) => sum + entry.macros.calories, 0);
  const hasEntries = entries.length > 0;
  const singleEntry = entries.length === 1;
  const primaryEntry = entries[0];
  const groupedEntries: Array<{ entry: MealEntryView; count: number }> = [];
  const groupedByTitle = new Map<
    string,
    { entry: MealEntryView; count: number }
  >();
  for (const entry of entries) {
    const key = entry.title.trim().toLowerCase();
    const existing = groupedByTitle.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      const group = { entry, count: 1 };
      groupedByTitle.set(key, group);
      groupedEntries.push(group);
    }
  }
  const hasPlanned = entries.some((entry) => !entry.completed);
  const hasEaten = entries.some((entry) => entry.completed);
  const allPlanned = hasEntries && !hasEaten;
  const plannedCount = entries.filter((entry) => !entry.completed).length;
  const MealIcon = mealTypeIcons[mealType];
  const {
    visualUrl: primaryVisualUrl,
    isRefreshing: isRefreshingImage,
    refresh: refreshImage,
  } = useMealVisual({
    entryId: hasEntries ? primaryEntry.id : null,
    visualUrl: hasEntries ? (primaryEntry.visualUrl ?? null) : null,
  });

  const handleRefreshImage = async (
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    event.stopPropagation();
    if (disabled || isRefreshingImage || !hasEntries) return;
    const nextUrl = await refreshImage({ persist: true });
    if (!nextUrl) {
      toast.error("Couldn't find a different image. Try again.");
    }
  };

  const [isPressing, setIsPressing] = useState(false);
  const [touchMenuOpen, setTouchMenuOpen] = useState(false);
  const [entriesDialogOpen, setEntriesDialogOpen] = useState(false);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressStartRef = useRef<{ x: number; y: number } | null>(null);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const touchDraggingRef = useRef(false);
  const menuTimerRef = useRef<number | null>(null);
  const menuStartRef = useRef<{ x: number; y: number } | null>(null);
  const suppressClickRef = useRef(false);

  const clearLongPressTimer = useCallback(() => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  }, []);

  const clearMenuTimer = useCallback(() => {
    if (menuTimerRef.current !== null) {
      window.clearTimeout(menuTimerRef.current);
      menuTimerRef.current = null;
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
      clearMenuTimer();
      longPressStartRef.current = null;
      lastPointRef.current = null;
      touchDraggingRef.current = false;
      menuStartRef.current = null;
    },
    [clearLongPressTimer, clearMenuTimer],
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

  const handleCardPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || !hasEntries || event.pointerType !== "touch") return;
    const target = event.target as HTMLElement;
    if (target.closest("button, [data-drag-handle]")) return;
    const start = { x: event.clientX, y: event.clientY };
    menuStartRef.current = start;
    clearMenuTimer();
    menuTimerRef.current = window.setTimeout(() => {
      menuTimerRef.current = null;
      suppressClickRef.current = true;
      setTouchMenuOpen(true);
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate(10);
      }
    }, TOUCH_MENU_PRESS_MS);
  };

  const handleCardPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "touch" || !menuStartRef.current) return;
    const start = menuStartRef.current;
    if (
      Math.hypot(event.clientX - start.x, event.clientY - start.y) >
      LONG_PRESS_MOVE_TOLERANCE_PX
    ) {
      clearMenuTimer();
      menuStartRef.current = null;
    }
  };

  const clearCardMenuPress = () => {
    clearMenuTimer();
    menuStartRef.current = null;
  };

  const menuActions: SlotMenuActions = {
    entries,
    mealType,
    mealKey,
    dayIndex,
    dayLabels,
    hasPlanned,
    hasEaten,
    onAdd,
    onEditEntry,
    onMarkEaten: onMarkEaten ?? (() => {}),
    onMarkPlanned: onMarkPlanned ?? (() => {}),
    onMoveTo: onMoveTo ?? (() => {}),
    onDuplicateCard,
    onDuplicateAsPlanned: onDuplicateAsPlanned ?? onDuplicateCard,
    onDeleteEntries,
  };

  const kcalPillContent = (
    <span className="inline-flex items-center gap-1 whitespace-nowrap">
      <Flame
        className="h-3 w-3 shrink-0 text-orange-300"
        aria-hidden="true"
      />
      {hasPlanned && hasEaten ? (
        <span className="tabular-nums">
          {eatenCalories}
          <span className="ml-1 text-[10px] font-medium text-emerald-200">
            +{plannedCalories} planned
          </span>
        </span>
      ) : (
        <span className="tabular-nums">{eatenCalories || plannedCalories}</span>
      )}
      <span className="text-[10px] font-medium text-white">kcal</span>
    </span>
  );

  const stackLayerCount = hasEntries
    ? Math.min(entries.length - 1, 4)
    : 0;

  return (
    <div className="relative h-full w-full">
      {Array.from({ length: stackLayerCount }, (_, layerIndex) => {
        const depth = layerIndex + 1;
        const direction = depth % 2 === 1 ? 1 : -1;
        const angle = direction * (4.2 + (depth - 1) * 1.4);
        const offsetX = direction * (9 + (depth - 1) * 2);
        const offsetY = 5 + (depth - 1) * 1.5;
        const scale = 1 - depth * 0.015;
        return (
          <div
            key={depth}
            data-stack-layer={depth}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl border border-foreground/20 bg-foreground/20 shadow-[0_12px_28px_-12px_rgba(15,23,42,0.45)]"
            style={{
              zIndex: 10 - depth,
              transform: `translate(${offsetX}px, ${offsetY}px) rotate(${angle}deg) scale(${scale})`,
            }}
          />
        );
      })}
      <ContextMenu>
        <ContextMenuTrigger asChild disabled={disabled || !hasEntries}>
          <div
            role="group"
            tabIndex={hasEntries && !disabled ? 0 : -1}
            data-meal-state={allPlanned ? "planned" : "eaten"}
            data-selected={selected || undefined}
            aria-label={
              hasEntries
                ? `${mealType} for day ${dayIndex + 1}: ${entries.length} ${
                    entries.length === 1 ? "entry" : "entries"
                  }, ${allPlanned ? "planned" : "eaten"}, ${
                    allPlanned ? plannedCalories : eatenCalories
                  } kcal.${selected ? " Selected." : ""} Press Enter to view this meal; use the actions menu to add, eat, move, edit or delete.`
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
            onPointerDown={handleCardPointerDown}
            onPointerMove={handleCardPointerMove}
            onPointerUp={clearCardMenuPress}
            onPointerCancel={clearCardMenuPress}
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
                if (singleEntry) onEditEntry(primaryEntry);
                else setEntriesDialogOpen(true);
              }
            }}
            onClick={(event) => {
              if (suppressClickRef.current) {
                suppressClickRef.current = false;
                return;
              }
              if (disabled || !hasEntries) return;
              const target = event.target as Node;
              if (!event.currentTarget.contains(target)) return;
              if (
                (target as HTMLElement).closest(
                  "button, [data-drag-handle], [data-eat-strip]",
                )
              ) {
                return;
              }
              if (!selected && onSelect) {
                onSelect();
                return;
              }
              // A selected card opens on the next click (or Enter); adding
              // another meal lives in the actions menu.
              if (singleEntry) onEditEntry(primaryEntry);
              else setEntriesDialogOpen(true);
            }}
            className={cn(
              "group/slot relative z-10 flex h-full min-h-0 w-full flex-col overflow-hidden rounded-2xl border text-left transition-[border-color,background-color,box-shadow,opacity,transform] duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-1 focus-visible:ring-offset-background motion-reduce:transition-none",
              hasEntries
                ? allPlanned
                  ? "border-dashed border-border/80 bg-muted/20 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
                  : "border-solid border-border/70 bg-card shadow-[0_1px_2px_rgba(15,23,42,0.06),0_12px_28px_-18px_rgba(15,23,42,0.35)] hover:shadow-[0_4px_10px_rgba(15,23,42,0.08),0_18px_34px_-18px_rgba(15,23,42,0.45)]"
                : "border-dashed border-border/70 bg-muted/15 hover:border-primary/40 hover:bg-muted/30",
              isDropTarget &&
                "border-solid border-primary bg-primary/10 ring-2 ring-inset ring-primary/35",
              isToday && !isDropTarget && "border-primary/60 ring-1 ring-primary/15",
              hasEntries && !disabled && "cursor-grab active:cursor-grabbing",
              isDragging && "opacity-45 ring-2 ring-primary/35",
              selected &&
                "ring-2 ring-primary ring-offset-2 ring-offset-background",
              isPressing && !isDragging && "border-primary/50",
              disabled && "opacity-60",
            )}
          >
            {hasEntries ? (
              <>
                <div className="absolute inset-0 overflow-hidden">
                  <MealCardArt
                    title={primaryEntry.title}
                    mealType={mealType}
                    visualUrl={primaryVisualUrl}
                    className={cn(
                      "brightness-[.86] transition-transform duration-500 ease-out motion-reduce:transition-none motion-reduce:group-hover/slot:scale-100 group-hover/slot:scale-[1.04]",
                      allPlanned && "opacity-75 saturate-50",
                    )}
                  />
                </div>
                <div
                  className="absolute inset-0"
                  style={{
                    background: allPlanned
                      ? "linear-gradient(to top, rgba(0,0,0,0.94) 0%, rgba(0,0,0,0.62) 45%, rgba(0,0,0,0.22) 78%, rgba(0,0,0,0.08) 100%)"
                      : "linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.62) 45%, rgba(0,0,0,0.16) 78%, rgba(0,0,0,0.04) 100%)",
                  }}
                />

                <span className="absolute left-1.5 top-1.5 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-black/45 text-white ring-1 ring-[rgba(255,255,255,0.25)] shadow-sm backdrop-blur-md sm:left-2 sm:top-2">
                  {allPlanned ? (
                    <CalendarDays className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <MealIcon className="h-3 w-3" aria-hidden="true" />
                  )}
                </span>
                {entries.length > 1 && (
                  <span
                    title={`${entries.length} cards stacked`}
                    className="absolute left-8 top-1.5 z-10 inline-flex h-6 items-center rounded-full bg-black/50 px-1.5 text-[10px] font-semibold leading-none text-white ring-1 ring-[rgba(255,255,255,0.25)] shadow-sm backdrop-blur-md sm:left-10 sm:top-2"
                  >
                    ×{entries.length}
                  </span>
                )}

                <div
                  className="relative z-10 flex min-h-0 flex-1 flex-col justify-end p-2 pt-8 sm:p-2.5 sm:pt-9"
                >
                  <div className="mb-1 space-y-0.5 sm:mb-1.5">
                    {singleEntry ? (
                      <div className="flex items-start gap-1.5">
                        {primaryEntry.completed ? (
                          <Check className="mt-[1px] h-3 w-3 shrink-0 text-white" aria-hidden="true" />
                        ) : (
                          <CalendarDays className="mt-[1px] h-3 w-3 shrink-0 text-white" aria-hidden="true" />
                        )}
                        <p className="line-clamp-2 text-[12px] font-semibold leading-[1.2] text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.65)] sm:text-[13px]">
                          {primaryEntry.title}
                        </p>
                      </div>
                    ) : (
                      <>
                        {groupedEntries.slice(0, 2).map((group) => (
                          <div
                            key={group.entry.id}
                            className="flex items-center gap-1.5"
                          >
                            {group.entry.completed ? (
                              <Check className="h-2.5 w-2.5 shrink-0 text-white" aria-hidden="true" />
                            ) : (
                              <CalendarDays className="h-2.5 w-2.5 shrink-0 text-white" aria-hidden="true" />
                            )}
                            <p className="min-w-0 truncate text-[11px] font-semibold leading-[1.2] text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.65)]">
                              {group.entry.title}
                              {groupedEntries.length > 1 && group.count > 1 && (
                                <span className="ml-1 text-[9px] font-semibold text-white/80">
                                  ×{group.count}
                                </span>
                              )}
                            </p>
                          </div>
                        ))}
                        {groupedEntries.length > 2 && (
                          <p className="pl-4 text-[9px] font-medium text-white">
                            +{groupedEntries.length - 2} more
                          </p>
                        )}
                      </>
                    )}
                    {hasPlanned && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-black/50 px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-wide text-white ring-1 ring-white/20 backdrop-blur-md">
                        <CalendarDays className="h-2 w-2" aria-hidden="true" />
                        {allPlanned
                          ? "Planned"
                          : `${plannedCount} planned`}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-1">
                    {onOpenReceipt ? (
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          onOpenReceipt(primaryEntry);
                        }}
                        aria-label={`Open calorie receipt for ${primaryEntry.title}`}
                        className="inline-flex min-h-6 items-center gap-1 whitespace-nowrap rounded-full bg-black/45 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white ring-1 ring-[rgba(255,255,255,0.22)] backdrop-blur-md transition-colors hover:bg-black/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 sm:min-h-7 sm:px-2 sm:py-1 sm:text-[11px]"
                      >
                        <span
                          className={kcalConfidenceClass(
                            primaryEntry.reviewedAt,
                          )}
                        >
                          {kcalPillContent}
                        </span>
                      </button>
                    ) : (
                      <span className="inline-flex min-h-6 items-center gap-1 whitespace-nowrap rounded-full bg-black/45 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white ring-1 ring-[rgba(255,255,255,0.22)] backdrop-blur-md sm:min-h-7 sm:px-2 sm:py-1 sm:text-[11px]">
                        <span
                          className={kcalConfidenceClass(
                            primaryEntry.reviewedAt,
                          )}
                        >
                          {kcalPillContent}
                        </span>
                      </span>
                    )}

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
                      className="-mb-1 -mr-1 flex h-7 w-7 touch-none select-none items-center justify-center rounded-full text-white transition-colors hover:bg-[rgba(255,255,255,0.14)] hover:text-white sm:h-8 sm:w-8"
                    >
                      <GripVertical className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </div>

                <div className="absolute right-1.5 top-1.5 z-20 flex items-center gap-0.5 sm:right-2 sm:top-2 sm:gap-1">
                  <button
                    type="button"
                    disabled={disabled || isRefreshingImage}
                    onClick={(event) => void handleRefreshImage(event)}
                    aria-label={`Try another image for ${primaryEntry.title}`}
                    title="Try another image"
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-black/45 text-white ring-1 ring-[rgba(255,255,255,0.25)] shadow-sm backdrop-blur-md transition-colors hover:bg-black/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgba(255,255,255,0.6)] disabled:pointer-events-none disabled:opacity-50 sm:h-6 sm:w-6"
                  >
                    <RefreshCw
                      className={cn(
                        "h-3 w-3",
                        isRefreshingImage && "animate-spin",
                      )}
                      aria-hidden="true"
                    />
                  </button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={(event) => event.stopPropagation()}
                        aria-label={`Actions for ${mealType} on ${dayLabels[dayIndex] ?? `day ${dayIndex + 1}`}`}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-black/45 text-white ring-1 ring-[rgba(255,255,255,0.25)] shadow-sm backdrop-blur-md transition-colors hover:bg-black/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgba(255,255,255,0.6)] disabled:pointer-events-none disabled:opacity-50 sm:h-6 sm:w-6"
                      >
                        <MoreVertical className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="min-w-44">
                      <SlotDropdownItems actions={menuActions} />
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </>
            ) : (
              <div
                role="group"
                aria-label={`${isFuture ? "Plan" : "Add"} ${mealType.toLowerCase()} for ${dayLabels[dayIndex] ?? `day ${dayIndex + 1}`}`}
                onClick={() => {
                  if (!disabled) onSelect?.();
                }}
                className={cn(
                  "group relative z-10 flex h-full min-h-0 w-full flex-col items-center justify-center rounded-2xl p-2 text-muted-foreground transition-colors duration-150 motion-reduce:transition-none",
                  isToday &&
                    !isDropTarget &&
                    "bg-primary/5 ring-1 ring-inset ring-primary/25",
                  isDropTarget && "bg-primary/5",
                  selected &&
                    "bg-primary/5 ring-2 ring-inset ring-primary/45",
                  disabled && "opacity-50",
                )}
              >
                {isDropTarget ? (
                  <span className="text-[10px] font-semibold text-primary">
                    Drop here
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={(event) => {
                      event.stopPropagation();
                      onAdd();
                    }}
                    aria-label={`${isFuture ? "Plan" : "Add"} ${mealType.toLowerCase()} for ${dayLabels[dayIndex] ?? `day ${dayIndex + 1}`}`}
                    className="flex size-9 items-center justify-center rounded-full bg-background/60 text-muted-foreground shadow-sm ring-1 ring-border/60 transition-transform hover:scale-105 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:pointer-events-none disabled:opacity-50"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="size-4"
                      aria-hidden="true"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    >
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </button>
                )}
              </div>
            )}

          </div>
        </ContextMenuTrigger>

        <ContextMenuContent className="min-w-44">
          <SlotContextItems actions={menuActions} />
        </ContextMenuContent>
      </ContextMenu>

      <SlotTouchMenu
        open={touchMenuOpen}
        onOpenChange={(open) => {
          setTouchMenuOpen(open);
          if (!open) suppressClickRef.current = false;
        }}
        actions={menuActions}
      />

      <SlotEntriesDialog
        open={entriesDialogOpen}
        onOpenChange={setEntriesDialogOpen}
        actions={menuActions}
      />
    </div>
  );
}

export const MealSlotCard = React.memo(MealSlotCardInner);
