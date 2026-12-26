"use client";

import { cn } from "@/lib/utils";

interface MacroBreakdownProps {
  protein: number;
  carbs: number;
  fat: number;
  className?: string;
}

export function MacroBreakdown({
  protein,
  carbs,
  fat,
  className,
}: MacroBreakdownProps) {
  const total = protein + carbs + fat;
  const pct = (value: number) =>
    total > 0 && value > 0 ? Math.max(8, Math.round((value / total) * 100)) : 0;

  if (total <= 0) {
    return (
      <div
        className={cn(
          "flex h-7 w-full items-center justify-center rounded-full bg-muted text-[11px] font-medium text-muted-foreground",
          className,
        )}
      >
        No macros yet
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={`Macro split: protein ${protein} grams, carbs ${carbs} grams, fat ${fat} grams`}
      className={cn(
        "flex h-7 w-full overflow-hidden rounded-full bg-muted/60 text-[11px] font-semibold text-white",
        className,
      )}
    >
      <div
        className="flex min-w-0 items-center justify-center overflow-hidden bg-sky-500 transition-[flex-grow] duration-500 ease-out motion-reduce:transition-none"
        style={{ flexGrow: pct(protein), flexBasis: 0 }}
        title={`Protein ${protein}g`}
      >
        <span className="truncate px-1" aria-hidden="true">
          P {protein}g
        </span>
      </div>
      <div
        className="flex min-w-0 items-center justify-center overflow-hidden bg-orange-500 transition-[flex-grow] duration-500 ease-out motion-reduce:transition-none"
        style={{ flexGrow: pct(carbs), flexBasis: 0 }}
        title={`Carbs ${carbs}g`}
      >
        <span className="truncate px-1" aria-hidden="true">
          C {carbs}g
        </span>
      </div>
      <div
        className="flex min-w-0 items-center justify-center overflow-hidden bg-rose-500 transition-[flex-grow] duration-500 ease-out motion-reduce:transition-none"
        style={{ flexGrow: pct(fat), flexBasis: 0 }}
        title={`Fat ${fat}g`}
      >
        <span className="truncate px-1" aria-hidden="true">
          F {fat}g
        </span>
      </div>
    </div>
  );
}
