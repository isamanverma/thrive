import { isDateKey } from "./mealDate";

export const ACTIVITY_INTENSITIES = ["light", "moderate", "vigorous"] as const;
export type ActivityIntensity = (typeof ACTIVITY_INTENSITIES)[number];

export const ACTIVITY_TITLE_MAX = 80;
export const ACTIVITY_DURATION_MIN = 1;
export const ACTIVITY_DURATION_MAX = 600;

export class ActivityValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ActivityValidationError";
  }
}

export interface ExerciseActivityView {
  id: string;
  date: string;
  title: string;
  durationMinutes: number;
  intensity: ActivityIntensity | null;
  replacesPlan: boolean;
  visualDataUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ExerciseActivityRowLike {
  id: string;
  date: string;
  title: string;
  durationMinutes: number;
  intensity: string | null;
  replacesPlan: boolean;
  visualDataUrl: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface ExerciseActivityInput {
  date?: string;
  title: string;
  durationMinutes: number;
  intensity: ActivityIntensity | null;
  replacesPlan: boolean;
}

export interface ExerciseActivityPatch {
  title?: string;
  durationMinutes?: number;
  intensity?: ActivityIntensity | null;
  replacesPlan?: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasOwn(record: Record<string, unknown>, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(record, key);
}

function parseTitle(value: unknown): string {
  if (typeof value !== "string") {
    throw new ActivityValidationError("title is required");
  }
  const trimmed = value.trim();
  if (!trimmed) {
    throw new ActivityValidationError("title must not be empty");
  }
  if (trimmed.length > ACTIVITY_TITLE_MAX) {
    throw new ActivityValidationError(
      `title must be ${ACTIVITY_TITLE_MAX} characters or fewer`,
    );
  }
  return trimmed;
}

function parseDuration(value: unknown): number {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    !Number.isInteger(value)
  ) {
    throw new ActivityValidationError("durationMinutes must be an integer");
  }
  if (value < ACTIVITY_DURATION_MIN || value > ACTIVITY_DURATION_MAX) {
    throw new ActivityValidationError(
      `durationMinutes must be between ${ACTIVITY_DURATION_MIN} and ${ACTIVITY_DURATION_MAX}`,
    );
  }
  return value;
}

function parseIntensity(value: unknown): ActivityIntensity | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== "string") {
    throw new ActivityValidationError(
      `intensity must be one of: ${ACTIVITY_INTENSITIES.join(", ")} or null`,
    );
  }
  const trimmed = value.trim().toLowerCase();
  if (!trimmed || trimmed === "none") return null;
  const match = ACTIVITY_INTENSITIES.find((item) => item === trimmed);
  if (!match) {
    throw new ActivityValidationError(
      `intensity must be one of: ${ACTIVITY_INTENSITIES.join(", ")} or null`,
    );
  }
  return match;
}

function parseBoolean(value: unknown, field: string): boolean {
  if (typeof value !== "boolean") {
    throw new ActivityValidationError(`${field} must be a boolean`);
  }
  return value;
}

export function parseExerciseActivityInput(
  body: unknown,
): ExerciseActivityInput {
  if (!isRecord(body)) {
    throw new ActivityValidationError("Request body must be an object");
  }
  const input: ExerciseActivityInput = {
    title: parseTitle(body.title),
    durationMinutes: parseDuration(body.durationMinutes),
    intensity: hasOwn(body, "intensity")
      ? parseIntensity(body.intensity)
      : null,
    replacesPlan: hasOwn(body, "replacesPlan")
      ? parseBoolean(body.replacesPlan, "replacesPlan")
      : false,
  };
  if (hasOwn(body, "date") && body.date !== undefined && body.date !== null) {
    if (typeof body.date !== "string" || !isDateKey(body.date)) {
      throw new ActivityValidationError("date must be YYYY-MM-DD");
    }
    input.date = body.date;
  }
  return input;
}

export function parseExerciseActivityPatch(
  body: unknown,
): ExerciseActivityPatch {
  if (!isRecord(body)) {
    throw new ActivityValidationError("Request body must be an object");
  }
  const patch: ExerciseActivityPatch = {};
  if (hasOwn(body, "title")) patch.title = parseTitle(body.title);
  if (hasOwn(body, "durationMinutes")) {
    patch.durationMinutes = parseDuration(body.durationMinutes);
  }
  if (hasOwn(body, "intensity")) {
    patch.intensity = parseIntensity(body.intensity);
  }
  if (hasOwn(body, "replacesPlan")) {
    patch.replacesPlan = parseBoolean(body.replacesPlan, "replacesPlan");
  }
  if (Object.keys(patch).length === 0) {
    throw new ActivityValidationError("No valid fields to update");
  }
  return patch;
}

export function normalizeActivityIntensity(
  value: string | null | undefined,
): ActivityIntensity | null {
  if (!value) return null;
  const match = ACTIVITY_INTENSITIES.find(
    (item) => item === value.trim().toLowerCase(),
  );
  return match ?? null;
}

export function toExerciseActivityView(
  row: ExerciseActivityRowLike,
): ExerciseActivityView {
  return {
    id: row.id,
    date: row.date,
    title: row.title,
    durationMinutes: row.durationMinutes,
    intensity: normalizeActivityIntensity(row.intensity),
    replacesPlan: row.replacesPlan,
    visualDataUrl: row.visualDataUrl ?? null,
    createdAt:
      row.createdAt instanceof Date
        ? row.createdAt.toISOString()
        : row.createdAt,
    updatedAt:
      row.updatedAt instanceof Date
        ? row.updatedAt.toISOString()
        : row.updatedAt,
  };
}

export interface ExerciseActivityDayItem {
  durationMinutes: number | null;
  completed: boolean;
}

export interface ExerciseDayMovementSummary {
  scheduledTotal: number;
  scheduledCompleted: number;
  skippedCount: number;
  requiredScheduled: number;
  activityCount: number;
  replaceActivityCount: number;
  extraActivityCount: number;
  activities: ExerciseActivityView[];
  loggedMinutes: number;
  extraMinutes: number;
  plannedMinutes: number;
  requiredMinutes: number;
  requiredTotal: number;
  completedTotal: number;
  isReplaced: boolean;
}

/**
 * Single source of truth for how logged activities interact with a day's plan:
 * - With at least one "instead of my plan" activity, incomplete scheduled
 *   items are skipped (excluded from the required count); completed items stay.
 * - All logged activities count as completed movement; replacement activities
 *   also add to the required count.
 * - Extra activities keep the plan required count intact.
 */
export function summarizeExerciseDay(
  items: ExerciseActivityDayItem[],
  activities: ExerciseActivityView[],
): ExerciseDayMovementSummary {
  const isReplaced = activities.some((activity) => activity.replacesPlan);
  const replaceActivities = activities.filter(
    (activity) => activity.replacesPlan,
  );
  const extraActivities = activities.filter(
    (activity) => !activity.replacesPlan,
  );
  const scheduledTotal = items.length;
  const scheduledCompleted = items.filter((item) => item.completed).length;
  const skippedCount = isReplaced ? scheduledTotal - scheduledCompleted : 0;
  const requiredScheduled = scheduledTotal - skippedCount;
  const requiredItems = items.filter(
    (item) => item.completed || !isReplaced,
  );
  const plannedMinutes = items.reduce(
    (sum, item) => sum + (item.durationMinutes ?? 0),
    0,
  );
  const requiredScheduledMinutes = requiredItems.reduce(
    (sum, item) => sum + (item.durationMinutes ?? 0),
    0,
  );
  const replaceMinutes = replaceActivities.reduce(
    (sum, activity) => sum + activity.durationMinutes,
    0,
  );
  const extraMinutes = extraActivities.reduce(
    (sum, activity) => sum + activity.durationMinutes,
    0,
  );
  const loggedMinutes = activities.reduce(
    (sum, activity) => sum + activity.durationMinutes,
    0,
  );
  const hasScheduledPlan = scheduledTotal > 0;
  // Extra activities never count toward plan completion on a scheduled day.
  // On a rest day, any logged activity becomes that day's movement.
  const requiredTotal = hasScheduledPlan
    ? requiredScheduled + replaceActivities.length
    : activities.length;
  const completedTotal = hasScheduledPlan
    ? Math.min(
        scheduledCompleted + replaceActivities.length,
        requiredTotal,
      )
    : activities.length;
  const requiredMinutes =
    requiredScheduledMinutes +
    replaceMinutes +
    (hasScheduledPlan ? 0 : extraMinutes);

  return {
    scheduledTotal,
    scheduledCompleted,
    skippedCount,
    requiredScheduled,
    activityCount: activities.length,
    replaceActivityCount: replaceActivities.length,
    extraActivityCount: extraActivities.length,
    activities,
    loggedMinutes,
    extraMinutes,
    plannedMinutes,
    requiredMinutes,
    requiredTotal,
    completedTotal,
    isReplaced,
  };
}

export function isPlanReplacedOnDate(
  activities: Array<Pick<ExerciseActivityView, "date" | "replacesPlan">>,
  dateKey: string,
): boolean {
  return activities.some(
    (activity) => activity.date === dateKey && activity.replacesPlan,
  );
}
