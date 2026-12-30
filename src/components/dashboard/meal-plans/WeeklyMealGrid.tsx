"use client";

import type {
  MealDropTarget,
  MealEntryView,
  MealType,
  MealTypeCapitalized,
  WeeklyMeals,
} from "./types";

import { ClipboardPaste, Copy, Flame, MoreHorizontal } from "lucide-react";
import React, { useCallback, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toLocalDateKey } from "@/lib/mealDate";
import { cn } from "@/lib/utils";
import { resolveDropTargetFromPoint } from "./dropTarget";
import {
  MealDayMacrosTooltip,
  summarizeDayMacros,
} from "./MealDayMacrosTooltip";
import { MealTypeRow } from "./MealTypeRow";

interface WeeklyMealGridProps {
  weeklyMeals: WeeklyMeals;
  currentDayIndex: number;
  todayInCurrentWeek: number | null;
  dayCount: number;
  dayDates: Date[];
  onAddEntry: (mealType: string, dayIndex: number) => void;
  onEditEntry: (entry: MealEntryView) => void;
  onOpenReceipt: (entry: MealEntryView) => void;
  onMarkEaten: (dayIndex: number, slot: MealType) => void;
  onMarkPlanned: (dayIndex: number, slot: MealType) => void;
  onMoveCard: (
    sourceDayIndex: number,
    sourceSlot: MealType,
    entries: MealEntryView[],
    targetDayIndex: number,
    targetSlot: MealType,
  ) => void;
  onAltDropCopy?: (
    sourceDayIndex: number,
    sourceSlot: MealType,
    entries: MealEntryView[],
    targetDayIndex: number,
    targetSlot: MealType,
  ) => void;
  onDuplicateCard: (dayIndex: number, slot: MealType) => void;
  onDuplicateAsPlanned: (dayIndex: number, slot: MealType) => void;
  onDeleteEntries: (entries: MealEntryView[]) => void;
  dayMenuActions?: {
    copiedDayKey: string | null;
    copiedDayMealCount: number;
    copiedDayLabel: string | null;
    onCopyDay: (dayIndex: number) => void;
    onPasteDay: (dayIndex: number) => void;
  } | null;
  selectedCell?: { dayIndex: number; slot: MealType } | null;
  onSelectCell?: (dayIndex: number, slot: MealType) => void;
  mealSlots?: MealType[];
  disabled?: boolean;
}

interface ActiveDrag {
  entries: MealEntryView[];
  sourceDayIndex: number;
  sourceSlot: MealType;
  hasPlanned: boolean;
}

interface TouchDrag extends ActiveDrag {
  x: number;
  y: number;
}

const MEAL_TYPES: MealTypeCapitalized[] = [
  "Breakfast",
  "Lunch",
  "Snack",
  "Dinner",
];
const ALL_MEAL_SLOTS: MealType[] = ["breakfast", "lunch", "snack", "dinner"];

/**
 * A stacked cell with duplicate copies drags one card out of the stack.
 * Mixed, non-duplicate cards keep moving together as one card.
 */
function entriesForDrag(entries: MealEntryView[]): MealEntryView[] {
  if (entries.length <= 1) return entries;
  const uniqueTitles = new Set(
    entries.map((entry) => entry.title.trim().toLowerCase()),
  );
  return uniqueTitles.size < entries.length ? [entries[0]] : entries;
}

function isSameDropTarget(
  a: MealDropTarget | null,
  b: MealDropTarget | null,
): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return (
    a.dayIndex === b.dayIndex &&
    a.slot === b.slot &&
    (a.action ?? "move") === (b.action ?? "move") &&
    Boolean(a.duplicate) === Boolean(b.duplicate)
  );
}

function findDropTargetAtPoint(x: number, y: number): MealDropTarget | null {
  if (typeof document === "undefined") return null;
  const element = document.elementFromPoint(x, y);
  if (!element) return null;

  const eatStrip = element.closest<HTMLElement>(
    "[data-eat-strip][data-eat-day-index][data-eat-slot]",
  );
  if (eatStrip) {
    return resolveDropTargetFromPoint({
      eatStripDayIndex: eatStrip.dataset.eatDayIndex,
      eatStripSlot: eatStrip.dataset.eatSlot,
    });
  }

  const zone = element.closest<HTMLElement>(
    "[data-drop-day-index][data-drop-slot]",
  );
  return resolveDropTargetFromPoint({
    cardDayIndex: zone?.dataset.dropDayIndex,
    cardSlot: zone?.dataset.dropSlot,
  });
}

export const WeeklyMealGrid = React.memo(function WeeklyMealGrid({
  weeklyMeals,
  currentDayIndex,
  todayInCurrentWeek,
  dayCount,
  dayDates,
  onAddEntry,
  onEditEntry,
  onOpenReceipt,
  onMarkEaten,
  onMarkPlanned,
  onMoveCard,
  onAltDropCopy,
  onDuplicateCard,
  onDuplicateAsPlanned,
  onDeleteEntries,
  dayMenuActions = null,
  selectedCell = null,
  onSelectCell,
  mealSlots,
  disabled = false,
}: WeeklyMealGridProps) {
  const visibleMealTypes = useMemo(() => {
    const active = new Set(
      mealSlots && mealSlots.length > 0 ? mealSlots : ALL_MEAL_SLOTS,
    );
    return MEAL_TYPES.filter((type) =>
      active.has(type.toLowerCase() as MealType),
    );
  }, [mealSlots]);
  const [nativeDrag, setNativeDrag] = useState<ActiveDrag | null>(null);
  const [touchDrag, setTouchDrag] = useState<TouchDrag | null>(null);
  const [dropTarget, setDropTarget] = useState<MealDropTarget | null>(null);
  const [dayTooltip, setDayTooltip] = useState<{
    dayIndex: number;
    x: number;
    y: number;
  } | null>(null);

  const nativeDragRef = useRef<ActiveDrag | null>(null);
  const touchDragRef = useRef<TouchDrag | null>(null);

  const dayMacroSummaries = useMemo(
    () =>
      dayDates.map((_, dayIndex) => {
        const entries = visibleMealTypes.flatMap(
          (type) =>
            weeklyMeals[dayIndex]?.[type.toLowerCase() as MealType] ?? [],
        );
        return summarizeDayMacros(entries);
      }),
    [dayDates, visibleMealTypes, weeklyMeals],
  );

  const dayLabels = useMemo(
    () =>
      dayDates.map(
        (date) =>
          `${date.toLocaleDateString("en-US", { weekday: "short" })} ${date.getDate()}`,
      ),
    [dayDates],
  );
  const futureDays = useMemo(() => {
    const todayKey = toLocalDateKey(new Date());
    return dayDates.map((date) => toLocalDateKey(date) > todayKey);
  }, [dayDates]);

  const commitMove = useCallback(
    (drag: ActiveDrag, target: MealDropTarget, duplicate = false) => {
      if (duplicate) {
        if (onAltDropCopy) {
          onAltDropCopy(
            drag.sourceDayIndex,
            drag.sourceSlot,
            drag.entries,
            target.dayIndex,
            target.slot,
          );
        }
        return;
      }
      if (
        drag.sourceDayIndex === target.dayIndex &&
        drag.sourceSlot === target.slot
      ) {
        return;
      }
      onMoveCard(
        drag.sourceDayIndex,
        drag.sourceSlot,
        drag.entries,
        target.dayIndex,
        target.slot,
      );
    },
    [onAltDropCopy, onMoveCard],
  );

  const handleMoveMenu = useCallback(
    (
      sourceDayIndex: number,
      sourceSlot: MealType,
      targetDayIndex: number,
      targetSlot: MealType,
    ) => {
      if (
        sourceDayIndex === targetDayIndex &&
        sourceSlot === targetSlot
      ) {
        return;
      }
      const entries = weeklyMeals[sourceDayIndex]?.[sourceSlot] ?? [];
      if (entries.length === 0) return;
      onMoveCard(
        sourceDayIndex,
        sourceSlot,
        entries,
        targetDayIndex,
        targetSlot,
      );
    },
    [onMoveCard, weeklyMeals],
  );

  const handleCardDragStart = useCallback(
    (dayIndex: number, slot: MealType, event: React.DragEvent) => {
      if (disabled) {
        event.preventDefault();
        return;
      }
      const entries = entriesForDrag(weeklyMeals[dayIndex]?.[slot] ?? []);
      if (entries.length === 0) {
        event.preventDefault();
        return;
      }

      const drag: ActiveDrag = {
        entries,
        sourceDayIndex: dayIndex,
        sourceSlot: slot,
        hasPlanned: entries.some((entry) => !entry.completed),
      };
      nativeDragRef.current = drag;
      setNativeDrag(drag);
      setDropTarget(null);
      setDayTooltip(null);
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = "copyMove";
        event.dataTransfer.setData(
          "text/plain",
          `${dayIndex}:${slot}:${entries.map((entry) => entry.id).join(",")}`,
        );
      }
    },
    [disabled, weeklyMeals],
  );

  const handleCardDragEnd = useCallback(() => {
    nativeDragRef.current = null;
    setNativeDrag(null);
    setDropTarget(null);
  }, []);

  const handleSlotDragOver = useCallback(
    (
      dayIndex: number,
      slot: MealType,
      event: React.DragEvent<HTMLDivElement>,
    ) => {
      const drag = nativeDragRef.current;
      if (!drag || disabled) return;

      const duplicate = event.altKey;
      if (
        !duplicate &&
        drag.sourceDayIndex === dayIndex &&
        drag.sourceSlot === slot
      ) {
        setDropTarget((prev) => (prev === null ? prev : null));
        return;
      }

      event.preventDefault();
      if (event.dataTransfer) {
        event.dataTransfer.dropEffect = duplicate ? "copy" : "move";
      }
      const next: MealDropTarget = {
        dayIndex,
        slot,
        action: "move",
        duplicate,
      };
      setDropTarget((prev) => (isSameDropTarget(prev, next) ? prev : next));
    },
    [disabled],
  );

  const handleSlotDrop = useCallback(
    (
      dayIndex: number,
      slot: MealType,
      event: React.DragEvent<HTMLDivElement>,
    ) => {
      const drag = nativeDragRef.current;
      if (!drag) return;

      const duplicate = event.altKey;
      event.preventDefault();
      nativeDragRef.current = null;
      setNativeDrag(null);
      setDropTarget(null);
      commitMove(
        drag,
        { dayIndex, slot, action: "move", duplicate },
        duplicate,
      );
    },
    [commitMove],
  );

  const handleTouchDragStart = useCallback(
    (
      dayIndex: number,
      slot: MealType,
      clientX: number,
      clientY: number,
    ) => {
      if (disabled) return;
      const entries = entriesForDrag(weeklyMeals[dayIndex]?.[slot] ?? []);
      if (entries.length === 0) return;
      const drag: TouchDrag = {
        entries,
        sourceDayIndex: dayIndex,
        sourceSlot: slot,
        hasPlanned: entries.some((entry) => !entry.completed),
        x: clientX,
        y: clientY,
      };
      touchDragRef.current = drag;
      setTouchDrag(drag);
      setDropTarget(null);
    },
    [disabled, weeklyMeals],
  );

  const handleTouchDragMove = useCallback((clientX: number, clientY: number) => {
    const drag = touchDragRef.current;
    if (!drag) return;

    const target = findDropTargetAtPoint(clientX, clientY);
    let validTarget: MealDropTarget | null = null;
    if (target) {
      if (target.action === "eat") {
        validTarget = drag.hasPlanned ? target : null;
      } else if (
        !(
          target.dayIndex === drag.sourceDayIndex &&
          target.slot === drag.sourceSlot
        )
      ) {
        validTarget = target;
      }
    }

    const next = { ...drag, x: clientX, y: clientY };
    touchDragRef.current = next;
    setTouchDrag(next);
    setDropTarget((prev) =>
      isSameDropTarget(prev, validTarget) ? prev : validTarget,
    );
  }, []);

  const handleTouchDragEnd = useCallback(
    (clientX: number, clientY: number) => {
      const drag = touchDragRef.current;
      const target = findDropTargetAtPoint(clientX, clientY);
      touchDragRef.current = null;
      setTouchDrag(null);
      setDropTarget(null);
      if (!drag || !target) return;
      if (target.action === "eat" && !drag.hasPlanned) return;
      if (
        target.action !== "eat" &&
        target.dayIndex === drag.sourceDayIndex &&
        target.slot === drag.sourceSlot
      ) {
        return;
      }
      commitMove(drag, target);
    },
    [commitMove],
  );

  const handleTouchDragCancel = useCallback(() => {
    touchDragRef.current = null;
    setTouchDrag(null);
    setDropTarget(null);
  }, []);

  const draggingCell: MealDropTarget | null = nativeDrag
    ? {
        dayIndex: nativeDrag.sourceDayIndex,
        slot: nativeDrag.sourceSlot,
        action: "move",
      }
    : touchDrag
      ? {
          dayIndex: touchDrag.sourceDayIndex,
          slot: touchDrag.sourceSlot,
          action: "move",
        }
      : null;

  const touchTotalCalories = touchDrag
    ? touchDrag.entries.reduce(
        (sum, entry) => sum + entry.macros.calories,
        0,
      )
    : 0;

  return (
    <div className="flex h-full min-h-0 w-full flex-col">
      <div className="min-h-0 flex-1 overflow-auto overscroll-contain pb-1 [scrollbar-width:thin]">
        <div
          className="flex min-h-full flex-col"
          style={{ minWidth: `${Math.max(360, 32 + dayCount * 110)}px` }}
        >
          {/* Day headers — label spacer + N day columns */}
          <div
            className="grid gap-x-1.5"
            style={{
              gridTemplateColumns: `32px repeat(${dayCount}, minmax(0, 1fr))`,
            }}
          >
            <div />
            {dayDates.map((date, index) => {
              const isSelected = index === currentDayIndex;
              const isToday =
                todayInCurrentWeek !== null && index === todayInCurrentWeek;
              const dayKey = toLocalDateKey(date);
              const weekday = date.toLocaleDateString("en-US", {
                weekday: "short",
              });
              const dayName = `${weekday} ${date.getDate()}`;
              const canPaste =
                dayMenuActions !== null &&
                dayMenuActions.copiedDayKey !== null &&
                dayMenuActions.copiedDayKey !== dayKey;
              return (
                <div
                  key={`${date.toISOString()}-${index}`}
                  className={cn(
                    "group/day relative rounded-xl px-1 py-1 text-center transition-colors duration-200 motion-reduce:transition-none sm:py-1.5",
                    isToday
                      ? "bg-primary/10 text-primary"
                      : isSelected
                        ? "text-primary"
                        : "text-foreground",
                  )}
                >
                  <div
                    data-day-macros-trigger={toLocalDateKey(date)}
                    onPointerEnter={(event) => {
                      if (event.pointerType === "touch") return;
                      setDayTooltip({
                        dayIndex: index,
                        x: event.clientX,
                        y: event.clientY,
                      });
                    }}
                    onPointerMove={(event) => {
                      if (event.pointerType === "touch") return;
                      setDayTooltip((previous) =>
                        previous && previous.dayIndex === index
                          ? { ...previous, x: event.clientX, y: event.clientY }
                          : {
                              dayIndex: index,
                              x: event.clientX,
                              y: event.clientY,
                            },
                      );
                    }}
                    onPointerLeave={() => {
                      setDayTooltip((previous) =>
                        previous?.dayIndex === index ? null : previous,
                      );
                    }}
                  >
                    <div className="text-[10px] font-medium opacity-75 sm:text-[11px]">
                      {weekday}
                    </div>
                    <div className="mt-0.5 text-sm font-bold leading-none tabular-nums sm:text-lg">
                      {date.getDate()}
                    </div>
                  </div>
                  {dayMenuActions && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          type="button"
                          disabled={disabled}
                          aria-label={`Actions for ${dayName}`}
                          className="absolute right-0.5 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground/60 transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:pointer-events-none disabled:opacity-50 sm:right-1"
                        >
                          <MoreHorizontal
                            className="size-3.5"
                            aria-hidden="true"
                          />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-56">
                        <DropdownMenuItem
                          disabled={disabled}
                          onSelect={() => dayMenuActions.onCopyDay(index)}
                          className="text-xs"
                        >
                          <Copy className="size-3.5" aria-hidden="true" />
                          Copy day meals
                        </DropdownMenuItem>
                        {canPaste && (
                          <DropdownMenuItem
                            disabled={disabled}
                            onSelect={() => dayMenuActions.onPasteDay(index)}
                            className="text-xs"
                          >
                            <ClipboardPaste
                              className="size-3.5"
                              aria-hidden="true"
                            />
                            Paste{" "}
                            {dayMenuActions.copiedDayMealCount}{" "}
                            {dayMenuActions.copiedDayMealCount === 1
                              ? "meal"
                              : "meals"}{" "}
                            from {dayMenuActions.copiedDayLabel}
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              );
            })}
          </div>

          {/* Meal type rows */}
          <div
            className="mt-1 grid min-h-0 flex-1 gap-y-1.5 sm:mt-1.5 sm:gap-y-2"
            style={{
              gridTemplateRows: `repeat(${visibleMealTypes.length}, minmax(112px, 1fr))`,
            }}
          >
            {visibleMealTypes.map((mealType) => (
              <MealTypeRow
                key={mealType}
                mealType={mealType}
                weeklyMeals={weeklyMeals}
                todayInCurrentWeek={todayInCurrentWeek}
                dayCount={dayCount}
                dayLabels={dayLabels}
                futureDays={futureDays}
                dropTarget={dropTarget}
                draggingCell={draggingCell}
                selectedCell={selectedCell}
                onSelectCell={onSelectCell}
                disabled={disabled}
                onAddEntry={onAddEntry}
                onEditEntry={onEditEntry}
                onOpenReceipt={onOpenReceipt}
                onMarkEaten={onMarkEaten}
                onMarkPlanned={onMarkPlanned}
                onMoveTo={handleMoveMenu}
                onDuplicateCard={onDuplicateCard}
                onDuplicateAsPlanned={onDuplicateAsPlanned}
                onDeleteEntries={onDeleteEntries}
                onCardDragStart={handleCardDragStart}
                onCardDragEnd={handleCardDragEnd}
                onSlotDragOver={handleSlotDragOver}
                onSlotDrop={handleSlotDrop}
                onTouchDragStart={handleTouchDragStart}
                onTouchDragMove={handleTouchDragMove}
                onTouchDragEnd={handleTouchDragEnd}
                onTouchDragCancel={handleTouchDragCancel}
              />
            ))}
          </div>
        </div>
      </div>

      {dayTooltip && dayMacroSummaries[dayTooltip.dayIndex] && (
        <MealDayMacrosTooltip
          dateKey={toLocalDateKey(dayDates[dayTooltip.dayIndex])}
          summary={dayMacroSummaries[dayTooltip.dayIndex]}
          x={dayTooltip.x}
          y={dayTooltip.y}
        />
      )}

      {touchDrag &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            aria-hidden="true"
            className="pointer-events-none fixed z-[100]"
            style={{
              left: touchDrag.x,
              top: touchDrag.y,
              transform: "translate(-18px, -16px) rotate(1.5deg)",
            }}
          >
            <div className="w-44 rounded-lg border border-primary/60 bg-card p-2 shadow-xl ring-1 ring-primary/20">
              <p className="truncate text-[11px] font-semibold text-foreground">
                {touchDrag.entries[0]?.title}
              </p>
              {touchDrag.entries.length > 1 && (
                <p className="mt-0.5 text-[9px] font-medium text-muted-foreground">
                  +{touchDrag.entries.length - 1} more in this card
                </p>
              )}
              <p className="mt-1 inline-flex items-center gap-1 text-[10px] font-medium tabular-nums text-primary">
                <Flame className="h-2.5 w-2.5" />
                {touchTotalCalories} kcal
              </p>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
});
