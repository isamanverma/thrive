/** Shared exercise-library types (safe to import from client components). */

export const EXERCISE_MEDIA_ATTRIBUTION =
  "© Gym visual — https://gymvisual.com/";

export interface ExerciseSummary {
  id: string;
  name: string;
  bodyPart: string;
  equipment: string;
  target: string;
  muscleGroup: string;
  image: string;
  gifUrl: string;
}

export interface ExerciseDetail extends ExerciseSummary {
  secondaryMuscles: string[];
  instructions: string;
  steps: string[];
}

export interface ExerciseFacets {
  bodyParts: string[];
  equipments: string[];
  targets: string[];
}

export interface ExerciseLibraryResponse {
  exercises: ExerciseSummary[];
  total: number;
  limit: number;
  offset: number;
  facets: ExerciseFacets;
}

export interface ExerciseSearchParams {
  q?: string;
  bodyPart?: string;
  equipment?: string;
  target?: string;
  limit?: number;
  offset?: number;
}
