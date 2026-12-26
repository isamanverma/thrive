"use client";

import { logger } from "@/lib/logger";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarPlus, Clock, Heart, Users, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";

interface RecipeDetails {
  id: number;
  title: string;
  image: string;
  readyInMinutes: number;
  servings: number;
  dishTypes: string[];
  nutrition: {
    nutrients: Array<{
      name: string;
      amount: number;
      unit: string;
    }>;
  };
  extendedIngredients: Array<{
    id: number;
    name: string;
    amount: number;
    unit: string;
    image: string;
    original: string;
  }>;
  analyzedInstructions: Array<{
    steps: Array<{
      number: number;
      step: string;
    }>;
  }>;
  summary: string;
  sourceUrl?: string;
  spoonacularSourceUrl?: string;
}

interface RecipeModalProps {
  recipeId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

export function RecipeModal({ recipeId, isOpen, onClose }: RecipeModalProps) {
  const [recipe, setRecipe] = useState<RecipeDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getIngredientImageUrl = (ingredient: {
    name: string;
    image?: string;
  }) => {
    if (ingredient.image) {
      if (ingredient.image.startsWith("http")) {
        return ingredient.image;
      }
      return `https://spoonacular.com/cdn/ingredients_100x100/${ingredient.image}`;
    }

    const cleanName =
      ingredient.name?.toLowerCase().replace(/[^a-z0-9]/g, "-") || "ingredient";
    return `https://spoonacular.com/cdn/ingredients_100x100/${cleanName}.jpg`;
  };

  useEffect(() => {
    if (!recipeId || !isOpen) return;

    const fetchRecipeDetails = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`/api/recipes/${recipeId}`);
        if (!response.ok) {
          throw new Error(`Failed to fetch recipe: ${response.statusText}`);
        }

        const data = await response.json();
        setRecipe(data);
      } catch (error) {
        logger.error("legacy", "Error fetching recipe:", error);
        setError(
          error instanceof Error ? error.message : "Failed to fetch recipe"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchRecipeDetails();
  }, [recipeId, isOpen]);

  const handleClose = useCallback(() => {
    setRecipe(null);
    setError(null);
    onClose();
  }, [onClose]);

  // Handle escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, handleClose]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  const getMealType = (dishTypes: string[]) => {
    if (dishTypes.some((type) => type.toLowerCase().includes("breakfast")))
      return "Breakfast";
    if (dishTypes.some((type) => type.toLowerCase().includes("lunch")))
      return "Lunch";
    if (dishTypes.some((type) => type.toLowerCase().includes("dinner")))
      return "Dinner";
    if (dishTypes.some((type) => type.toLowerCase().includes("snack")))
      return "Snack";
    return "Main Course";
  };

  const getNutrient = (name: string) => {
    return recipe?.nutrition?.nutrients?.find((n) => n.name === name);
  };

  const handleSaveToFavorites = async () => {
    logger.debug("legacy", "Save to favorites:", recipeId);
  };

  const handleAddToMealPlan = async () => {
    logger.debug("legacy", "Add to meal plan:", recipeId);
  };

  const calories = recipe ? getNutrient("Calories") : null;
  const protein = recipe ? getNutrient("Protein") : null;
  const carbs = recipe ? getNutrient("Carbohydrates") : null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-40 bg-black/50"
            onClick={handleClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{
              duration: 0.3,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={
                recipe?.title
                  ? `${recipe.title} recipe details`
                  : "Recipe details"
              }
              className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-border bg-card text-foreground"
            >
              {loading ? (
                <RecipeModalSkeleton onClose={handleClose} />
              ) : error || !recipe ? (
                <div className="p-8 text-center">
                  <h2 className="mb-4 text-2xl font-bold text-foreground">
                    Recipe Not Found
                  </h2>
                  <p className="mb-6 text-muted-foreground">
                    {error || "The recipe you're looking for doesn't exist."}
                  </p>
                  <Button onClick={handleClose} variant="outline">
                    Close
                  </Button>
                </div>
              ) : (
                <div className="flex min-h-0 flex-1 flex-col">
                  {/* Header with image and title - Fixed */}
                  <div className="relative flex-shrink-0">
                    <div className="relative aspect-[2/1] overflow-hidden">
                      <Image
                        src={recipe.image}
                        alt={recipe.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src =
                            "https://via.placeholder.com/800x400?text=Recipe+Image";
                        }}
                      />

                      {/* Close button in top right */}
                      <button
                        onClick={handleClose}
                        aria-label="Close recipe details"
                        className="absolute right-4 top-4 rounded-full border border-border bg-background/90 p-2 text-foreground transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </div>

                    {/* Title and meta */}
                    <div className="border-b border-border px-6 py-4">
                      <h1 className="mb-2 text-2xl font-bold text-foreground sm:text-3xl">
                        {recipe.title}
                      </h1>
                      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          <span className="text-sm">
                            {recipe.readyInMinutes} min
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4" />
                          <span className="text-sm">
                            {recipe.servings} servings
                          </span>
                        </div>
                        <span className="rounded-full bg-primary px-3 py-1 text-sm font-medium text-primary-foreground">
                          {getMealType(recipe.dishTypes)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Content - Scrollable */}
                  <div className="min-h-0 flex-1 overflow-y-auto p-6">
                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                      {/* Main Content */}
                      <div className="space-y-8 lg:col-span-2">
                        {/* Nutrition Info */}
                        {(calories || protein || carbs) && (
                          <section>
                            <h3 className="mb-4 text-lg font-semibold text-foreground">
                              Nutrition Information
                            </h3>
                            <div className="grid grid-cols-3 divide-x divide-border">
                              {calories && (
                                <div className="px-2 text-center">
                                  <div className="text-2xl font-bold text-primary">
                                    {Math.round(calories.amount)}
                                  </div>
                                  <div className="mt-1 text-xs font-medium text-muted-foreground">
                                    Calories
                                  </div>
                                </div>
                              )}
                              {protein && (
                                <div className="px-2 text-center">
                                  <div className="text-2xl font-bold text-primary">
                                    {Math.round(protein.amount)}g
                                  </div>
                                  <div className="mt-1 text-xs font-medium text-muted-foreground">
                                    Protein
                                  </div>
                                </div>
                              )}
                              {carbs && (
                                <div className="px-2 text-center">
                                  <div className="text-2xl font-bold text-primary">
                                    {Math.round(carbs.amount)}g
                                  </div>
                                  <div className="mt-1 text-xs font-medium text-muted-foreground">
                                    Carbs
                                  </div>
                                </div>
                              )}
                            </div>
                          </section>
                        )}

                        {/* Summary */}
                        {recipe.summary && (
                          <section className="border-t border-border pt-6">
                            <h3 className="mb-4 text-lg font-semibold text-foreground">
                              Description
                            </h3>
                            <div
                              className="space-y-3 text-sm leading-relaxed text-muted-foreground sm:text-base [&_a]:text-primary [&_a]:underline [&_p]:mb-3"
                              dangerouslySetInnerHTML={{
                                __html: recipe.summary,
                              }}
                            />
                          </section>
                        )}

                        {/* Instructions */}
                        {recipe.analyzedInstructions &&
                          recipe.analyzedInstructions.length > 0 && (
                            <section className="border-t border-border pt-6">
                              <h3 className="mb-4 text-lg font-semibold text-foreground">
                                Instructions
                              </h3>
                              <div className="divide-y divide-border">
                                {recipe.analyzedInstructions[0].steps.map(
                                  (step) => (
                                    <div
                                      key={step.number}
                                      className="flex gap-4 py-4"
                                    >
                                      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                                        {step.number}
                                      </div>
                                      <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                                        {step.step}
                                      </p>
                                    </div>
                                  )
                                )}
                              </div>
                            </section>
                          )}
                      </div>

                      {/* Sidebar */}
                      <div className="space-y-8 lg:border-l lg:border-border lg:pl-6">
                        {/* Action Buttons */}
                        <div className="space-y-3">
                          <Button
                            onClick={handleSaveToFavorites}
                            className="h-10 w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary/90"
                          >
                            <Heart className="mr-2 h-4 w-4" />
                            Save to Favorites
                          </Button>
                          <Button
                            onClick={handleAddToMealPlan}
                            variant="outline"
                            className="h-10 w-full rounded-xl"
                          >
                            <CalendarPlus className="mr-2 h-4 w-4" />
                            Add to Meal Plan
                          </Button>
                        </div>

                        {/* Ingredients */}
                        {recipe.extendedIngredients &&
                          recipe.extendedIngredients.length > 0 && (
                            <section>
                              <h3 className="mb-2 text-lg font-semibold text-foreground">
                                Ingredients
                              </h3>
                              <div className="divide-y divide-border">
                                {recipe.extendedIngredients.map(
                                  (ingredient) => (
                                    <div
                                      key={ingredient.id}
                                      className="flex items-center gap-3 py-2.5"
                                    >
                                      <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg bg-muted">
                                        <Image
                                          src={getIngredientImageUrl(
                                            ingredient
                                          )}
                                          alt={ingredient.name}
                                          width={24}
                                          height={24}
                                          className="object-cover"
                                          onError={(e) => {
                                            const target =
                                              e.target as HTMLImageElement;
                                            if (
                                              !target.src.includes(
                                                "placeholder"
                                              )
                                            ) {
                                              const altName =
                                                ingredient.name
                                                  ?.toLowerCase()
                                                  .replace(/\s+/g, "-")
                                                  .replace(/[^a-z0-9-]/g, "") ||
                                                "ingredient";
                                              target.src = `https://spoonacular.com/cdn/ingredients_100x100/${altName}.png`;

                                              target.onerror = () => {
                                                target.src =
                                                  "https://via.placeholder.com/32x32/f3f4f6/9ca3af?text=🥘";
                                              };
                                            }
                                          }}
                                        />
                                      </div>
                                      <div className="flex-1">
                                        <div className="text-sm font-medium text-foreground">
                                          {ingredient.name}
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                          {ingredient.amount} {ingredient.unit}
                                        </div>
                                      </div>
                                    </div>
                                  )
                                )}
                              </div>
                            </section>
                          )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function RecipeModalSkeleton({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Header Skeleton - Fixed */}
      <div className="relative flex-shrink-0">
        <div className="relative aspect-[2/1] overflow-hidden bg-muted">
          <Skeleton className="h-full w-full rounded-none" />
          <button
            onClick={onClose}
            aria-label="Close recipe details"
            className="absolute right-4 top-4 rounded-full border border-border bg-background/90 p-2 text-foreground transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="space-y-3 border-b border-border px-6 py-4">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      </div>

      {/* Content Skeleton - Scrollable */}
      <div className="min-h-0 flex-1 overflow-y-auto p-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-8 lg:col-span-2">
            {[...Array(3)].map((_, i) => (
              <div key={i}>
                <Skeleton className="mb-4 h-6 w-48" />
                <div className="space-y-2.5">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </div>
            ))}
          </div>
          <div className="space-y-8 lg:border-l lg:border-border lg:pl-6">
            <div className="space-y-3">
              <Skeleton className="h-10 w-full rounded-xl" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
            <div>
              <Skeleton className="mb-4 h-6 w-32" />
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full rounded-lg" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
