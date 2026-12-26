"use client";

import { useState } from "react";
import Image from "next/image";
import { Heart, CalendarPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface RecipeDetailsHeaderProps {
  recipe: {
    id: number;
    title: string;
    image: string;
    readyInMinutes: number;
    servings: number;
    dishTypes: string[];
    cuisines?: string[];
    diets?: string[];
    nutrition: {
      nutrients: Array<{
        name: string;
        amount: number;
        unit: string;
      }>;
    };
    summary: string;
  };
}

export function RecipeDetailsHeader({ recipe }: RecipeDetailsHeaderProps) {
  const [isSaved, setIsSaved] = useState(false);

  const handleSaveToFavorites = () => {
    setIsSaved(!isSaved);
    // TODO: Implement save functionality
  };

  const handleAddToMealPlan = () => {
    // TODO: Implement add to meal plan functionality
  };

  const getNutrient = (name: string) => {
    return recipe?.nutrition?.nutrients?.find((n) => n.name === name);
  };

  const calories = getNutrient("Calories");
  const protein = getNutrient("Protein");
  const carbs = getNutrient("Carbohydrates");

  const mealType =
    recipe.dishTypes && recipe.dishTypes.length > 0
      ? recipe.dishTypes[0].charAt(0).toUpperCase() +
        recipe.dishTypes[0].slice(1)
      : "Lunch/Dinner";

  const sanitizedSummary = recipe.summary
    ? recipe.summary.replace(/<\/?[^>]+(>|$)/g, "").substring(0, 200) + "..."
    : "A refreshing and healthy recipe perfect for a light lunch or side dish.";

  const caloriesValue = calories ? Math.round(calories.amount) : 350;
  const proteinValue = protein ? Math.round(protein.amount) : 15;
  const carbsValue = carbs ? Math.round(carbs.amount) : 45;

  return (
    <div>
      <h2 className="mb-2 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
        {recipe.title}
      </h2>
      <p className="mb-6 text-base leading-relaxed text-muted-foreground sm:text-lg">
        {sanitizedSummary}
      </p>

      <div className="mb-8 overflow-hidden rounded-2xl">
        <Image
          alt={recipe.title}
          className="h-auto w-full object-cover"
          src={recipe.image}
          width={600}
          height={400}
          priority
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src =
              "https://images.unsplash.com/photo-1495195134817-aeb325a55b65?q=80&w=1776&auto=format&fit=crop&ixlib=rb-4.0.3";
          }}
        />
      </div>

      <div className="mb-6 grid grid-cols-2 gap-y-5 border-y border-border py-5 sm:grid-cols-4 sm:divide-x sm:divide-border">
        <div className="px-2 text-center">
          <span className="block text-xs font-medium text-muted-foreground">
            Meal Type
          </span>
          <p className="mt-1 text-sm font-bold text-primary">{mealType}</p>
        </div>
        <div className="px-2 text-center">
          <span className="block text-xs font-medium text-muted-foreground">
            Calories
          </span>
          <p className="mt-1 text-lg font-bold text-foreground">
            {caloriesValue}{" "}
            <span className="text-xs font-medium text-muted-foreground">
              kcal
            </span>
          </p>
        </div>
        <div className="px-2 text-center">
          <span className="block text-xs font-medium text-muted-foreground">
            Protein
          </span>
          <p className="mt-1 text-lg font-bold text-foreground">
            {proteinValue}g
          </p>
        </div>
        <div className="px-2 text-center">
          <span className="block text-xs font-medium text-muted-foreground">
            Carbs
          </span>
          <p className="mt-1 text-lg font-bold text-foreground">{carbsValue}g</p>
        </div>
      </div>

      <div>
        <h3 className="mb-4 text-xl font-bold text-foreground sm:text-2xl">
          Actions
        </h3>
        <div className="space-y-3">
          <Button
            onClick={handleSaveToFavorites}
            aria-pressed={isSaved}
            className={cn(
              "flex h-11 w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-base font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              isSaved
                ? "bg-primary/90 text-primary-foreground hover:bg-primary"
                : "bg-primary text-primary-foreground hover:bg-primary/90"
            )}
          >
            <Heart
              className={cn("h-5 w-5", isSaved && "fill-current")}
              aria-hidden="true"
            />
            Save to Favorites
          </Button>
          <Button
            onClick={handleAddToMealPlan}
            variant="outline"
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border-border bg-background px-5 py-3 text-base font-semibold text-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <CalendarPlus className="h-5 w-5" aria-hidden="true" />
            Add to Meal Plan
          </Button>
        </div>
      </div>
    </div>
  );
}
