/**
 * Shared macro/calorie color tokens so nutrition surfaces stay consistent:
 * calories = orange, protein = sky, carbs = amber, fat = rose.
 */
export type MacroColorKey = "calories" | "protein" | "carbs" | "fat";

export interface MacroColorToken {
  /** Text color for labels/values */
  text: string;
  /** Solid background for bars, dots and chart fills */
  bg: string;
  /** Soft translucent background for pills/tiles */
  softBg: string;
  /** Border color for tiles/rings */
  border: string;
  /** Solid stroke/fill text class for charts and SVG accents */
  chart: string;
  /** Hex value for chart libraries */
  hex: string;
}

export const MACRO_COLORS: Record<MacroColorKey, MacroColorToken> = {
  calories: {
    text: "text-orange-600 dark:text-orange-400",
    bg: "bg-orange-500",
    softBg: "bg-orange-500/10",
    border: "border-orange-500/30",
    chart: "text-orange-500",
    hex: "#f97316",
  },
  protein: {
    text: "text-sky-600 dark:text-sky-400",
    bg: "bg-sky-500",
    softBg: "bg-sky-500/10",
    border: "border-sky-500/30",
    chart: "text-sky-500",
    hex: "#0ea5e9",
  },
  carbs: {
    text: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-500",
    softBg: "bg-amber-500/10",
    border: "border-amber-500/30",
    chart: "text-amber-500",
    hex: "#f59e0b",
  },
  fat: {
    text: "text-rose-600 dark:text-rose-400",
    bg: "bg-rose-500",
    softBg: "bg-rose-500/10",
    border: "border-rose-500/30",
    chart: "text-rose-500",
    hex: "#f43f5e",
  },
};

export const MACRO_KEYS: MacroColorKey[] = [
  "protein",
  "carbs",
  "fat",
  "calories",
];

/** Semantic colors for status (success/warning/over) shared across screens. */
export const STATUS_COLORS = {
  good: {
    text: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-500",
    softBg: "bg-emerald-500/10",
    border: "border-emerald-500/30",
  },
  warning: {
    text: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-500",
    softBg: "bg-amber-500/10",
    border: "border-amber-500/30",
  },
  over: {
    text: "text-rose-600 dark:text-rose-400",
    bg: "bg-rose-500",
    softBg: "bg-rose-500/10",
    border: "border-rose-500/30",
  },
} as const;
