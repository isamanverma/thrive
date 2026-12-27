"use client";

import type {
  MealDropTarget,
  MealEntryView,
  MealType,
  MealTypeCapitalized,
  WeeklyMeals,
} from "./types";

import { Cookie, Coffee, Utensils, UtensilsCrossed } from "lucide-react";
import React from "react";

import { cn } from "@/lib/utils";
import { MealSlotCard } from "./MealSlotCard";

interface MealTypeRowProps {
  mealType: MealTypeCapitalized;
  weeklyMeals: WeeklyMeals;
  todayInCurrentWeek: number | null;
  dayCount: number;
  dayLabels: string[];
  futureDays: boolean[];
  dropTarget: MealDropTarget | null;
  draggingCell: MealDropTarget | null;
  showEatStrip: boolean;
  disabled?: boolean;
  onAddEntry: (mealType: string, dayIndex: number) => void;
  onEditEntry: (entry: MealEntryView) => void;
  onOpenReceipt?: (entry: MealEntryView) => void;
  onMarkEaten?: (dayIndex: number, slot: MealType) => void;
  onMarkPlanned?: (dayIndex: number, slot: MealType) => void;
  onMoveTo?: (
    sourceDayIndex: number,
    sourceSlot: MealType,
    targetDayIndex: number,
    targetSlot: MealType,
  ) => void;
  onDuplicateCard: (dayIndex: number, slot: MealType) => void;
  onDuplicateAsPlanned?: (dayIndex: number, slot: MealType) => void;
  onDeleteEntries: (entries: MealEntryView[]) => void;
  onCardDragStart: (
    dayIndex: number,
    slot: MealType,
    event: React.DragEvent,
  ) => void;
  onCardDragEnd: () => void;
  onSlotDragOver: (
    dayIndex: number,
    slot: MealType,
    event: React.DragEvent<HTMLDivElement>,
  ) => void;
  onSlotDrop: (
    dayIndex: number,
    slot: MealType,
    event: React.DragEvent<HTMLDivElement>,
  ) => void;
  onSlotEatDragOver?: (
    dayIndex: number,
    slot: MealType,
    event: React.DragEvent<HTMLDivElement>,
  ) => void;
  onSlotEatDrop?: (
    dayIndex: number,
    slot: MealType,
    event: React.DragEvent<HTMLDivElement>,
  ) => void;
  onTouchDragStart: (
    dayIndex: number,
    slot: MealType,
    clientX: number,
    clientY: number,
  ) => void;
  onTouchDragMove: (clientX: number, clientY: number) => void;
  onTouchDragEnd: (clientX: number, clientY: number) => void;
  onTouchDragCancel: () => void;
}

const mealTypeConfig: Record<
  MealTypeCapitalized,
  {
    accentText: string;
    icon: React.ElementType;
  }
> = {
  Breakfast: {
    accentText: "text-orange-600 dark:text-orange-400",
    icon: Coffee,
  },
  Lunch: {
    accentText: "text-sky-600 dark:text-sky-400",
    icon: UtensilsCrossed,
  },
  Snack: {
    accentText: "text-amber-600 dark:text-amber-400",
    icon: Cookie,
  },
  Dinner: {
    accentText: "text-rose-600 dark:text-rose-400",
    icon: Utensils,
  },
};

function MealTypeRowInner({
  mealType,
  weeklyMeals,
  todayInCurrentWeek,
  dayCount,
  dayLabels,
  futureDays,
  dropTarget,
  draggingCell,
  showEatStrip,
  disabled = false,
  onAddEntry,
  onEditEntry,
  onOpenReceipt,
  onMarkEaten,
  onMarkPlanned,
  onMoveTo,
  onDuplicateCard,
  onDuplicateAsPlanned,
  onDeleteEntries,
  onCardDragStart,
  onCardDragEnd,
  onSlotDragOver,
  onSlotDrop,
  onSlotEatDragOver,
  onSlotEatDrop,
  onTouchDragStart,
  onTouchDragMove,
  onTouchDragEnd,
  onTouchDragCancel,
}: MealTypeRowProps) {
  const styles = mealTypeConfig[mealType];
  const Icon = styles.icon;
  const mealKey = mealType.toLowerCase() as MealType;

  return (
    <div
      className="grid h-full min-h-0 items-stretch gap-x-1.5"
      style={{
        gridTemplateColumns: `40px repeat(${dayCount}, minmax(0, 1fr))`,
      }}
    >
      <div className="flex h-full items-center justify-center">
        <Icon className={cn("h-4 w-4", styles.accentText)} />
      </div>

      {Array.from({ length: dayCount }, (_, index) => {
        const entries: MealEntryView[] = weeklyMeals[index]?.[mealKey] ?? [];
        const isToday =
          todayInCurrentWeek !== null && index === todayInCurrentWeek;
        const isDropTarget =
          dropTarget?.dayIndex === index &&
          dropTarget.slot === mealKey &&
          (dropTarget.action ?? "move") === "move";
        const isEatDropTarget =
          dropTarget?.dayIndex === index &&
          dropTarget.slot === mealKey &&
          dropTarget.action === "eat";
        const isDragging =
          draggingCell?.dayIndex === index && draggingCell.slot === mealKey;

        return (
          <div
            key={`${mealType.toLowerCase()}-${index}`}
            className="relative h-full min-h-0 overflow-hidden rounded-2xl"
          >
            <MealSlotCard
              entries={entries}
              mealType={mealType}
              mealKey={mealKey}
              dayIndex={index}
              dayLabels={dayLabels}
              isToday={isToday}
              isFuture={futureDays[index] ?? false}
              isDropTarget={isDropTarget}
              isEatDropTarget={isEatDropTarget}
              isDragging={isDragging}
              showEatStrip={showEatStrip}
              disabled={disabled}
              onAdd={() => onAddEntry(mealType, index)}
              onEditEntry={onEditEntry}
              onOpenReceipt={onOpenReceipt}
              onMarkEaten={() => onMarkEaten?.(index, mealKey)}
              onMarkPlanned={() => onMarkPlanned?.(index, mealKey)}
              onMoveTo={(targetDayIndex, targetSlot) =>
                onMoveTo?.(index, mealKey, targetDayIndex, targetSlot)
              }
              onDuplicateCard={() => onDuplicateCard(index, mealKey)}
              onDuplicateAsPlanned={() =>
                onDuplicateAsPlanned?.(index, mealKey)
              }
              onDeleteEntries={onDeleteEntries}
              onDragStart={(event) => onCardDragStart(index, mealKey, event)}
              onDragEnd={onCardDragEnd}
              onTouchDragStart={(clientX, clientY) =>
                onTouchDragStart(index, mealKey, clientX, clientY)
              }
              onTouchDragMove={onTouchDragMove}
              onTouchDragEnd={onTouchDragEnd}
              onTouchDragCancel={onTouchDragCancel}
              onDragOver={(event) => onSlotDragOver(index, mealKey, event)}
              onDrop={(event) => onSlotDrop(index, mealKey, event)}
              onEatDragOver={(event) =>
                onSlotEatDragOver?.(index, mealKey, event)
              }
              onEatDrop={(event) => onSlotEatDrop?.(index, mealKey, event)}
            />
          </div>
        );
      })}
    </div>
  );
}

export const MealTypeRow = React.memo(MealTypeRowInner);
