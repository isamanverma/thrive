import type { MealEntryView, MealTypeCapitalized } from "./types";
import { Check, Flame } from "lucide-react";
import React from "react";

interface MealSlotCardProps {
  entries: MealEntryView[];
  mealType: MealTypeCapitalized;
  onClick: () => void;
  isSquare?: boolean;
}

const mealTypeAccents: Record<
  MealTypeCapitalized,
  { dot: string; badge: string; border: string }
> = {
  Breakfast: {
    dot: "bg-orange-400",
    badge: "text-orange-600",
    border: "border-orange-500/20",
  },
  Lunch: {
    dot: "bg-blue-400",
    badge: "text-blue-600",
    border: "border-blue-500/20",
  },
  Snack: {
    dot: "bg-amber-400",
    badge: "text-amber-600",
    border: "border-amber-500/20",
  },
  Dinner: {
    dot: "bg-red-400",
    badge: "text-red-600",
    border: "border-red-500/20",
  },
};

function MealSlotCardInner({
  entries,
  mealType,
  onClick,
  isSquare,
}: MealSlotCardProps) {
  const accents = mealTypeAccents[mealType];
  const totalCalories = entries.reduce(
    (sum, entry) => sum + entry.macros.calories,
    0,
  );
  const visibleEntries = entries.slice(0, 3);
  const remaining = entries.length - visibleEntries.length;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full rounded-xl cursor-pointer transition-colors hover:bg-muted/50 text-left self-stretch ${
        isSquare
          ? `border-2 border-dashed ${accents.border} bg-card p-2.5 h-full min-h-0 w-full overflow-hidden flex flex-col justify-between`
          : "border border-border/50 bg-card p-2.5"
      }`}
    >
      <div className="flex flex-col gap-0.5 overflow-hidden min-h-0">
        {visibleEntries.map((entry) => (
          <div key={entry.id} className="flex items-center gap-1.5">
            {entry.completed ? (
              <Check className={`w-3 h-3 flex-shrink-0 ${accents.badge}`} />
            ) : (
              <div
                className={`w-1.5 h-1.5 rounded-full ${accents.dot} flex-shrink-0`}
              />
            )}
            <span
              className={`text-[10px] truncate leading-snug ${
                entry.completed
                  ? "text-muted-foreground line-through"
                  : "text-foreground"
              }`}
            >
              {entry.title}
            </span>
          </div>
        ))}
        {remaining > 0 && (
          <span className="text-[9px] text-muted-foreground">
            +{remaining} more
          </span>
        )}
      </div>
      <div className="flex items-center gap-1 pt-1 mt-auto border-t border-border/30">
        <Flame className={`w-3 h-3 ${accents.badge}`} />
        <span className={`text-[10px] font-semibold ${accents.badge}`}>
          {totalCalories}
        </span>
        <span className="text-[9px] text-muted-foreground">kcal</span>
      </div>
    </button>
  );
}

export const MealSlotCard = React.memo(MealSlotCardInner);
