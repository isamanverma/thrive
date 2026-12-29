import type {
  ExercisePlanItemView,
  ExercisePlanView,
} from "@/lib/exercisePlans";

export interface ExerciseDaySummary {
  dateKey: string;
  dayOfWeek: number;
  count: number;
  done: number;
  items: ExercisePlanItemView[];
}

export interface ExerciseWeekStats {
  totalExercises: number;
  doneExercises: number;
  progress: number;
  sessionsPlanned: number;
  sessionsDone: number;
  plannedMinutes: number;
  plannedCalories: number;
  days: ExerciseDaySummary[];
}

export function computeExerciseWeekStats(
  plan: ExercisePlanView,
  weekDateKeys: string[],
): ExerciseWeekStats {
  const days: ExerciseDaySummary[] = weekDateKeys.map((dateKey, dayOfWeek) => {
    const items = plan.items
      .filter((item) => item.dayOfWeek === dayOfWeek)
      .sort((a, b) => a.order - b.order);
    const done = items.filter(
      (item) => item.completedDates?.includes(dateKey) ?? false,
    ).length;
    return { dateKey, dayOfWeek, count: items.length, done, items };
  });

  const totalExercises = days.reduce((sum, day) => sum + day.count, 0);
  const doneExercises = days.reduce((sum, day) => sum + day.done, 0);
  const scheduledDays = days.filter((day) => day.count > 0);
  const sessionsDone = scheduledDays.filter(
    (day) => day.done === day.count,
  ).length;
  const plannedMinutes = plan.items.reduce(
    (sum, item) => sum + (item.durationMinutes ?? 0),
    0,
  );
  const plannedCalories = plan.items.reduce(
    (sum, item) => sum + (item.calories ?? 0),
    0,
  );

  return {
    totalExercises,
    doneExercises,
    progress:
      totalExercises > 0
        ? Math.round((doneExercises / totalExercises) * 100)
        : 0,
    sessionsPlanned: scheduledDays.length,
    sessionsDone,
    plannedMinutes,
    plannedCalories,
    days,
  };
}
