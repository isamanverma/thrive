"use client";

import { Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { CalorieRing } from "./CalorieRing";

interface DailyProgressPanelProps {
  caloriesConsumed: number;
  caloriesTarget: number;
  meals: {
    type: "Breakfast" | "Lunch" | "Dinner" | "Snack";
    completed: boolean;
  }[];
  exerciseDuration: number;
  exerciseCompleted: number;
  exerciseTotal: number;
}

const mealTypeOrder = ["Breakfast", "Lunch", "Dinner", "Snack"];

export function DailyProgressPanel({
  caloriesConsumed,
  caloriesTarget,
  meals,
  exerciseDuration,
  exerciseCompleted,
  exerciseTotal,
}: DailyProgressPanelProps) {
  const completedMeals = meals.filter((m) => m.completed).length;
  const totalMeals = meals.length;
  const exerciseProgress =
    exerciseTotal > 0 ? (exerciseCompleted / exerciseTotal) * 100 : 0;

  // Group meals by type for per-slot progress tracking
  const mealsByType = mealTypeOrder.reduce(
    (acc, type) => {
      const typeMeals = meals.filter((m) => m.type === type);
      acc[type] = {
        total: typeMeals.length,
        completed: typeMeals.filter((m) => m.completed).length,
      };
      return acc;
    },
    {} as Record<string, { total: number; completed: number }>,
  );

  return (
    <div className="border-t border-b py-6">
      <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x">
        {/* Calories */}
        <div className="flex items-center gap-6 px-4 py-3 md:py-0">
          <CalorieRing consumed={caloriesConsumed} target={caloriesTarget} />
          <div className="flex flex-col">
            <span className="text-sm text-muted-foreground">Calories</span>
            <span className="text-xs text-muted-foreground mt-1">kcal</span>
          </div>
        </div>

        {/* Meals */}
        <div className="flex flex-col gap-3 px-4 py-3 md:py-0">
          <div>
            <span className="text-sm text-muted-foreground">Meals</span>
            <p className="text-lg font-semibold tabular-nums">
              {completedMeals} of {totalMeals} completed
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {mealTypeOrder.map((type, index) => {
              const slot = mealsByType[type];
              if (slot.total === 0) return null;

              const allCompleted = slot.completed === slot.total;
              const partiallyCompleted =
                slot.completed > 0 && slot.completed < slot.total;

              return (
                <motion.div
                  key={type}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: index * 0.06, duration: 0.25 }}
                  className={`
                    relative flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-300 cursor-default
                    ${
                      allCompleted
                        ? "bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 border border-emerald-500/20"
                        : partiallyCompleted
                          ? "bg-amber-500/10 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300 border border-amber-500/20"
                          : "bg-muted/60 text-muted-foreground border border-border/50 hover:bg-muted/80"
                    }
                  `}
                >
                  <AnimatePresence mode="popLayout">
                    {allCompleted ? (
                      <motion.div
                        key="check"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{
                          type: "spring",
                          stiffness: 600,
                          damping: 20,
                        }}
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={3} />
                      </motion.div>
                    ) : (
                      <span className="tabular-nums min-w-[28px] text-center">
                        {slot.completed}/{slot.total}
                      </span>
                    )}
                  </AnimatePresence>
                  <span>{type}</span>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Exercise */}
        <div className="flex flex-col gap-3 px-4 py-3 md:py-0">
          <div>
            <span className="text-sm text-muted-foreground">Exercise</span>
            <p className="text-lg font-semibold tabular-nums">
              {exerciseCompleted} of {exerciseTotal} done
            </p>
          </div>
          <div className="space-y-1">
            <span className="text-xs text-muted-foreground">
              {exerciseDuration} min planned
            </span>
            <div className="w-full bg-amber-500/20 rounded-full h-1.5">
              <div
                className="bg-amber-500 h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(exerciseProgress, 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
