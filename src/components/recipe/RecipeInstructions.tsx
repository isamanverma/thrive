"use client";

import Link from "next/link";

interface RecipeInstructionsProps {
  instructions: Array<{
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
  sourceUrl?: string;
}

export function RecipeInstructions({
  instructions,
  sourceUrl,
}: RecipeInstructionsProps) {
  const hasInstructions =
    instructions &&
    instructions.length > 0 &&
    instructions[0].steps &&
    instructions[0].steps.length > 0;

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <span className="h-6 w-1 rounded-full bg-primary" aria-hidden="true" />
        <h3 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Preparation
        </h3>
      </div>
      {hasInstructions ? (
        <ol className="divide-y divide-border">
          {instructions[0].steps.map((step) => (
            <li key={step.number}>
              <div className="flex gap-4 py-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                  {step.number}
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                  <strong className="font-semibold text-foreground">
                    Step {step.number}:
                  </strong>{" "}
                  {step.step}
                </p>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <div className="py-10 text-center">
          <p className="mb-4 text-muted-foreground">
            No detailed instructions available for this recipe.
          </p>
          {sourceUrl && (
            <Link
              href={sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary underline underline-offset-4 transition-colors hover:text-primary/80"
            >
              View original recipe
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
