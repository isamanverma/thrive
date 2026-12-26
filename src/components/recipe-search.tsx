"use client";

import { logger } from "@/lib/logger";
import {
  Bookmark,
  ChefHat,
  Clock,
  ExternalLink,
  Heart,
  Search,
  Users,
} from "lucide-react";
import { Recipe, addUserRecipe, searchRecipes } from "@/lib/api";

import { Button } from "@/components/ui/button";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

interface RecipeSearchProps {
  className?: string;
}

export function RecipeSearch({ className }: RecipeSearchProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalResults, setTotalResults] = useState(0);
  const router = useRouter();

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setLoading(true);
    try {
      const response = await searchRecipes({
        q: searchQuery,
        number: 12,
        offset: 0,
      });

      setRecipes(response.results);
      setTotalResults(response.totalResults);
    } catch (error) {
      logger.error("legacy", "Search error:", error);
      alert("Failed to search recipes. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const getRecipeUrl = (recipeId: number) => {
    // Always use the new recipe route
    return `/recipe/${recipeId}`;
  };

  const handleLikeRecipe = async (recipeId: number) => {
    try {
      await addUserRecipe(recipeId, "liked");
      alert("Recipe added to your liked recipes!");
    } catch (error) {
      logger.error("legacy", "Like error:", error);
      alert("Failed to like recipe. Please try again.");
    }
  };

  const handleSaveRecipe = async (recipeId: number) => {
    try {
      await addUserRecipe(recipeId, "saved");
      alert("Recipe saved to your collection!");
    } catch (error) {
      logger.error("legacy", "Save error:", error);
      alert("Failed to save recipe. Please try again.");
    }
  };

  const handleCookRecipe = async (recipeId: number) => {
    try {
      await addUserRecipe(recipeId, "cooked");
      alert("Recipe marked as cooked!");
    } catch (error) {
      logger.error("legacy", "Cook error:", error);
      alert("Failed to mark recipe as cooked. Please try again.");
    }
  };

  const handleViewRecipe = (recipeId: number) => {
    const url = getRecipeUrl(recipeId);
    router.push(url);
  };

  return (
    <div className={className}>
      <div className="mb-6">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search for recipes... (e.g., 'pasta', 'chicken curry', 'vegetarian')"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="h-12 rounded-xl border border-border bg-background pl-11 pr-32 text-base placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
          />
          <div className="absolute right-1.5 top-1/2 -translate-y-1/2">
            <button
              type="button"
              onClick={handleSearch}
              disabled={loading}
              className="h-9 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Searching..." : "Search"}
            </button>
          </div>
        </div>
      </div>

      {totalResults > 0 && (
        <div className="mb-6">
          <p className="inline-flex items-baseline gap-1.5 text-sm text-muted-foreground">
            Found{" "}
            <span className="font-semibold text-foreground">
              {totalResults}
            </span>{" "}
            recipes
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {recipes.map((recipe) => (
          <div
            key={recipe.id}
            className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card"
          >
            <div className="relative aspect-video overflow-hidden">
              <Image
                src={recipe.image}
                alt={recipe.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src =
                    "https://via.placeholder.com/300x200?text=Recipe+Image";
                }}
              />
            </div>

            <div className="flex flex-1 flex-col gap-3 p-4">
              <div>
                <h3 className="line-clamp-2 text-lg font-semibold leading-snug text-foreground">
                  {recipe.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                  {recipe.summary?.replace(/<[^>]*>/g, "") ||
                    "Delicious recipe to try!"}
                </p>
              </div>

              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4" />
                  <span>{recipe.readyInMinutes || 30} min</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Users className="h-4 w-4" />
                  <span>{recipe.servings || 4} servings</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {recipe.diets?.slice(0, 2).map((diet) => (
                  <span
                    key={diet}
                    className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary"
                  >
                    {diet}
                  </span>
                ))}
                {recipe.cuisines?.slice(0, 1).map((cuisine) => (
                  <span
                    key={cuisine}
                    className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground"
                  >
                    {cuisine}
                  </span>
                ))}
              </div>

              <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleViewRecipe(recipe.id)}
                    className="rounded-lg"
                  >
                    Quick View
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    asChild
                    className="p-2 transition-colors hover:bg-muted hover:text-foreground"
                    title="Open in new page"
                  >
                    <Link
                      href={getRecipeUrl(recipe.id)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Open in new page"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>

                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleLikeRecipe(recipe.id)}
                    aria-label="Like recipe"
                    title="Like recipe"
                    className="p-2 transition-colors hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Heart className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleSaveRecipe(recipe.id)}
                    aria-label="Save recipe"
                    title="Save recipe"
                    className="p-2 transition-colors hover:bg-primary/10 hover:text-primary"
                  >
                    <Bookmark className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCookRecipe(recipe.id)}
                    aria-label="Mark as cooked"
                    title="Mark as cooked"
                    className="p-2 transition-colors hover:bg-primary/10 hover:text-primary"
                  >
                    <ChefHat className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {loading && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-2xl border border-border bg-card"
            >
              <Skeleton className="aspect-video w-full rounded-none" />
              <div className="space-y-3 p-4">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <div className="flex items-center justify-between pt-2">
                  <Skeleton className="h-8 w-24 rounded-xl" />
                  <div className="flex gap-1.5">
                    <Skeleton className="h-8 w-8 rounded-lg" />
                    <Skeleton className="h-8 w-8 rounded-lg" />
                    <Skeleton className="h-8 w-8 rounded-lg" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading &&
        recipes.length === 0 &&
        totalResults === 0 &&
        searchQuery && (
          <div className="py-12 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <Search className="h-7 w-7 text-muted-foreground" />
            </div>
            <h3 className="mb-2 text-lg font-semibold text-foreground">
              No recipes found
            </h3>
            <p className="text-muted-foreground">
              Try searching with different keywords or check your spelling.
            </p>
          </div>
        )}
    </div>
  );
}
