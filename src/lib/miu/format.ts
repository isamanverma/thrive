import { addDays } from "../mealDate";
import { formatMediumDate, formatNumber } from "../format";
import type { Slot } from "../mealEntry";

export const MIU_SLOT_LABELS: Record<Slot, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  snack: "Snack",
  dinner: "Dinner",
};

export function formatMiuDateLabel(dateKey: string, todayKey: string): string {
  if (dateKey === todayKey) return "Today";
  if (dateKey === addDays(todayKey, -1)) return "Yesterday";
  if (dateKey === addDays(todayKey, 1)) return "Tomorrow";
  return formatMediumDate(dateKey);
}

export function formatMiuKcal(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return "0 kcal";
  return `${formatNumber(Math.round(value))} kcal`;
}

export function formatMiuGrams(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return "0 g";
  return `${formatNumber(Math.round(value))} g`;
}

export function formatMiuWeight(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  return `${text} kg`;
}

export function formatMiuDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}
