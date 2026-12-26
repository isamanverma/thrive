"use client";

import { logger } from "@/lib/logger";
import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";

import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RecipeDetailsHeader } from "@/components/recipe/RecipeDetailsHeader";
import { RecipeIngredients } from "@/components/recipe/RecipeIngredients";
import { RecipeInstructions } from "@/components/recipe/RecipeInstructions";
import { RecipeVideoSection } from "@/components/recipe/RecipeVideoSection";
import { Skeleton } from "@/components/ui/skeleton";

interface RecipeDetails {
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
  extendedIngredients: Array<{
    id: number;
    name: string;
    amount: number;
    unit: string;
    image: string;
    original: string;
  }>;
  analyzedInstructions: Array<{
    name?: string;
    steps: Array<{
      number: number;
      step: string;
      equipment?: Array<{
        id: number;
        name: string;
      }>;
      ingredients?: Array<{
        id: number;
        name: string;
      }>;
    }>;
  }>;
  summary: string;
  sourceUrl?: string;
  spoonacularSourceUrl?: string;
}

interface VideoResult {
  title: string;
  youTubeId: string;
  rating: number;
  thumbnail: string;
}

export default function RecipePage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = searchParams.get("returnTo");
  const recipeId = params.id as string;

  const [recipe, setRecipe] = useState<RecipeDetails | null>(null);
  const [videos, setVideos] = useState<VideoResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRecipeDetails = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`/api/recipes/${recipeId}`);
        if (!response.ok) {
          throw new Error(`Failed to fetch recipe: ${response.statusText}`);
        }

        const data = await response.json();
        logger.debug("legacy", "Recipe data received:", data);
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

    const fetchRecipeVideos = async () => {
      try {
        const response = await fetch(`/api/recipes/${recipeId}/videos`);
        if (response.ok) {
          const data = await response.json();
          setVideos(data.videos || []);
        }
      } catch (error) {
        logger.error("legacy", "Error fetching videos:", error);
      }
    };

    if (recipeId) {
      fetchRecipeDetails();
      fetchRecipeVideos();
    }
  }, [recipeId]);

  if (loading) {
    return <RecipePageSkeleton />;
  }

  if (error || !recipe) {
    return (
      <div className="h-dvh max-h-dvh overflow-hidden bg-background">
        <div className="flex h-full items-center justify-center overflow-y-auto px-4 py-6">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center">
            <h1 className="mb-4 text-2xl font-bold tracking-tight text-foreground">
              Recipe Not Found
            </h1>
            <p className="mb-6 text-muted-foreground">
              {error || "The recipe you're looking for doesn't exist."}
            </p>
            <Button
              onClick={() => {
                if (returnTo) {
                  router.push(returnTo);
                } else {
                  router.back();
                }
              }}
              className="rounded-xl"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Go Back
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-dvh max-h-dvh flex-col overflow-hidden bg-background">
      {/* Simple Back Button Header */}
      <div className="w-full shrink-0 border-b border-border bg-background">
        <div className="mx-auto max-w-5xl px-4 py-4 sm:px-6 lg:px-8">
          <button
            onClick={() => {
              if (returnTo) {
                router.push(returnTo);
              } else {
                router.back();
              }
            }}
            className="group inline-flex items-center gap-2 rounded-lg px-2 py-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <ArrowLeft className="h-5 w-5 transition-transform group-hover:-translate-x-0.5" />
            <span className="font-medium">Back</span>
          </button>
        </div>
      </div>

      <main className="min-h-0 w-full flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
            {/* Left Column - Recipe Header */}
            <div className="lg:col-span-2">
              <RecipeDetailsHeader recipe={recipe} />
            </div>

            {/* Right Column - Ingredients and Instructions */}
            <div className="lg:col-span-3">
              <RecipeIngredients
                ingredients={recipe.extendedIngredients || []}
              />
              <RecipeInstructions
                instructions={recipe.analyzedInstructions || []}
                sourceUrl={recipe.sourceUrl}
              />
              {videos.length > 0 && <RecipeVideoSection videos={videos} />}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function RecipePageSkeleton() {
  return (
    <div className="flex h-dvh max-h-dvh flex-col overflow-hidden bg-background">
      {/* Back Button Skeleton */}
      <div className="w-full shrink-0 border-b border-border bg-background">
        <div className="mx-auto max-w-5xl px-4 py-4 sm:px-6 lg:px-8">
          <Skeleton className="h-6 w-16" />
        </div>
      </div>

      <main className="min-h-0 w-full flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <div className="space-y-8">
                <div className="space-y-3">
                  <Skeleton className="h-10 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </div>

                <Skeleton className="aspect-square w-full rounded-2xl" />

                <div className="border-y border-border py-5">
                  <div className="grid grid-cols-2 gap-4 text-center sm:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div key={i}>
                        <Skeleton className="mx-auto mb-2 h-3 w-16" />
                        <Skeleton className="mx-auto h-6 w-14" />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <Skeleton className="h-6 w-24" />
                  <Skeleton className="h-11 w-full rounded-xl" />
                  <Skeleton className="h-11 w-full rounded-xl" />
                </div>
              </div>
            </div>

            <div className="lg:col-span-3">
              <div className="mb-12">
                <Skeleton className="mb-6 h-8 w-40" />
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="flex flex-col items-center p-2 text-center">
                      <Skeleton className="mb-3 h-20 w-20 rounded-full" />
                      <Skeleton className="h-4 w-20" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="mb-12">
                <Skeleton className="mb-6 h-8 w-40" />
                <div className="divide-y divide-border">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex gap-4 py-4">
                      <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-5/6" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Skeleton className="mb-6 h-8 w-48" />
                <Skeleton className="aspect-video w-full rounded-2xl" />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
