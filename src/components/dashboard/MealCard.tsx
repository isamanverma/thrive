"use client";

import {
  CalendarDays,
  Check,
  Pencil,
  Trash2,
  Undo2,
  Utensils,
} from "lucide-react";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { NumberTicker } from "@/components/magicui/number-ticker";
import { useMealVisual } from "@/hooks/useMealVisual";
import { formatTime } from "@/lib/format";
import { kcalConfidenceClass } from "@/components/meals/mealState";
import { cn } from "@/lib/utils";

export interface Meal {
  id: string;
  name: string;
  type: "Breakfast" | "Lunch" | "Snack" | "Dinner";
  image: string;
  completed: boolean;
  calories: number;
  timestamp?: string;
  reviewedAt?: string | null;
}

interface MealCardProps {
  meal: Meal;
  isFuture?: boolean;
  onToggleComplete?: (id: string) => void;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onOpenReceipt?: () => void;
}

const mealTypeAccents = {
  Breakfast: "text-orange-600 dark:text-orange-400",
  Lunch: "text-blue-600 dark:text-blue-400",
  Dinner: "text-red-600 dark:text-red-400",
  Snack: "text-amber-600 dark:text-amber-400",
};

export function MealCard({
  meal,
  isFuture = false,
  onToggleComplete,
  onEdit,
  onDelete,
  onOpenReceipt,
}: MealCardProps) {
  const accent = mealTypeAccents[meal.type];
  const { visualUrl: image } = useMealVisual({
    entryId: meal.id,
    visualUrl: meal.image || null,
  });
  const planned = !meal.completed;

  const kcal = (
    <>
      <NumberTicker
        value={meal.calories}
        className={cn(
          "text-[11px] font-medium",
          kcalConfidenceClass(meal.reviewedAt),
        )}
        style={{ color: "var(--muted-foreground)" }}
      />
      <span className="ml-0.5">kcal</span>
    </>
  );

  return (
    <div
      data-meal-state={planned ? "planned" : "eaten"}
      className={cn(
        "group/meal relative flex items-center gap-2.5 rounded-2xl border px-2 py-2 transition-colors sm:gap-3 sm:px-2.5",
        planned
          ? "border-dashed border-border/80 bg-muted/15 hover:bg-muted/25"
          : "border-solid border-border/60 bg-background hover:bg-muted/40",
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
              "object-cover brightness-95 transition-all duration-500 motion-reduce:transition-none",
              !meal.completed && "opacity-65 saturate-50",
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
        <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5">
          <h4
            className={cn(
              "truncate text-sm font-medium transition-colors",
              meal.completed
                ? "text-muted-foreground line-through decoration-muted-foreground/60"
                : "text-foreground",
            )}
          >
            {meal.name}
          </h4>
          {planned && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-dashed border-border/80 bg-background/70 px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
              <CalendarDays className="size-2.5" aria-hidden="true" />
              Planned
            </span>
          )}
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted-foreground">
          {onOpenReceipt ? (
            <button
              type="button"
              onClick={onOpenReceipt}
              aria-label={`Open calorie receipt for ${meal.name}`}
              className="inline-flex min-h-6 items-center gap-1 whitespace-nowrap rounded px-0.5 tabular-nums hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              {kcal}
            </button>
          ) : (
            <span className="inline-flex items-center gap-1 whitespace-nowrap tabular-nums">
              {kcal}
            </span>
          )}
          {meal.timestamp && (
            <>
              <span
                aria-hidden="true"
                className="size-0.5 rounded-full bg-muted-foreground/50"
              />
              <span>{formatTime(meal.timestamp)}</span>
            </>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-0.5">
        {planned && !isFuture ? (
          <Button
            variant="outline"
            size="sm"
            className="h-9 gap-1 rounded-full border-emerald-500/30 bg-emerald-500/5 px-2.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-500/15 hover:text-emerald-700 dark:text-emerald-300"
            onClick={() => onToggleComplete?.(meal.id)}
            aria-label={`Mark ${meal.name} as eaten`}
          >
            <Check className="size-3.5" aria-hidden="true" />
            Ate it
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              "size-10 rounded-full transition-colors sm:size-8",
              meal.completed
                ? "bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/15 dark:text-emerald-400"
                : "text-muted-foreground hover:bg-background hover:text-foreground",
            )}
            onClick={() => onToggleComplete?.(meal.id)}
            aria-label={
              meal.completed
                ? `Move ${meal.name} to planned`
                : `Mark ${meal.name} as eaten`
            }
            title={meal.completed ? "Move to planned" : "Mark eaten"}
          >
            {meal.completed ? (
              <Undo2 className="size-3.5" aria-hidden="true" />
            ) : (
              <Check className="size-3.5" aria-hidden="true" />
            )}
          </Button>
        )}

        <div className="flex items-center gap-0.5 opacity-100 transition-opacity md:opacity-0 md:group-hover/meal:opacity-100 md:group-focus-within/meal:opacity-100">
          <Button
            variant="ghost"
            size="icon"
            className="size-10 rounded-full text-muted-foreground hover:bg-background hover:text-foreground sm:size-8"
            onClick={() => onEdit?.(meal.id)}
            aria-label={`Edit ${meal.name}`}
          >
            <Pencil className="size-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-10 rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive sm:size-8"
            onClick={() => onDelete?.(meal.id)}
            aria-label={`Delete ${meal.name}`}
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
