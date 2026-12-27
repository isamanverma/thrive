/**
 * Shared presentation helpers for planned/eaten and estimated/confirmed meal
 * states across Dashboard, Meal Plans, and Composer cards.
 */

/** True once the calorie receipt has been confirmed. */
export function isReceiptConfirmed(
  reviewedAt: string | null | undefined,
): boolean {
  return Boolean(reviewedAt);
}

/** Dashed underline for estimated kcal; solid underline when confirmed. */
export function kcalConfidenceClass(
  reviewedAt: string | null | undefined,
): string {
  return isReceiptConfirmed(reviewedAt)
    ? "underline decoration-solid decoration-emerald-500/70 underline-offset-2"
    : "underline decoration-dashed decoration-amber-500/80 underline-offset-2";
}

/** Card surface classes for planned (ghost) vs eaten (solid) cards. */
export const plannedCardClass =
  "border-dashed border-border/80 bg-muted/20";
export const eatenCardClass = "border-solid border-border/70 bg-card";
