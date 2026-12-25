import type {
  MealEntryView,
  MealType,
  MealTypeCapitalized,
  WeeklyMeals,
} from "./types";

import { MealSlotCard } from "./MealSlotCard";
import { Plus, Coffee, UtensilsCrossed, Cookie, Utensils } from "lucide-react";
import React from "react";

interface MealTypeRowProps {
  mealType: MealTypeCapitalized;
  weeklyMeals: WeeklyMeals;
  todayIndex: number;
  todayInCurrentWeek: number | null;
  dayCount: number;
  onSlotClick: (mealType: string, dayIndex: number) => void;
  onEmptySlotClick: (mealType: string, dayIndex: number) => void;
}

const mealTypeStyles: Record<
  MealTypeCapitalized,
  {
    bg: string;
    accentText: string;
    accentBorder: string;
    icon: React.ElementType;
  }
> = {
  Breakfast: {
    bg: "bg-orange-500/5",
    accentText: "text-orange-600",
    accentBorder: "border-orange-500/20",
    icon: Coffee,
  },
  Lunch: {
    bg: "bg-blue-500/5",
    accentText: "text-blue-600",
    accentBorder: "border-blue-500/20",
    icon: UtensilsCrossed,
  },
  Snack: {
    bg: "bg-orange-500/5",
    accentText: "text-orange-600",
    accentBorder: "border-orange-500/20",
    icon: Cookie,
  },
  Dinner: {
    bg: "bg-red-500/5",
    accentText: "text-red-600",
    accentBorder: "border-red-500/20",
    icon: Utensils,
  },
};

function MealTypeRowInner({
  mealType,
  weeklyMeals,
  todayInCurrentWeek,
  dayCount,
  onSlotClick,
  onEmptySlotClick,
}: MealTypeRowProps) {
  const styles = mealTypeStyles[mealType];
  const Icon = styles.icon;
  const mealKey = mealType.toLowerCase() as MealType;

  return (
    <div
      className={`grid gap-x-2 ${styles.bg} rounded-xl h-full min-h-0 py-1.5 items-stretch`}
      style={{ gridTemplateColumns: `40px repeat(${dayCount}, 1fr)` }}
    >
      <div className="flex items-center justify-center h-full">
        <Icon className={`w-4 h-4 ${styles.accentText}`} />
      </div>

      {Array.from({ length: dayCount }, (_, index) => {
        const entries: MealEntryView[] =
          weeklyMeals[index]?.[mealKey] ?? [];
        const isToday =
          todayInCurrentWeek !== null && index === todayInCurrentWeek;

        return (
          <div
            key={`${mealType.toLowerCase()}-${index}`}
            className={`h-full min-h-0 overflow-hidden rounded-xl ${
              isToday ? "ring-1 ring-primary/20" : ""
            }`}
          >
            {entries.length > 0 ? (
              <MealSlotCard
                entries={entries}
                mealType={mealType}
                onClick={() => onSlotClick(mealType, index)}
                isSquare
              />
            ) : (
              <button
                type="button"
                onClick={() => onEmptySlotClick(mealType, index)}
                className={`w-full h-full min-h-0 rounded-xl border-2 border-dashed ${styles.accentBorder} flex items-center justify-center p-3 text-muted-foreground transition-colors hover:bg-muted/30 hover:text-foreground/70`}
                aria-label={`Add ${mealType.toLowerCase()} for day ${index + 1}`}
              >
                <Plus className="w-4 h-4" />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

export const MealTypeRow = React.memo(MealTypeRowInner);
