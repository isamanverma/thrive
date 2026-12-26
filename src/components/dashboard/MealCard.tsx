"use client";

import { Check, Pencil, Trash2, Utensils } from "lucide-react";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { NumberTicker } from "@/components/magicui/number-ticker";
import { useMealVisual } from "@/hooks/useMealVisual";
import { cn } from "@/lib/utils";

export interface Meal {
  id: string;
  name: string;
  type: "Breakfast" | "Lunch" | "Dinner" | "Snack";
  image: string;
  completed: boolean;
  calories: number;
  timestamp?: string;
}

interface MealCardProps {
  meal: Meal;
  onToggleComplete?: (id: string) => void;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
}

const mealTypeAccents = {
  Breakfast: "text-orange-600 dark:text-orange-400",
  Lunch: "text-blue-600 dark:text-blue-400",
  Dinner: "text-red-600 dark:text-red-400",
  Snack: "text-amber-600 dark:text-amber-400",
};

function formatMealTime(value?: string): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export function MealCard({
  meal,
  onToggleComplete,
  onEdit,
  onDelete,
}: MealCardProps) {
  const accent = mealTypeAccents[meal.type];
  const image = useMealVisual({
    entryId: meal.id,
    visualUrl: meal.image || null,
  });

  return (
    <div
      className={cn(
        "group/meal relative flex items-center gap-2.5 rounded-xl px-2 py-2 transition-colors hover:bg-muted/40 sm:gap-3 sm:px-2.5",
        meal.completed && "opacity-85",
      )}
    >
      <div className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
        {image ? (
          <Image
            src={image}
            alt={meal.name}
            fill
            sizes="44px"
            className={cn(
              "object-cover transition-all duration-500",
              meal.completed && "brightness-90 saturate-75",
            )}
          />
        ) : (
          <div className="flex size-full items-center justify-center">
            <Utensils className={cn("size-4", accent)} />
          </div>
        )}
        {meal.completed && (
          <span className="absolute inset-0 flex items-center justify-center bg-emerald-500/20 backdrop-blur-[1px]">
            <span className="flex size-5 items-center justify-center rounded-full bg-emerald-500 text-white">
              <Check className="size-3" strokeWidth={3} />
            </span>
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <h4
          className={cn(
            "truncate text-sm font-medium transition-colors",
            meal.completed &&
              "text-muted-foreground line-through decoration-muted-foreground/60",
          )}
        >
          {meal.name}
        </h4>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1 tabular-nums">
            <NumberTicker
              value={meal.calories}
              className="text-[11px] font-medium"
              style={{ color: "var(--muted-foreground)" }}
            />
            kcal
          </span>
          {meal.timestamp && (
            <>
              <span aria-hidden="true" className="size-0.5 rounded-full bg-muted-foreground/50" />
              <span>{formatMealTime(meal.timestamp)}</span>
            </>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-0.5">
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            "size-8 rounded-full transition-colors",
            meal.completed
              ? "bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/15 dark:text-emerald-400"
              : "text-muted-foreground hover:bg-background hover:text-foreground",
          )}
          onClick={() => onToggleComplete?.(meal.id)}
          aria-label={
            meal.completed ? "Mark meal incomplete" : "Mark meal complete"
          }
        >
          <Check className="size-3.5" />
        </Button>

        <div className="flex items-center gap-0.5 opacity-100 transition-opacity md:opacity-0 md:group-hover/meal:opacity-100 md:group-focus-within/meal:opacity-100">
          <Button
            variant="ghost"
            size="icon"
            className="size-8 rounded-full text-muted-foreground hover:bg-background hover:text-foreground"
            onClick={() => onEdit?.(meal.id)}
            aria-label="Edit meal"
          >
            <Pencil className="size-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-8 rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            onClick={() => onDelete?.(meal.id)}
            aria-label="Delete meal"
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
