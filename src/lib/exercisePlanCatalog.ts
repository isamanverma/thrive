import {
  EXERCISE_ID_PATTERN,
  findExerciseSummaryByName,
  getExerciseSummary,
} from "./exerciseCatalog";
import {
  ValidationError,
  type ExercisePlanItemDraft,
  type ExercisePlanItemView,
  type ExercisePlanView,
} from "./exercisePlans";
import type { ExerciseSummary } from "./exerciseTypes";

export function enrichExercisePlanItem<T extends ExercisePlanItemView>(
  item: T,
): T {
  const exercise: ExerciseSummary | null =
    getExerciseSummary(item.exerciseId) ??
    findExerciseSummaryByName(item.name);
  return { ...item, exercise };
}

export function enrichExercisePlanView<T extends ExercisePlanView>(
  plan: T,
): T {
  return {
    ...plan,
    items: plan.items.map((item) => enrichExercisePlanItem(item)),
  };
}

/** Ensures any linked `exerciseId` refers to a real catalog exercise. */
export function validateExerciseLinks(
  items: Array<Pick<ExercisePlanItemDraft, "exerciseId">>,
): void {
  for (const item of items) {
    if (!item.exerciseId) continue;
    if (!EXERCISE_ID_PATTERN.test(item.exerciseId)) {
      throw new ValidationError(`Unknown exercise id: ${item.exerciseId}`);
    }
    if (!getExerciseSummary(item.exerciseId)) {
      throw new ValidationError(`Unknown exercise id: ${item.exerciseId}`);
    }
  }
}
