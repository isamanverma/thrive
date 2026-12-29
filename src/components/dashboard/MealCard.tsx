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
import { MACRO_COLORS } from "@/lib/macroColors";
import { cn } from "@/lib/utils";

export interface Meal {
  id: string;
  name: string;
  type: "Breakfast" | "Lunch" | "Snack" | "Dinner";
  image: string;
  completed: boolean;
  calories: number;
  macros?: {
    protein: number;
    carbs: number;
    fat: number;
  };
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

  const macroItems = meal.macros
    ? ([
        {
          key: "protein",
          label: "P",
          name: "Protein",
          value: meal.macros.protein,
        },
        { key: "carbs", label: "C", name: "Carbs", value: meal.macros.carbs },
        { key: "fat", label: "F", name: "Fat", value: meal.macros.fat },
      ] as const)
    : [];

  const macroChips = macroItems.map((item) => {
    const color = MACRO_COLORS[item.key];
    return (
      <span
        key={item.key}
        title={`${item.name} ${Math.round(item.value)} g`}
        aria-label={`${item.name} ${Math.round(item.value)} grams`}
        className={cn(
          "inline-flex h-5 items-center rounded-md px-1 text-[10px] font-semibold tabular-nums",
          color.softBg,
          color.text,
        )}
      >
        {item.label} {Math.round(item.value)}g
      </span>
    );
  });

  return (
    <div
      data-meal-state={planned ? "planned" : "eaten"}
      className={cn(
        "group/meal @container relative min-h-[111px] rounded-2xl border p-3 transition-all sm:min-h-[86px] sm:p-3.5",
        planned
          ? "border-dashed border-border/80 bg-muted/15 hover:bg-muted/25"
          : "border-border/60 bg-card shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-border hover:shadow-sm",
      )}
    >
      <div className="flex items-center gap-3">
        <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-muted sm:size-14">
          {image ? (
            <Image
              src={image}
              alt={meal.name}
              fill
              sizes="56px"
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
                "truncate text-sm font-semibold transition-colors sm:text-[15px]",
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
          <div className="mt-1 flex flex-wrap items-center gap-x-1 gap-y-0.5 text-[11px] text-muted-foreground">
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
              <span className="hidden items-center gap-1 @min-[480px]:inline-flex">
                <span
                  aria-hidden="true"
                  className="size-0.5 rounded-full bg-muted-foreground/50"
                />
                <span className="whitespace-nowrap">
                  {formatTime(meal.timestamp)}
                </span>
              </span>
            )}
            {macroChips.length > 0 && (
              <>
                <span
                  aria-hidden="true"
                  className="hidden size-0.5 rounded-full bg-muted-foreground/50 sm:inline-block"
                />
                <span className="hidden items-center gap-1 sm:inline-flex">
                  {macroChips}
                </span>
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

          <div className="flex items-center gap-0.5">
            <Button
              variant="ghost"
              size="icon"
              className="size-10 rounded-full text-muted-foreground hover:bg-background hover:text-foreground sm:size-8"
              onClick={() => onEdit?.(meal.id)}
              aria-label={`Edit ${meal.name}`}
            >
              <Pencil className="size-3.5" aria-hidden="true" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-10 rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive sm:size-8"
              onClick={() => onDelete?.(meal.id)}
              aria-label={`Delete ${meal.name}`}
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>

      {macroChips.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-border/50 pt-2 sm:hidden">
          {macroChips}
        </div>
      )}
    </div>
  );
}
