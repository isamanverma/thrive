"use client";

import type {
  MealDropTarget,
  MealEntryView,
  MealType,
  MealTypeCapitalized,
  WeeklyMeals,
} from "./types";

import { CalendarDays, Check, Flame } from "lucide-react";
import React, { useCallback, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { toLocalDateKey } from "@/lib/mealDate";
import { cn } from "@/lib/utils";
import { resolveDropTargetFromPoint } from "./dropTarget";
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
  onDropEat: (
    sourceDayIndex: number,
    sourceSlot: MealType,
    entries: MealEntryView[],
    targetDayIndex: number,
    targetSlot: MealType,
  ) => void;
  onDuplicateCard: (dayIndex: number, slot: MealType) => void;
  onDuplicateAsPlanned: (dayIndex: number, slot: MealType) => void;
  onDeleteEntries: (entries: MealEntryView[]) => void;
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

function isSameDropTarget(
  a: MealDropTarget | null,
  b: MealDropTarget | null,
): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return (
    a.dayIndex === b.dayIndex &&
    a.slot === b.slot &&
    (a.action ?? "move") === (b.action ?? "move")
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
  onDropEat,
  onDuplicateCard,
  onDuplicateAsPlanned,
  onDeleteEntries,
  disabled = false,
}: WeeklyMealGridProps) {
  const [nativeDrag, setNativeDrag] = useState<ActiveDrag | null>(null);
  const [touchDrag, setTouchDrag] = useState<TouchDrag | null>(null);
  const [dropTarget, setDropTarget] = useState<MealDropTarget | null>(null);

  const nativeDragRef = useRef<ActiveDrag | null>(null);
  const touchDragRef = useRef<TouchDrag | null>(null);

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
    (drag: ActiveDrag, target: MealDropTarget) => {
      if ((target.action ?? "move") === "eat") {
        if (!drag.hasPlanned) return;
        onDropEat(
          drag.sourceDayIndex,
          drag.sourceSlot,
          drag.entries,
          target.dayIndex,
          target.slot,
        );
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
    [onDropEat, onMoveCard],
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
      const entries = weeklyMeals[dayIndex]?.[slot] ?? [];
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
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = "move";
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

      if (drag.sourceDayIndex === dayIndex && drag.sourceSlot === slot) {
        setDropTarget((prev) => (prev === null ? prev : null));
        return;
      }

      event.preventDefault();
      if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
      const next: MealDropTarget = { dayIndex, slot, action: "move" };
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

      event.preventDefault();
      nativeDragRef.current = null;
      setNativeDrag(null);
      setDropTarget(null);
      commitMove(drag, { dayIndex, slot, action: "move" });
    },
    [commitMove],
  );

  const handleEatDragOver = useCallback(
    (
      dayIndex: number,
      slot: MealType,
      event: React.DragEvent<HTMLDivElement>,
    ) => {
      const drag = nativeDragRef.current;
      if (!drag || disabled || !drag.hasPlanned) return;
      event.preventDefault();
      if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
      const next: MealDropTarget = { dayIndex, slot, action: "eat" };
      setDropTarget((prev) => (isSameDropTarget(prev, next) ? prev : next));
    },
    [disabled],
  );

  const handleEatDrop = useCallback(
    (
      dayIndex: number,
      slot: MealType,
      event: React.DragEvent<HTMLDivElement>,
    ) => {
      const drag = nativeDragRef.current;
      if (!drag || !drag.hasPlanned) return;
      event.preventDefault();
      nativeDragRef.current = null;
      setNativeDrag(null);
      setDropTarget(null);
      commitMove(drag, { dayIndex, slot, action: "eat" });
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
      const entries = weeklyMeals[dayIndex]?.[slot] ?? [];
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

  const showEatStrip = Boolean(
    (nativeDrag && nativeDrag.hasPlanned) ||
      (touchDrag && touchDrag.hasPlanned),
  );

  const touchTotalCalories = touchDrag
    ? touchDrag.entries.reduce(
        (sum, entry) => sum + entry.macros.calories,
        0,
      )
    : 0;

  return (
    <div className="flex h-full min-h-0 w-full flex-col">
      <div className="mb-1.5 flex shrink-0 flex-wrap items-center justify-between gap-2 px-1 text-[10px] font-medium text-muted-foreground">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-flex size-3.5 items-center justify-center rounded border border-dashed border-border/90 bg-muted/30"
            />
            Planned — not in eaten totals
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-flex size-3.5 items-center justify-center rounded border border-solid border-border/70 bg-card text-emerald-600 dark:text-emerald-400"
            >
              <Check className="size-2.5" strokeWidth={3} />
            </span>
            Eaten — counts toward totals
          </span>
        </div>
        {showEatStrip && (
          <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
            <CalendarDays className="size-3" aria-hidden="true" />
            Drop on a bottom strip to mark eaten
          </span>
        )}
      </div>
      <div className="min-h-0 flex-1 overflow-auto overscroll-contain pb-1 [scrollbar-width:thin]">
        <div
          className="flex h-full min-h-[420px] flex-col"
          style={{ minWidth: `${Math.max(360, 40 + dayCount * 110)}px` }}
        >
          {/* Day headers — label spacer + N day columns */}
          <div
            className="grid gap-x-1.5"
            style={{
              gridTemplateColumns: `40px repeat(${dayCount}, minmax(0, 1fr))`,
            }}
          >
            <div />
            {dayDates.map((date, index) => {
              const isSelected = index === currentDayIndex;
              const isToday =
                todayInCurrentWeek !== null && index === todayInCurrentWeek;
              return (
                <div
                  key={`${date.toISOString()}-${index}`}
                  className={cn(
                    "rounded-lg px-1 py-1.5 text-center transition-colors duration-200 motion-reduce:transition-none",
                    isSelected
                      ? "bg-primary/10 text-primary"
                      : isToday
                        ? "text-primary"
                        : "text-foreground",
                  )}
                >
                  <div className="text-[11px] font-medium opacity-75">
                    {date.toLocaleDateString("en-US", { weekday: "short" })}
                  </div>
                  <div className="mt-0.5 flex items-center justify-center gap-1 text-base font-bold leading-none tabular-nums sm:text-lg">
                    {date.getDate()}
                    {isToday && (
                      <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Meal type rows */}
          <div
            className="mt-1.5 grid min-h-0 flex-1 gap-y-2"
            style={{ gridTemplateRows: "repeat(4, minmax(0, 1fr))" }}
          >
            {MEAL_TYPES.map((mealType) => (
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
                showEatStrip={showEatStrip}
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
                onSlotEatDragOver={handleEatDragOver}
                onSlotEatDrop={handleEatDrop}
                onTouchDragStart={handleTouchDragStart}
                onTouchDragMove={handleTouchDragMove}
                onTouchDragEnd={handleTouchDragEnd}
                onTouchDragCancel={handleTouchDragCancel}
              />
            ))}
          </div>
        </div>
      </div>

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
