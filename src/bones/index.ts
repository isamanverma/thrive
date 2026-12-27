import type { ResponsiveBones } from "boneyard-js";

import dashboard from "./dashboard.bones.json";
import exercisePlans from "./exercise-plans.bones.json";
import landing from "./landing.bones.json";
import mealPlans from "./meal-plans.bones.json";
import progress from "./progress.bones.json";
import settings from "./settings.bones.json";

export type BoneName =
  | "dashboard"
  | "meal-plans"
  | "exercise-plans"
  | "progress"
  | "settings"
  | "landing";

/**
 * Responsive boneyard bone layouts captured from the real rendered pages at
 * 375 / 768 / 1280 viewport widths.
 */
export const BONE_MAP: Record<BoneName, ResponsiveBones> = {
  dashboard: dashboard as unknown as ResponsiveBones,
  "meal-plans": mealPlans as unknown as ResponsiveBones,
  "exercise-plans": exercisePlans as unknown as ResponsiveBones,
  progress: progress as unknown as ResponsiveBones,
  settings: settings as unknown as ResponsiveBones,
  landing: landing as unknown as ResponsiveBones,
};
