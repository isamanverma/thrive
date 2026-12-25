import type { MealTypeCapitalized, WeeklyMeals } from "./types";

import { MealTypeRow } from "./MealTypeRow";
import React from "react";

interface WeeklyMealGridProps {
  weeklyMeals: WeeklyMeals;
  currentDayIndex: number;
  todayInCurrentWeek: number | null;
  dayCount: number;
  dayDates: Date[];
  onSlotClick: (mealType: string, dayIndex: number) => void;
  onEmptySlotClick: (mealType: string, dayIndex: number) => void;
}

export const WeeklyMealGrid = React.memo(function WeeklyMealGrid({
  weeklyMeals,
  currentDayIndex,
  todayInCurrentWeek,
  dayCount,
  dayDates,
  onSlotClick,
  onEmptySlotClick,
}: WeeklyMealGridProps) {
  const mealTypes: MealTypeCapitalized[] = [
    "Breakfast",
    "Lunch",
    "Snack",
    "Dinner",
  ];

  return (
    <div className="w-full h-full min-h-0 flex flex-col">
      {/* Day headers — label spacer + N day columns */}
      <div
        className="grid gap-x-2"
        style={{ gridTemplateColumns: `40px repeat(${dayCount}, 1fr)` }}
      >
        <div />
        {dayDates.map((date, index) => {
          const isSelected = index === currentDayIndex;
          const isToday = todayInCurrentWeek !== null && index === todayInCurrentWeek;
          return (
            <div
              key={`${date.toISOString()}-${index}`}
              className={`py-1 text-center transition-colors rounded-lg ${
                isSelected
                  ? "bg-primary/10 text-primary ring-2 ring-primary/30"
                  : "text-foreground"
              }`}
            >
              <div className="text-xs font-semibold">
                {date.toLocaleDateString("en-US", { weekday: "short" })}
              </div>
              <div className="text-lg font-bold flex items-center justify-center gap-1">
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
        className="grid gap-y-2 mt-1 flex-1 min-h-0"
        style={{ gridTemplateRows: "1fr 1fr 1fr 1fr" }}
      >
        {mealTypes.map((mealType) => (
          <MealTypeRow
            key={mealType}
            mealType={mealType}
            weeklyMeals={weeklyMeals}
            todayIndex={currentDayIndex}
            todayInCurrentWeek={todayInCurrentWeek}
            dayCount={dayCount}
            onSlotClick={onSlotClick}
            onEmptySlotClick={onEmptySlotClick}
          />
        ))}
      </div>
    </div>
  );
});
