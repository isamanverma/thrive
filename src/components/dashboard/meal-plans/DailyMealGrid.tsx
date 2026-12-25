import type { MealEntryView, MealTypeCapitalized } from "./types";

import { Coffee, UtensilsCrossed, Cookie, Utensils, Plus } from "lucide-react";
import React from "react";
import { MealItem } from "./MealItem";
import { cn } from "@/lib/utils";

interface DailyMealGridProps {
  entries: MealEntryView[];
  onAddEntry: (mealType: MealTypeCapitalized) => void;
  onEditEntry: (entry: MealEntryView) => void;
  onToggleEntry: (entry: MealEntryView) => void;
  onDeleteEntry: (entry: MealEntryView) => void;
  busyEntryId?: string | null;
}

const mealTypes: MealTypeCapitalized[] = [
  "Breakfast",
  "Lunch",
  "Snack",
  "Dinner",
];

const mealTypeConfig: Record<
  MealTypeCapitalized,
  { dot: string; label: string; hoverBg: string; icon: React.ElementType }
> = {
  Breakfast: {
    dot: "bg-orange-400",
    label: "text-orange-600 dark:text-orange-400",
    hoverBg: "hover:bg-orange-500/5",
    icon: Coffee,
  },
  Lunch: {
    dot: "bg-blue-400",
    label: "text-blue-600 dark:text-blue-400",
    hoverBg: "hover:bg-blue-500/5",
    icon: UtensilsCrossed,
  },
  Snack: {
    dot: "bg-amber-400",
    label: "text-amber-600 dark:text-amber-400",
    hoverBg: "hover:bg-amber-500/5",
    icon: Cookie,
  },
  Dinner: {
    dot: "bg-rose-400",
    label: "text-rose-600 dark:text-rose-400",
    hoverBg: "hover:bg-rose-500/5",
    icon: Utensils,
  },
};

function sumMacros(entries: MealEntryView[]) {
  return entries.reduce(
    (acc, entry) => ({
      calories: acc.calories + entry.macros.calories,
      protein: acc.protein + entry.macros.protein,
      carbs: acc.carbs + entry.macros.carbs,
      fat: acc.fat + entry.macros.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );
}

export function DailyMealGrid({
  entries,
  onAddEntry,
  onEditEntry,
  onToggleEntry,
  onDeleteEntry,
  busyEntryId,
}: DailyMealGridProps) {
  const entriesByType = (type: MealTypeCapitalized) =>
    entries
      .filter((entry) => entry.slot === type.toLowerCase())
      .sort((a, b) => a.timestamp.localeCompare(b.timestamp));

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="relative">
        <div className="absolute left-[13px] top-4 bottom-4 w-px bg-border/80" />
        <div className="space-y-3">
          {mealTypes.map((type, index) => {
            const typeEntries = entriesByType(type);
            const config = mealTypeConfig[type];
            const macros = sumMacros(typeEntries);

            return (
              <div key={type} className="relative">
                {typeEntries.length === 0 ? (
                  <button
                    type="button"
                    onClick={() => onAddEntry(type)}
                    className={cn(
                      "relative flex items-center gap-2 w-full py-4 px-3 rounded-lg transition-colors cursor-pointer",
                      config.hoverBg,
                      "border border-dashed border-border/40",
                    )}
                  >
                    <span
                      className={cn(
                        "h-3 w-3 rounded-full shrink-0 border-2 border-dashed",
                        type === "Breakfast" && "border-orange-400/50",
                        type === "Lunch" && "border-blue-400/50",
                        type === "Snack" && "border-amber-400/50",
                        type === "Dinner" && "border-rose-400/50",
                      )}
                    />
                    <span className="text-[13px] text-muted-foreground">
                      {type}
                    </span>
                    <Plus className="ml-1 h-3 w-3 text-muted-foreground/40" />
                    <span className="text-[12px] text-muted-foreground/60">
                      Add meal
                    </span>
                  </button>
                ) : (
                  <div>
                    <button
                      type="button"
                      onClick={() => onAddEntry(type)}
                      className={cn(
                        "flex items-center gap-3 w-full py-4 px-3 rounded-lg transition-colors cursor-pointer group text-left",
                        config.hoverBg,
                      )}
                    >
                      <span
                        className={cn(
                          "h-3 w-3 rounded-full shrink-0 border-2 border-background",
                          config.dot,
                        )}
                      />
                      <div className="flex flex-col items-start">
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "text-[14px] font-semibold",
                              config.label,
                            )}
                          >
                            {type}
                          </span>
                          <span className="text-[12px] text-muted-foreground">
                            {typeEntries.length}{" "}
                            {typeEntries.length === 1 ? "entry" : "entries"}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 mt-0.5 text-[11px] text-muted-foreground">
                          <span>{macros.calories} kcal</span>
                          <span className="text-foreground/30">|</span>
                          <span>P: {macros.protein}g</span>
                          <span>C: {macros.carbs}g</span>
                          <span>F: {macros.fat}g</span>
                        </div>
                      </div>
                      <Plus className="ml-auto h-4 w-4 text-muted-foreground/40 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                    <div className="pl-5 pb-1 space-y-0.5">
                      {typeEntries.map((entry) => (
                        <MealItem
                          key={entry.id}
                          entry={entry}
                          busy={busyEntryId === entry.id}
                          onEdit={onEditEntry}
                          onToggle={onToggleEntry}
                          onDelete={onDeleteEntry}
                        />
                      ))}
                    </div>
                  </div>
                )}
                {index < mealTypes.length - 1 && (
                  <div className="ml-4 border-b border-border/20" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
