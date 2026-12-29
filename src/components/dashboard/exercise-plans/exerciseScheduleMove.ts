import type {
  ExercisePlanItemView,
  ExercisePlanView,
  ExerciseScheduleUpdate,
} from "@/lib/exercisePlans";

interface DayEntry {
  planId: string;
  planIndex: number;
  order: number;
  inputIndex: number;
  item: ExercisePlanItemView;
}

function normalizeDay(dayOfWeek: number): number {
  if (!Number.isInteger(dayOfWeek)) return 0;
  return ((dayOfWeek % 7) + 7) % 7;
}

export interface ScheduleMoveResult {
  plans: ExercisePlanView[];
  updates: ExerciseScheduleUpdate[];
}

/**
 * Move one exercise to a day/position in the combined schedule. Re-numbers the
 * affected source and target days across plans so order is stable and global.
 */
export function computeExerciseScheduleMove(
  plans: ExercisePlanView[],
  itemId: string,
  targetDayOfWeek: number,
  targetIndex: number,
): ScheduleMoveResult | null {
  const sourcePlan = plans.find((plan) =>
    plan.items.some((item) => item.id === itemId),
  );
  const sourceItem = sourcePlan?.items.find((item) => item.id === itemId);
  if (!sourcePlan || !sourceItem) return null;

  const sourceDay = normalizeDay(sourceItem.dayOfWeek);
  const targetDay = normalizeDay(targetDayOfWeek);

  const days: DayEntry[][] = Array.from({ length: 7 }, () => []);
  plans.forEach((plan, planIndex) => {
    plan.items.forEach((item, inputIndex) => {
      const day = normalizeDay(item.dayOfWeek);
      days[day].push({
        planId: plan.id,
        planIndex,
        order: item.order,
        inputIndex,
        item,
      });
    });
  });
  for (const day of days) {
    day.sort(
      (a, b) =>
        a.order - b.order ||
        a.planIndex - b.planIndex ||
        a.inputIndex - b.inputIndex,
    );
  }

  const sourceList = days[sourceDay];
  const sourceIndex = sourceList.findIndex(
    (entry) => entry.item.id === itemId,
  );
  if (sourceIndex === -1) return null;
  const [moved] = sourceList.splice(sourceIndex, 1);

  const targetList = days[targetDay];
  const clampedIndex = Math.max(
    0,
    Math.min(Number.isFinite(targetIndex) ? Math.floor(targetIndex) : targetList.length, targetList.length),
  );
  targetList.splice(clampedIndex, 0, moved);

  const updatesByItem = new Map<string, ExerciseScheduleUpdate>();
  for (const dayOfWeek of new Set([sourceDay, targetDay])) {
    days[dayOfWeek].forEach((entry, order) => {
      if (
        entry.item.dayOfWeek !== dayOfWeek ||
        entry.item.order !== order
      ) {
        updatesByItem.set(entry.item.id, {
          planId: entry.planId,
          itemId: entry.item.id,
          dayOfWeek,
          order,
        });
      }
    });
  }

  const updates = Array.from(updatesByItem.values());
  if (updates.length === 0) {
    return { plans, updates: [] };
  }

  const nextPlans = plans.map((plan) => ({
    ...plan,
    items: plan.items.map((item) => {
      const update = updatesByItem.get(item.id);
      return update
        ? { ...item, dayOfWeek: update.dayOfWeek, order: update.order }
        : item;
    }),
  }));

  return { plans: nextPlans, updates };
}
