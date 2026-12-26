"use client";

import { GripVertical } from "lucide-react";
import Image from "next/image";
import React from "react";
import { motion } from "framer-motion";
import { NumberTicker } from "@/components/magicui/number-ticker";
import { cn } from "@/lib/utils";

export interface MealPlanItem {
  id: number;
  name: string;
  calories?: number;
  image?: string;
  description?: string;
  nutrition?: unknown;
}

interface MealPlanCardProps {
  meal: MealPlanItem;
  mealType: "Breakfast" | "Lunch" | "Snack" | "Dinner";
  dayIndex?: number;
  isDraggable?: boolean;
  showMealTypeLabel?: boolean;
  onCardClick: (
    meal: MealPlanItem,
    mealType: string,
    dayIndex?: number,
  ) => void;
  onDragStart?: (
    e: React.DragEvent,
    meal: MealPlanItem,
    mealType: string,
    dayIndex: number,
  ) => void;
  onDragEnd?: () => void;
  isDragging?: boolean;
}

const getMealTypeStyles = (mealType: string) => {
  // Use simple semantic classes so we can control saturation and borders from CSS.
  const styles = {
    Breakfast: "meal-type meal-type--breakfast",
    Lunch: "meal-type meal-type--lunch",
    Snack: "meal-type meal-type--snack",
    Dinner: "meal-type meal-type--dinner",
  } as const;
  return styles[mealType as keyof typeof styles] || styles.Lunch;
};

function MealPlanCardInner({
  meal,
  mealType,
  dayIndex,
  isDraggable = false,
  showMealTypeLabel = true,
  onCardClick,
  onDragStart,
  onDragEnd,
  isDragging = false,
}: MealPlanCardProps) {
  // Resolve calories from several possible shapes:
  // - meal.calories (normalized)
  // - meal.nutrition.calories
  // - meal.nutrition.nutrients.find(n => n.name === 'Calories')?.amount
  const resolveCalories = (m: MealPlanItem): number | null => {
    if (!m) return null;
    if (typeof m.calories === "number" && m.calories > 0) return m.calories;
    const nut = m.nutrition;
    if (!nut) return null;
    if (
      typeof (nut as { calories?: number }).calories === "number" &&
      (nut as { calories?: number }).calories! > 0
    ) {
      return (nut as { calories?: number }).calories!;
    }

    // Spoonacular style: nutrients array with name 'Calories'
    const maybeNutrients = (nut as { nutrients?: Array<unknown> }).nutrients;
    if (Array.isArray(maybeNutrients)) {
      for (const n of maybeNutrients) {
        if (n && typeof n === "object") {
          const obj = n as { name?: unknown; amount?: unknown };
          if (
            typeof obj.name === "string" &&
            obj.name.toLowerCase() === "calories" &&
            typeof obj.amount === "number"
          ) {
            return obj.amount;
          }
        }
      }
    }

    return null;
  };

  const caloriesValue = resolveCalories(meal);
  const handleCardClick = (e: React.MouseEvent) => {
    e.preventDefault();
    onCardClick(meal, mealType, dayIndex);
  };

  return (
    <motion.div
      layout
      layoutId={`meal-${meal.id}-${mealType}-${dayIndex ?? "slot"}`}
      whileHover={{
        scale: 1.02,
        y: -2,
      }}
      animate={{
        opacity: isDragging ? 0.7 : 1,
        scale: isDragging ? 0.98 : 1,
        rotate: isDragging ? 2 : 0,
      }}
      transition={{
        layout: {
          type: "spring",
          stiffness: 500,
          damping: 30,
          duration: 0.6,
        },
        opacity: { duration: 0.3 },
        scale: { duration: 0.3 },
        rotate: { duration: 0.3 },
      }}
      className="h-full w-full"
    >
      <div
        className={cn(
          "flex h-full max-h-[260px] min-h-[180px] w-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors duration-200 hover:border-primary/40",
          isDraggable && "cursor-grab active:cursor-grabbing",
          isDragging && "ring-2 ring-primary/40",
        )}
          draggable={isDraggable}
          onDragStart={
            isDraggable && onDragStart && dayIndex !== undefined
              ? (e) => onDragStart(e, meal, mealType, dayIndex)
              : undefined
          }
          onDragEnd={isDraggable && onDragEnd ? () => onDragEnd() : undefined}
          onClick={handleCardClick}
        >
          {/* Header with meal type tag (conditional) */}
          {showMealTypeLabel && (
            <div className="flex-shrink-0 p-2 pb-1">
              <div className="flex items-center justify-between">
                <span
                  className={`whitespace-nowrap rounded-md border px-2 py-1 text-xs font-medium ${getMealTypeStyles(mealType)}`}
                >
                  {mealType}
                </span>
                {isDraggable && (
                  <GripVertical className="h-3 w-3 flex-shrink-0 text-muted-foreground" />
                )}
              </div>
            </div>
          )}

          {/* Drag handle for cards without labels */}
          {!showMealTypeLabel && isDraggable && (
            <div className="flex flex-shrink-0 justify-end p-2 pb-1">
              <GripVertical className="h-3 w-3 flex-shrink-0 text-muted-foreground" />
            </div>
          )}

          {/* Image (larger) */}
          <div
            className={`flex-shrink-0 px-2 ${!showMealTypeLabel ? "pt-1" : ""} pb-1`}
          >
            <div className="group/img relative h-24 w-full overflow-hidden rounded-xl sm:h-28">
              <Image
                src={meal.image || "/placeholder.svg"}
                alt={meal.name}
                fill
                sizes="(max-width: 640px) 30vw, 120px"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
          </div>

          {/* Content */}
          <div className="flex min-h-0 flex-1 flex-col justify-between overflow-hidden px-2.5 pb-2.5">
            <h4 className="mb-1 line-clamp-1 text-sm font-semibold text-foreground">
              {meal.name}
            </h4>

            {/* Calories display (only) */}
            <div className="flex items-center justify-start gap-2">
              <span className="text-xs text-muted-foreground">Calories</span>
              <div className="flex items-baseline gap-1">
                <span className="text-sm font-bold text-foreground">
                  {typeof caloriesValue === "number" && caloriesValue > 0 ? (
                    <NumberTicker
                      value={caloriesValue}
                      className="text-sm font-bold"
                    />
                  ) : (
                    "—"
                  )}
                </span>
                {typeof caloriesValue === "number" && caloriesValue > 0 && (
                  <span className="text-xs text-muted-foreground">kcal</span>
                )}
              </div>
            </div>
          </div>
      </div>
    </motion.div>
  );
}

export const MealPlanCard = React.memo(MealPlanCardInner);
