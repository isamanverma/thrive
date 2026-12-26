"use client";

import Image from "next/image";

interface RecipeIngredientsProps {
  ingredients: Array<{
    id: number;
    name: string;
    amount: number;
    unit: string;
    image?: string;
    original: string;
  }>;
}

export function RecipeIngredients({ ingredients }: RecipeIngredientsProps) {
  if (!ingredients || ingredients.length === 0) {
    return (
      <div className="mb-12">
        <div className="mb-6 flex items-center gap-3">
          <span
            className="h-6 w-1 rounded-full bg-primary"
            aria-hidden="true"
          />
          <h3 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Ingredients
          </h3>
        </div>
        <p className="py-10 text-center text-muted-foreground">
          No ingredients available for this recipe.
        </p>
      </div>
    );
  }

  const getIngredientImageUrl = (ingredient: {
    name: string;
    image?: string;
  }) => {
    // If ingredient has an image property from the database, use it
    if (ingredient.image) {
      // Handle both full URLs and just filenames
      if (ingredient.image.startsWith("http")) {
        return ingredient.image;
      }
      // Use Spoonacular CDN with the stored image filename
      return `https://img.spoonacular.com/ingredients_100x100/${ingredient.image}`;
    }

    // Fallback: try to generate image URL from ingredient name
    const cleanName =
      ingredient.name?.toLowerCase().replace(/[^a-z0-9]/g, "-") || "ingredient";
    return `https://img.spoonacular.com/ingredients_100x100/${cleanName}.jpg`;
  };

  return (
    <div className="mb-12">
      <div className="mb-6 flex items-center gap-3">
        <span className="h-6 w-1 rounded-full bg-primary" aria-hidden="true" />
        <h3 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Ingredients
        </h3>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {ingredients.map((ingredient, index) => (
          <div
            key={`${ingredient.id}-${index}`}
            className="flex flex-col items-center gap-2 p-2 text-center"
          >
            <div className="relative h-20 w-20 overflow-hidden rounded-full bg-muted sm:h-24 sm:w-24">
              <Image
                src={getIngredientImageUrl(ingredient)}
                alt={ingredient.name}
                fill
                sizes="96px"
                className="object-contain"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  // Try alternative URL formats if the first one fails
                  if (!target.src.includes("placeholder")) {
                    // Try different file extensions
                    if (target.src.includes(".jpg")) {
                      target.src = target.src.replace(".jpg", ".png");
                    } else if (target.src.includes(".png")) {
                      // If both jpg and png fail, use a generic food placeholder
                      target.src =
                        "https://via.placeholder.com/100x100/f3f4f6/9ca3af?text=🥘";
                    }
                  }
                }}
              />
            </div>
            <span className="text-xs font-medium leading-snug text-foreground/80 sm:text-sm">
              {ingredient.amount} {ingredient.unit} {ingredient.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
