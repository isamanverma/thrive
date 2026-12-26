export type {
  ExerciseCategory,
  ExerciseDifficulty,
  ExerciseFocus,
  ExercisePlanDraft,
  ExercisePlanItemDraft,
  ExercisePlanItemPatch,
  ExercisePlanItemView,
  ExercisePlanPatch,
  ExercisePlanView,
} from "@/lib/exercisePlans";

export type {
  ExercisePlanTemplate,
  ExercisePlanTemplateItem,
} from "@/lib/exercisePlanTemplates";

export type ExercisePlanFilter =
  | "active"
  | "strength"
  | "cardio"
  | "flexibility"
  | "completed";

export interface ExercisePlanTab {
  id: ExercisePlanFilter;
  label: string;
}

export const EXERCISE_PLAN_TABS: ReadonlyArray<ExercisePlanTab> = [
  { id: "active", label: "Active Plans" },
  { id: "strength", label: "Strength" },
  { id: "cardio", label: "Cardio" },
  { id: "flexibility", label: "Flexibility" },
  { id: "completed", label: "Completed" },
];

export interface ExercisePlanSummary {
  total: number;
  activeCount: number;
  completedCount: number;
  totalWeeklyMinutes: number;
}
