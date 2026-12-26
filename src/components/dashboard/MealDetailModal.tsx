"use client";

import { ArrowUpDown, Heart, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import Image from "next/image";
import { MealPlanItem } from "./MealPlanCard";
import { useState } from "react";
import { BlurFade } from "@/components/magicui/blur-fade";
import { NumberTicker } from "@/components/magicui/number-ticker";

interface MealDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  meal: MealPlanItem | null;
  mealType: string;
  dayIndex?: number;
  onSwapClick: (mealType: string, dayIndex?: number) => void;
  onDelete: () => void;
}

const getMealTypeStyles = (mealType: string) => {
  const styles = {
    Breakfast:
      "bg-orange-500/10 text-orange-700 border-orange-500/20 dark:text-orange-300",
    Lunch:
      "bg-blue-500/10 text-blue-700 border-blue-500/20 dark:text-blue-300",
    Snack:
      "bg-amber-500/10 text-amber-700 border-amber-500/20 dark:text-amber-300",
    Dinner:
      "bg-red-500/10 text-red-700 border-red-500/20 dark:text-red-300",
  };
  return styles[mealType as keyof typeof styles] || styles.Lunch;
};

export function MealDetailModal({
  isOpen,
  onClose,
  meal,
  mealType,
  dayIndex,
  onSwapClick,
  onDelete,
}: MealDetailModalProps) {
  // Strip simple HTML tags and collapse whitespace for nicer display
  const stripHtml = (input?: string) => {
    if (!input) return "";
    const noTags = input.replace(/<[^>]*>/g, "");
    return noTags
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/\s+/g, " ")
      .trim();
  };

  const [expanded, setExpanded] = useState(false);

  if (!meal) return null;

  // Extract macros (protein, carbs, fat) from possible nutrition shapes
  const getMacro = (name: string): { amount: number; unit?: string } | null => {
    const nut = (meal as unknown as { nutrition?: unknown })
      .nutrition as unknown;
    if (!nut || typeof nut !== "object") return null;
    // Check normalized calories style: { calories: number }
    // Also support nutrients array: [{ name: 'Protein', amount: 10, unit: 'g' }, ...]
    if (Array.isArray((nut as { nutrients?: unknown }).nutrients)) {
      const nutrients = (nut as { nutrients?: unknown }).nutrients as unknown[];
      for (const n of nutrients) {
        if (!n || typeof n !== "object") continue;
        const obj = n as { name?: unknown; amount?: unknown; unit?: unknown };
        if (
          typeof obj.name === "string" &&
          obj.name.toLowerCase() === name.toLowerCase() &&
          typeof obj.amount === "number"
        ) {
          return {
            amount: obj.amount,
            unit: typeof obj.unit === "string" ? obj.unit : undefined,
          };
        }
      }
    }

    // If meal has a flattened nutrition like { protein: 10, carbs: 20, fat: 5 }
    const lower = name.toLowerCase();
    const maybe = nut as { [k: string]: unknown };
    if (typeof maybe[lower] === "number")
      return { amount: maybe[lower] as number };

    return null;
  };

  const protein = getMacro("Protein");
  const carbs =
    getMacro("Carbohydrates") || getMacro("Carb") || getMacro("Carbs");
  const fat = getMacro("Fat");

  const handleSwapClick = () => {
    onSwapClick(mealType, dayIndex);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      {/* Keep the DialogContent itself overflow-hidden to avoid double scrollbars
          and move the scrollable area to an inner wrapper that can be sized
          relative to the available modal height. */}
      <DialogContent className="max-w-2xl max-h-[90vh] gap-4 overflow-hidden overflow-x-hidden bg-card p-5 sm:p-6">

        <DialogHeader className="relative space-y-3">
          <div className="flex w-full items-center gap-3">
            <div className="flex items-center">
              <span
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${getMealTypeStyles(mealType)}`}
              >
                {mealType}
              </span>
            </div>

            <DialogTitle className="ml-1 flex-1 truncate text-left text-xl font-bold tracking-tight">
              {meal.name}
            </DialogTitle>

            {/* Removed header delete button - it's placed near calories below to avoid collision with close control */}
          </div>
        </DialogHeader>

        {/* Inner scroll container: only this element scrolls when content
      exceeds the modal max height. The max height is slightly smaller
      than the modal to account for padding/header. */}
        <div className="relative mt-1 min-w-0 space-y-5 overflow-y-auto overflow-x-hidden max-h-[82vh] pr-1">
          {/* Image */}
          <BlurFade delay={0.04} duration={0.35}>
            <div className="relative h-64 w-full overflow-hidden rounded-2xl">
              <Image
                src={meal.image || "/placeholder.svg"}
                alt={meal.name}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </BlurFade>

          {/* Calories and nutrition info */}
          <BlurFade delay={0.08} duration={0.35}>
            <div className="border-y border-border/60 py-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-medium text-muted-foreground">
                    Calories per serving
                  </span>
                  <div className="mt-1 flex items-baseline gap-1">
                    <NumberTicker
                      value={meal.calories ?? 0}
                      className="text-3xl font-bold tracking-tight"
                    />
                    <span className="text-sm text-muted-foreground">kcal</span>
                  </div>
                </div>
                {/* Macro chips: show only if value exists */}
                <div className="flex flex-wrap items-center gap-2">
                  {protein && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                      <span className="font-semibold">Protein</span>
                      <NumberTicker
                        value={Math.round(protein.amount)}
                        className="text-xs font-semibold"
                        style={{ color: "inherit" }}
                      />
                      {protein.unit ? ` ${protein.unit}` : ""}
                    </span>
                  )}
                  {carbs && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-blue-500/20 bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-700 dark:text-blue-300">
                      <span className="font-semibold">Carbs</span>
                      <NumberTicker
                        value={Math.round(carbs.amount)}
                        className="text-xs font-semibold"
                        style={{ color: "inherit" }}
                      />
                      {carbs.unit ? ` ${carbs.unit}` : ""}
                    </span>
                  )}
                  {fat && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-700 dark:text-amber-300">
                      <span className="font-semibold">Fat</span>
                      <NumberTicker
                        value={Math.round(fat.amount)}
                        className="text-xs font-semibold"
                        style={{ color: "inherit" }}
                      />
                      {fat.unit ? ` ${fat.unit}` : ""}
                    </span>
                  )}
                </div>

                <div className="flex items-center">
                  <button
                    aria-label="Delete meal"
                    onClick={() => onDelete()}
                    className="inline-flex items-center justify-center rounded-full border border-rose-500/25 bg-rose-500/10 p-2 text-rose-600 transition-colors hover:bg-rose-500/20 dark:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </BlurFade>

          {/* Description */}
          <BlurFade delay={0.12} duration={0.35}>
            <div>
              <h3 className="mb-2 text-lg font-semibold text-foreground">
                About this meal
              </h3>
              <p
                className={`leading-relaxed text-muted-foreground ${expanded ? "" : "line-clamp-4"}`}
              >
                {stripHtml(meal.description)}
              </p>
              {stripHtml(meal.description).length > 240 && (
                <div className="mt-2">
                  <button
                    type="button"
                    className="text-sm font-medium text-primary hover:underline"
                    onClick={() => setExpanded((s) => !s)}
                  >
                    {expanded ? "Show less" : "Read more"}
                  </button>
                </div>
              )}
            </div>
          </BlurFade>

          {/* Action buttons are placed in the DialogFooter so they stay
        visible and don't get cropped by the scrollable content. */}
        </div>

        <DialogFooter className="relative mt-3">
          <div className="flex w-full flex-col gap-2.5 sm:flex-row">
            <Button
              variant="outline"
              className="flex-1 rounded-full border-orange-500/30 bg-orange-500/10 text-orange-700 hover:border-orange-500/40 hover:bg-orange-500/15 dark:text-orange-300"
              onClick={handleSwapClick}
            >
              <ArrowUpDown className="w-4 h-4 mr-2" />
              Swap Meal
            </Button>
            <Button
              variant="outline"
              className="flex-1 rounded-full border-rose-500/25 bg-rose-500/10 text-rose-700 hover:border-rose-500/35 hover:bg-rose-500/15 dark:text-rose-300"
            >
              <Heart className="w-4 h-4 mr-2" />
              Add to Favorites
            </Button>
            <Button
              className="flex-1 rounded-full"
              onClick={async () => {
                if (meal?.id) {
                  try {
                    // Warm cache by calling the API route
                    await fetch(`/api/recipes/${meal.id}`, { method: "GET" });
                  } catch {
                    // Ignore network errors, navigation will still proceed
                  }
                  // Navigate to recipe page
                  window.location.href = `/recipe/${meal.id}`;
                }
              }}
            >
              View Full Recipe
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
