"use client";

import {
  ChefHat,
  ChevronLeft,
  ChevronRight,
  Search,
  SearchX,
  X,
} from "lucide-react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { useEffect, useMemo, useRef, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { BlurFade } from "@/components/magicui/blur-fade";
import { NumberTicker } from "@/components/magicui/number-ticker";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { MealPlanItem } from "./MealPlanCard";
import { Skeleton } from "@/components/ui/skeleton";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { getRecipes } from "@/lib/mealPlanClient";
import { logTelemetry } from "@/lib/telemetry";
import { useRouter } from "next/navigation";

interface MealSwapModalProps {
  isOpen: boolean;
  onClose: () => void;
  mealType: string;
  onMealSelect: (meal: MealPlanItem) => void;
  isLoading?: boolean;
}

/**
 * Spoonacular search result shape (partial)
 */
interface SpoonacularSearchResult {
  id: number;
  title: string;
  image?: string;
  summary?: string;
  nutrition?: unknown;
}

interface ExtendedIngredient {
  original?: string;
  name?: string;
}

const getMealTypeStyles = (mealType: string) => {
  const styles = {
    Breakfast:
      "bg-orange-500/10 text-orange-700 border-orange-500/20 hover:bg-orange-500/15 dark:text-orange-300 dark:hover:bg-orange-500/20",
    Lunch:
      "bg-blue-500/10 text-blue-700 border-blue-500/20 hover:bg-blue-500/15 dark:text-blue-300 dark:hover:bg-blue-500/20",
    Snack:
      "bg-amber-500/10 text-amber-700 border-amber-500/20 hover:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/20",
    Dinner:
      "bg-red-500/10 text-red-700 border-red-500/20 hover:bg-red-500/15 dark:text-red-300 dark:hover:bg-red-500/20",
  };
  return styles[mealType as keyof typeof styles] || styles.Lunch;
};

// Fallback ingredient generator used only when we cannot fetch from API/DB
const generateIngredients = (mealName: string): string[] => {
  const generic = [
    "Fresh ingredients",
    "Quality proteins",
    "Healthy fats",
    "Complex carbs",
  ];
  return mealName ? [mealName, ...generic.slice(0, 3)] : generic;
};

interface RecipeResultCardProps {
  meal: MealPlanItem;
  index: number;
  role: "listitem" | "gridcell";
  isHovered: boolean;
  ingredients: string[] | undefined;
  onSelect: () => void;
  onHoverStart: () => void;
  onHoverEnd: () => void;
  onView: (e: React.MouseEvent) => void;
}

function RecipeResultCard({
  meal,
  index,
  role,
  isHovered,
  ingredients,
  onSelect,
  onHoverStart,
  onHoverEnd,
  onView,
}: RecipeResultCardProps) {
  return (
    <BlurFade delay={index * 0.05} inView className="h-full">
      <div
        role={role}
        tabIndex={0}
        onClick={onSelect}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelect();
          }
        }}
        onMouseEnter={onHoverStart}
        onMouseLeave={onHoverEnd}
        aria-label={`Select ${meal.name}, ${meal.calories} calories`}
        className="group mx-auto h-full w-full max-w-[320px] cursor-pointer rounded-3xl border border-border bg-card transition-colors duration-200 hover:border-primary/40"
      >
        <div className="flex h-full flex-col">
          <div className="relative h-48 w-full overflow-hidden rounded-t-3xl">
            <Image
              src={meal.image || "/placeholder.svg"}
              alt={meal.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute right-2 top-2 z-20 opacity-0 transition-opacity duration-200 focus-within:opacity-100 group-hover:opacity-100">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 rounded-full border border-white/15 bg-black/45 px-3 text-white backdrop-blur-md hover:bg-black/65 hover:text-white"
                onClick={onView}
              >
                View
              </Button>
            </div>

            {isHovered && (
              <div className="absolute inset-0 z-10 flex flex-col justify-center bg-black/80 p-4">
                <h4 className="mb-2 text-sm font-semibold text-white">
                  Ingredients
                </h4>
                <div className="max-h-32 space-y-1 overflow-y-auto">
                  {(ingredients || generateIngredients(meal.name)).map(
                    (ingredient, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 text-xs text-white/90"
                      >
                        <div className="size-1 flex-shrink-0 rounded-full bg-emerald-400" />
                        <span>{ingredient}</span>
                      </div>
                    ),
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-1 flex-col p-4">
            <div className="flex-1">
              <h3 className="mb-1.5 line-clamp-2 text-base font-semibold transition-colors group-hover:text-primary">
                {meal.name}
              </h3>
              <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">
                {meal.description}
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-border pt-3">
              <span className="text-xs font-medium text-muted-foreground">
                Calories
              </span>
              <div className="flex items-baseline gap-1">
                {typeof meal.calories === "number" && meal.calories > 0 ? (
                  <NumberTicker
                    value={meal.calories}
                    className="text-sm font-bold"
                  />
                ) : (
                  <span className="text-sm font-bold text-foreground">
                    {meal.calories ?? "—"}
                  </span>
                )}
                <span className="text-xs text-muted-foreground">kcal</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </BlurFade>
  );
}

export function MealSwapModal({
  isOpen,
  onClose,
  mealType,
  onMealSelect,
  isLoading = false,
}: MealSwapModalProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [hoveredMeal, setHoveredMeal] = useState<number | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Search / pagination state
  const [searchResults, setSearchResults] = useState<SpoonacularSearchResult[]>(
    [],
  );
  const [totalResults, setTotalResults] = useState(0);
  const [page, setPage] = useState(0);
  const pageSize = 10; // default page size
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  // Cache of fetched ingredients keyed by meal id
  const [ingredientsMap, setIngredientsMap] = useState<
    Record<number, Array<string>>
  >({});

  // Local meals fetched from database (prefer user's saved/cached recipes)
  const [localMeals, setLocalMeals] = useState<MealPlanItem[]>([]);

  // When the drawer opens (and when page changes), load DB-sourced meals
  // using the centralized client helper getRecipes (server merges external+db).
  // When no query is present we show DB recipes immediately for responsiveness.
  useEffect(() => {
    if (!isOpen) return;
    if (searchQuery.trim()) return; // search has priority

    let cancelled = false;

    const fetchLocalMeals = async (currentPage = 0) => {
      try {
        const { results = [] } = await getRecipes(
          undefined,
          currentPage,
          pageSize,
        );
        // Server returns merged results; pick DB-backed recipes for the "Database Recipes" list
        const dbResults = (results || []).filter((r) => r.source === "db");
        const mapped: MealPlanItem[] = dbResults.map((r) => {
          const sourceId = r.sourceId ?? r.id;
          const calories =
            r.nutrition &&
            typeof r.nutrition === "object" &&
            (r.nutrition as { calories?: unknown }).calories
              ? Number((r.nutrition as { calories?: unknown }).calories)
              : undefined;
          return {
            id: Number(sourceId) || 0,
            name: r.title || `Recipe ${sourceId}`,
            image: r.image || "/placeholder.svg",
            description: (r.summary as string) || "",
            calories,
            nutrition: r.nutrition as Record<string, unknown> | undefined,
          } as MealPlanItem;
        });

        if (!cancelled) {
          setLocalMeals(mapped);
          setTotalResults(mapped.length);
        }
      } catch (err) {
        if (!cancelled) {
          logTelemetry("local_meals_fetch_error", {
            message: err instanceof Error ? err.message : String(err),
          });
          setLocalMeals([]);
        }
      }
    };

    fetchLocalMeals(page);
    return () => {
      cancelled = true;
    };
  }, [isOpen, searchQuery, page]);

  // Debounced search effect (uses server-side merged external+DB results).
  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setSearchResults([]);
      setTotalResults(0);
      setPage(0);
      setSearchError(null);
      return;
    }

    let cancelled = false;

    const fetchPage = async (currentPage = 0) => {
      setIsSearching(true);
      setSearchError(null);
      try {
        // Quick DB-local filtering first
        const filteredDbMeals = localMeals.filter(
          (meal) =>
            (meal.name || "").toLowerCase().includes(q.toLowerCase()) ||
            ((meal.description || "") as string)
              .toLowerCase()
              .includes(q.toLowerCase()),
        );

        // If DB has enough matches, avoid external call for responsiveness
        if (filteredDbMeals.length >= 5) {
          if (!cancelled) {
            // Map to SpoonacularSearchResult-like shape expected by UI
            const mapped = filteredDbMeals.map((m) => ({
              id: Number(m.id),
              title: m.name,
              image: m.image,
              summary: m.description,
              nutrition: m.nutrition
                ? { nutrients: [{ name: "Calories", amount: m.calories || 0 }] }
                : undefined,
              readyInMinutes: undefined,
              servings: undefined,
            }));
            setSearchResults(mapped);
            setTotalResults(filteredDbMeals.length);
            setIsSearching(false);
          }
          return;
        }

        const resp = await getRecipes(q, currentPage, pageSize);
        if (!resp || !resp.results) {
          setSearchResults([]);
          setTotalResults(0);
          return;
        }

        // Server returns external-first merged results; map to local searchResult shape
        const mappedResults = resp.results.map((r) => ({
          id: Number(r.sourceId ?? r.id),
          title: r.title,
          image: r.image,
          summary: r.summary,
          nutrition: r.nutrition,
          readyInMinutes: r.readyInMinutes,
          servings: r.servings,
          // keep additional fields if needed
        }));

        if (cancelled) return;
        setSearchResults(mappedResults);
        // Server does not currently return totalResults in merged endpoint; approximate
        setTotalResults(mappedResults.length);
      } catch (err) {
        logTelemetry("search_exception", {
          message: err instanceof Error ? err.message : String(err),
        });
        setSearchError("Network error while searching. Please try again.");
        setSearchResults([]);
        setTotalResults(0);
      } finally {
        if (!cancelled) setIsSearching(false);
      }
    };

    const timer = setTimeout(() => fetchPage(page), 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      // No explicit abort controller needed for getRecipes wrapper
    };
  }, [searchQuery, page, localMeals, pageSize]);

  // Focus search input when drawer opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  // Helper to fetch detailed ingredients for a given meal id (tries recipe api)
  async function fetchIngredientsForMeal(mealId: number, mealName?: string) {
    if (!mealId) return;
    if (ingredientsMap[mealId]) return; // already fetched
    try {
      const res = await fetch(`/api/recipes/${mealId}`);
      if (!res.ok) {
        setIngredientsMap((prev) => ({
          ...prev,
          [mealId]: generateIngredients(mealName || ""),
        }));
        return;
      }
      const data = (await res.json()) as {
        extendedIngredients?: ExtendedIngredient[];
      };
      const ext = data.extendedIngredients || [];
      const ing = ext.length
        ? ext.map((i) => i.original || i.name || "")
        : generateIngredients(mealName || "");
      setIngredientsMap((prev) => ({ ...prev, [mealId]: ing }));
      logTelemetry("ingredient_fetch_success", {
        mealId,
        source: "recipes_api",
        count: ing.length,
      });
    } catch (err) {
      logTelemetry("ingredient_fetch_error", {
        mealId,
        message: (err as Error).message,
      });
      setIngredientsMap((prev) => ({
        ...prev,
        [mealId]: generateIngredients(mealName || ""),
      }));
    }
  }

  // Derived UI lists
  const isSearchActive = !!searchQuery.trim();
  const searchedMeals: MealPlanItem[] = useMemo(() => {
    if (isSearchActive) {
      return searchResults.map((r: SpoonacularSearchResult) => {
        const nut = r.nutrition as
          | { nutrients?: Array<{ name?: string; amount?: number }> }
          | undefined;
        const calories =
          nut?.nutrients?.find(
            (n: { name?: string; amount?: number }) =>
              (n?.name || "").toLowerCase() === "calories",
          )?.amount ?? undefined;
        return {
          id: Number(r.id),
          name: r.title,
          image: r.image,
          description: r.summary || "",
          calories,
        } as MealPlanItem;
      });
    }
    return [];
  }, [searchResults, isSearchActive]);

  // Filter local meals based on search query
  const filteredLocalMeals: MealPlanItem[] = useMemo(() => {
    const defaultMeals = localMeals && localMeals.length > 0 ? localMeals : [];
    if (!searchQuery.trim()) return defaultMeals;
    const q = searchQuery.toLowerCase();
    return defaultMeals.filter(
      (meal) =>
        (meal.name || "").toLowerCase().includes(q) ||
        ((meal.description || "") as string).toLowerCase().includes(q),
    );
  }, [localMeals, searchQuery]);

  // Simple keyboard handler kept for future use
  const _handleKeyDown = (event: React.KeyboardEvent, meal: MealPlanItem) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onMealSelect(meal);
    }
  };

  const handleViewRecipe = async (
    e: React.MouseEvent,
    meal: MealPlanItem,
  ) => {
    e.stopPropagation();
    const returnTo =
      typeof window !== "undefined"
        ? window.location.pathname
        : "/dashboard/meal-plans";
    try {
      await fetch(`/api/recipes/${meal.id}`, {
        method: "GET",
      });
    } catch {
      // ignore
    }
    onClose();
    router.push(
      `/recipe/${meal.id}?returnTo=${encodeURIComponent(returnTo)}`,
    );
  };

  return (
    <Drawer
      open={isOpen}
      onOpenChange={(open: boolean) => {
        if (!open) onClose();
      }}
    >
      <DrawerContent
        className="mx-auto max-w-7xl max-h-[90vh] flex flex-col bg-background"
        aria-labelledby="swap-modal-title"
        aria-describedby="swap-modal-description"
      >
        <DrawerHeader className="border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Badge
                variant="outline"
                className={`${getMealTypeStyles(mealType)} rounded-full px-3 py-1 font-semibold`}
              >
                <ChefHat className="w-4 h-4 mr-2" aria-hidden="true" />
                {mealType}
              </Badge>
              <DrawerTitle id="swap-modal-title">
                <VisuallyHidden>Swap Meal</VisuallyHidden>
              </DrawerTitle>
            </div>
            <DrawerClose asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Close meal swap modal"
                className="rounded-full"
              >
                <X className="h-4 w-4" />
              </Button>
            </DrawerClose>
          </div>

          <div className="mt-4">
            <div className="group relative">
              <Search
                className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary"
                aria-hidden="true"
              />
              <Input
                ref={searchInputRef}
                placeholder={`Search ${mealType.toLowerCase()} options...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-11 rounded-xl border-border bg-card pl-10 pr-4"
                aria-label={`Search ${mealType.toLowerCase()} meal options`}
                aria-describedby="swap-modal-description"
              />
            </div>
            <p id="swap-modal-description" className="sr-only">
              Search and select a {mealType.toLowerCase()} meal to replace the
              current one
            </p>
          </div>
        </DrawerHeader>

        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <BlurFade key={index} delay={index * 0.08} inView>
                  <div className="mx-auto max-w-[320px] overflow-hidden rounded-3xl border border-border bg-card">
                    <Skeleton className="h-48 w-full rounded-none" />
                    <div className="p-4">
                      <Skeleton className="mb-2 h-4 w-3/4" />
                      <Skeleton className="mb-1 h-3 w-full" />
                      <Skeleton className="mb-3 h-3 w-2/3" />
                      <div className="flex items-center justify-between">
                        <Skeleton className="h-3 w-16" />
                        <Skeleton className="h-4 w-12" />
                      </div>
                    </div>
                  </div>
                </BlurFade>
              ))}
            </div>
          ) : (
            <>
              {/* Show search errors above the grid */}
              {searchError && (
                <div
                  className="mb-4 rounded-2xl border border-destructive/30 bg-destructive/[0.07] px-4 py-2.5 text-sm font-medium text-destructive"
                  role="alert"
                >
                  {searchError}
                </div>
              )}

              {/* Show search results section if there are search results */}
              {isSearchActive && searchedMeals.length > 0 && (
                <>
                  <div className="mb-4">
                    <h3 className="font-heading text-base font-semibold">
                      Search Results
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {searchedMeals.length} result
                      {searchedMeals.length !== 1 ? "s" : ""} found
                    </p>
                  </div>

                  <div
                    className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                    role="list"
                    aria-label={`Search results for ${mealType.toLowerCase()} meals`}
                  >
                    {searchedMeals.map((meal, index) => (
                      <div key={meal.id} className="flex-shrink-0">
                        <RecipeResultCard
                          meal={meal}
                          index={index}
                          role="listitem"
                          isHovered={hoveredMeal === meal.id}
                          ingredients={ingredientsMap[meal.id]}
                          onSelect={() => {
                            onMealSelect(meal);
                            onClose();
                            logTelemetry("meal_swap_selected", {
                              mealId: meal.id,
                              mealType,
                              source: "search",
                            });
                          }}
                          onHoverStart={() => {
                            fetchIngredientsForMeal(meal.id, meal.name);
                            setHoveredMeal(meal.id);
                          }}
                          onHoverEnd={() => setHoveredMeal(null)}
                          onView={(e) => void handleViewRecipe(e, meal)}
                        />
                      </div>
                    ))}
                  </div>

                  {/* Horizontal partition */}
                  {filteredLocalMeals.length > 0 && (
                    <div className="my-6 border-t border-border pt-2">
                      <h3 className="mt-4 text-base font-semibold">
                        Database Recipes
                      </h3>
                    </div>
                  )}
                </>
              )}

              {/* Always show database recipes */}
              {(isSearchActive ? filteredLocalMeals : localMeals).length > 0 ? (
                <>
                  <div className="mb-4">
                    <h3 className="font-heading text-base font-semibold">
                      Database Recipes
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {
                        (isSearchActive ? filteredLocalMeals : localMeals)
                          .length
                      }{" "}
                      {(isSearchActive ? filteredLocalMeals : localMeals)
                        .length === 1
                        ? "recipe"
                        : "recipes"}{" "}
                      available
                    </p>
                  </div>

                  <div
                    className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                    role="grid"
                    aria-label={`Available ${mealType.toLowerCase()} meals`}
                  >
                    {(isSearchActive ? filteredLocalMeals : localMeals).map(
                      (meal, index) => (
                        <RecipeResultCard
                          key={meal.id}
                          meal={meal}
                          index={index}
                          role="gridcell"
                          isHovered={hoveredMeal === meal.id}
                          ingredients={ingredientsMap[meal.id]}
                          onSelect={() => {
                            onMealSelect(meal);
                            onClose();
                            logTelemetry("meal_swap_selected", {
                              mealId: meal.id,
                              mealType,
                            });
                          }}
                          onHoverStart={() => {
                            fetchIngredientsForMeal(meal.id, meal.name);
                            setHoveredMeal(meal.id);
                          }}
                          onHoverEnd={() => setHoveredMeal(null)}
                          onView={(e) => void handleViewRecipe(e, meal)}
                        />
                      ),
                    )}
                  </div>
                </>
              ) : (
                <div className="flex w-full flex-col items-center justify-center py-12 text-center text-sm text-muted-foreground">
                  <SearchX className="mb-4 size-7 text-muted-foreground/70" />
                  <p className="font-medium text-foreground">
                    No saved recipes found.
                  </p>
                  <p className="mt-2 max-w-sm">
                    Try searching for recipes or save some recipes to your
                    library to see them here.
                  </p>
                </div>
              )}

              {/* Pagination controls for Spoonacular search */}
              <div className="mt-6 flex items-center justify-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1 rounded-full"
                  disabled={page <= 0 || isSearching}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </Button>

                <div className="min-w-[110px] text-center text-sm text-muted-foreground">
                  {isSearching
                    ? "Loading..."
                    : totalResults > 0
                      ? (() => {
                          const totalPages = Math.max(
                            1,
                            Math.ceil(totalResults / pageSize),
                          );
                          return `Page ${page + 1} of ${totalPages}`;
                        })()
                      : "Page 1"}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1 rounded-full"
                  disabled={
                    isSearching ||
                    (totalResults > 0 &&
                      page >=
                        Math.max(0, Math.ceil(totalResults / pageSize) - 1))
                  }
                  onClick={() =>
                    setPage((p) =>
                      totalResults > 0
                        ? Math.min(
                            Math.ceil(totalResults / pageSize) - 1,
                            p + 1,
                          )
                        : p + 1,
                    )
                  }
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
