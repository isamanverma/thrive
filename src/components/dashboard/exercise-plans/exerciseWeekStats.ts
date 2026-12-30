import type {
  ExercisePlanItemView,
  ExercisePlanView,
} from "@/lib/exercisePlans";
import {
  summarizeExerciseDay,
  type ExerciseActivityView,
} from "@/lib/exerciseActivities";
import { dayOfWeek as dayOfWeekForDateKey } from "@/lib/mealDate";

export interface ExerciseDaySummary {
  dateKey: string;
  dayOfWeek: number;
  count: number;
  done: number;
  required: number;
  completed: number;
  skipped: number;
  activities: ExerciseActivityView[];
  loggedMinutes: number;
  items: ExercisePlanItemView[];
}

export interface ExerciseWeekStats {
  totalExercises: number;
  doneExercises: number;
  progress: number;
  sessionsPlanned: number;
  sessionsDone: number;
  restDays: number;
  plannedMinutes: number;
  skippedExercises: number;
  activitiesLogged: number;
  activityMinutes: number;
  days: ExerciseDaySummary[];
}

export function computeExerciseWeekStats(
  plan: ExercisePlanView,
  weekDateKeys: string[],
  activities: ExerciseActivityView[] = [],
): ExerciseWeekStats {
  const days: ExerciseDaySummary[] = weekDateKeys.map((dateKey) => {
    // Plans store Monday-based dayOfWeek (0 = Mon ... 6 = Sun). Derive it from
    // the date so 3-day phone windows and full 7-day weeks both map correctly.
    const dayOfWeek = (dayOfWeekForDateKey(dateKey) + 6) % 7;
    const items = plan.items
      .filter((item) => item.dayOfWeek === dayOfWeek)
      .sort((a, b) => a.order - b.order);
    const done = items.filter(
      (item) => item.completedDates?.includes(dateKey) ?? false,
    ).length;
    const dayActivities = activities.filter(
      (activity) => activity.date === dateKey,
    );
    const summary = summarizeExerciseDay(
      items.map((item) => ({
        completed: item.completedDates?.includes(dateKey) ?? false,
        durationMinutes: item.durationMinutes,
      })),
      dayActivities,
    );
    return {
      dateKey,
      dayOfWeek,
      count: items.length,
      done,
      required: summary.requiredTotal,
      completed: summary.completedTotal,
      skipped: summary.skippedCount,
      activities: dayActivities,
      loggedMinutes: summary.loggedMinutes,
      items,
    };
  });

  const totalExercises = days.reduce((sum, day) => sum + day.required, 0);
  const doneExercises = days.reduce((sum, day) => sum + day.completed, 0);
  const scheduledDays = days.filter((day) => day.required > 0);
  const sessionsDone = scheduledDays.filter(
    (day) => day.completed === day.required,
  ).length;
  const plannedMinutes = days.reduce((sum, day) => {
    const dayActivities = day.activities;
    const summary = summarizeExerciseDay(
      day.items.map((item) => ({
        completed: item.completedDates?.includes(day.dateKey) ?? false,
        durationMinutes: item.durationMinutes,
      })),
      dayActivities,
    );
    return (
      sum +
      summary.requiredMinutes +
      (summary.scheduledTotal > 0 ? summary.extraMinutes : 0)
    );
  }, 0);

  return {
    totalExercises,
    doneExercises,
    progress:
      totalExercises > 0
        ? Math.round((doneExercises / totalExercises) * 100)
        : 0,
    sessionsPlanned: scheduledDays.length,
    sessionsDone,
    restDays: days.length - scheduledDays.length,
    plannedMinutes,
    skippedExercises: days.reduce((sum, day) => sum + day.skipped, 0),
    activitiesLogged: days.reduce(
      (sum, day) => sum + day.activities.length,
      0,
    ),
    activityMinutes: days.reduce((sum, day) => sum + day.loggedMinutes, 0),
    days,
  };
}
