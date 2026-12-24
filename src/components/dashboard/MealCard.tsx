"use client";

import { Bookmark, Check, Repeat, Award } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

export interface Meal {
  id: string;
  name: string;
  type: "Breakfast" | "Lunch" | "Dinner" | "Snack";
  image: string;
  completed?: boolean;
  spoonacularId?: number;
}

interface MealCardProps {
  meal: Meal;
  onToggleComplete?: (id: string) => void;
  onRepeat?: (id: string) => void;
  onSave?: (id: string) => void;
}

const mealTypeAccents = {
  Breakfast: {
    bg: "bg-orange-500/8",
    border: "border-orange-500/20",
    accent: "text-orange-600 dark:text-orange-400",
    badge:
      "bg-orange-500/10 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300",
  },
  Lunch: {
    bg: "bg-blue-500/8",
    border: "border-blue-500/20",
    accent: "text-blue-600 dark:text-blue-400",
    badge:
      "bg-blue-500/10 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
  },
  Dinner: {
    bg: "bg-red-500/8",
    border: "border-red-500/20",
    accent: "text-red-600 dark:text-red-400",
    badge: "bg-red-500/10 text-red-700 dark:bg-red-500/15 dark:text-red-300",
  },
  Snack: {
    bg: "bg-amber-500/8",
    border: "border-amber-500/20",
    accent: "text-amber-600 dark:text-amber-400",
    badge:
      "bg-amber-500/10 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  },
};

export function MealCard({
  meal,
  onToggleComplete,
  onRepeat,
  onSave,
}: MealCardProps) {
  const router = useRouter();
  const [isHovered, setIsHovered] = useState(false);
  const accents = mealTypeAccents[meal.type];

  const handleMealClick = () => {
    if (meal.spoonacularId) {
      router.push(`/recipe/${meal.spoonacularId}`);
    }
  };

  const isClickable = !!meal.spoonacularId;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`group relative flex items-center gap-4 rounded-xl border transition-all duration-400 overflow-visible ${
        meal.completed
          ? `${accents.bg} ${accents.border} opacity-85 py-3 px-4`
          : `bg-card border-border hover:${accents.border} hover:${accents.bg} p-4`
      } ${isClickable ? "cursor-pointer" : ""}`}
      onClick={handleMealClick}
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={(e) => {
        if (isClickable && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          handleMealClick();
        }
      }}
    >
      {/* Meal Image with completion overlay */}
      <div className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 shadow-sm">
        <Image
          src={meal.image}
          alt={meal.name}
          fill
          sizes="56px"
          className={`object-cover transition-all duration-500 ${meal.completed ? "brightness-90 saturate-75" : ""}`}
        />

        {/* Completion badge overlay */}
        <AnimatePresence>
          {meal.completed && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 25 }}
              className="absolute inset-0 bg-emerald-500/20 backdrop-blur-sm flex items-center justify-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1, type: "spring" }}
                className="w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg"
              >
                <Check className="w-4 h-4" strokeWidth={3} />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Content area */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h4
            className={`font-semibold truncate text-base transition-all duration-300 ${meal.completed ? "line-through opacity-60" : ""}`}
          >
            {meal.name}
          </h4>
        </div>

        <Badge
          variant="secondary"
          className={`mt-1.5 border-0 ${accents.badge}`}
        >
          {meal.type}
        </Badge>
      </div>

      {/* Action buttons */}
      <div
        className="flex items-center gap-1 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <motion.div whileTap={{ scale: 0.9 }}>
          <Button
            variant="ghost"
            size="icon"
            className={`h-9 w-9 rounded-full transition-all duration-200 ${
              meal.completed
                ? "bg-emerald-500/12 text-emerald-600 hover:bg-emerald-500/20 dark:text-emerald-400"
                : "hover:bg-muted"
            }`}
            onClick={() => onToggleComplete?.(meal.id)}
            aria-label={
              meal.completed ? "Mark meal incomplete" : "Mark meal complete"
            }
          >
            <Check className="h-4.5 w-4.5" />
          </Button>
        </motion.div>

        <motion.div
          whileTap={{ scale: 0.9 }}
          animate={{
            opacity: isHovered || meal.completed ? 1 : 0.6,
            x: isHovered || meal.completed ? 0 : 8,
          }}
          transition={{ duration: 0.2 }}
        >
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 rounded-full hover:bg-muted"
            onClick={() => onRepeat?.(meal.id)}
            aria-label="Repeat meal"
          >
            <Repeat className="h-4.5 w-4.5" />
          </Button>
        </motion.div>

        <motion.div
          whileTap={{ scale: 0.9 }}
          animate={{
            opacity: isHovered || meal.completed ? 1 : 0.4,
            x: isHovered || meal.completed ? 0 : 16,
          }}
          transition={{ duration: 0.2, delay: 0.05 }}
        >
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 rounded-full hover:bg-muted"
            onClick={() => onSave?.(meal.id)}
            aria-label="Save meal"
          >
            <Bookmark className="h-4.5 w-4.5" />
          </Button>
        </motion.div>
      </div>
    </motion.div>
  );
}
