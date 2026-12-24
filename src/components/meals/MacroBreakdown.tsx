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
    total > 0 ? Math.max(8, Math.round((value / total) * 100)) : 0;

  if (total <= 0) {
    return (
      <div
        className={cn(
          "flex h-8 w-full items-center justify-center rounded-full bg-muted text-[11px] text-muted-foreground",
          className,
        )}
      >
        No macros yet
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex h-8 w-full overflow-hidden rounded-full text-[11px] font-semibold text-white",
        className,
      )}
    >
      <div
        className="flex items-center justify-center bg-emerald-600"
        style={{ width: `${pct(protein)}%` }}
      >
        P {protein}g
      </div>
      <div
        className="flex items-center justify-center bg-blue-600"
        style={{ width: `${pct(carbs)}%` }}
      >
        C {carbs}g
      </div>
      <div
        className="flex items-center justify-center bg-amber-700"
        style={{ width: `${pct(fat)}%` }}
      >
        F {fat}g
      </div>
    </div>
  );
}
