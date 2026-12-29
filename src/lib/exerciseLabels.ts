import type { ExerciseCategory } from "./exercisePlans";

/** Formats lowercase dataset labels for display ("upper legs" → "Upper legs"). */
export function formatExerciseLabel(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

export function formatExerciseMeta(item: {
  sets?: number | null;
  reps?: number | null;
  durationMinutes?: number | null;
}): string {
  const parts: string[] = [];
  if (
    item.sets !== null &&
    item.sets !== undefined &&
    item.reps !== null &&
    item.reps !== undefined
  ) {
    parts.push(`${item.sets} × ${item.reps}`);
  } else if (item.sets !== null && item.sets !== undefined) {
    parts.push(`${item.sets} sets`);
  } else if (item.reps !== null && item.reps !== undefined) {
    parts.push(`${item.reps} reps`);
  }
  if (item.durationMinutes !== null && item.durationMinutes !== undefined) {
    parts.push(`${item.durationMinutes} min`);
  }
  return parts.join(" · ");
}

export function inferExerciseCategory(
  bodyPart: string,
  name: string,
): ExerciseCategory {
  const part = bodyPart.toLowerCase();
  const exercise = name.toLowerCase();
  if (part === "cardio") {
    return /burpee|mountain climber|skater|jump/i.test(exercise)
      ? "hiit"
      : "cardio";
  }
  if (/stretch|pose|mobility|yoga/i.test(exercise)) {
    return "flexibility";
  }
  return "strength";
}
