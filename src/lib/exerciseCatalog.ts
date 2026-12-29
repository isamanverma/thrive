import rawExercises from "../data/exercises.json";
import type {
  ExerciseDetail,
  ExerciseFacets,
  ExerciseLibraryResponse,
  ExerciseSearchParams,
  ExerciseSummary,
} from "./exerciseTypes";

interface CatalogRecord {
  id: string;
  name: string;
  bodyPart: string;
  equipment: string;
  target: string;
  muscleGroup: string;
  secondaryMuscles: string[];
  image: string;
  gifUrl: string;
  instructions: string;
  steps: string[];
}

const catalog = rawExercises as CatalogRecord[];

const detailById = new Map<string, ExerciseDetail>();
const summaryById = new Map<string, ExerciseSummary>();
const summaries: ExerciseSummary[] = [];

for (const record of catalog) {
  const summary: ExerciseSummary = {
    id: record.id,
    name: record.name,
    bodyPart: record.bodyPart,
    equipment: record.equipment,
    target: record.target,
    muscleGroup: record.muscleGroup,
    image: record.image,
    gifUrl: record.gifUrl,
  };
  summaries.push(summary);
  summaryById.set(record.id, summary);
  detailById.set(record.id, {
    ...summary,
    secondaryMuscles: record.secondaryMuscles,
    instructions: record.instructions,
    steps: record.steps,
  });
}

const sortedSummaries = [...summaries].sort((a, b) => a.name.localeCompare(b.name));

function uniqueSorted(values: Iterable<string>): string[] {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b));
}

const facets: ExerciseFacets = {
  bodyParts: uniqueSorted(catalog.map((item) => item.bodyPart)),
  equipments: uniqueSorted(catalog.map((item) => item.equipment)),
  targets: uniqueSorted(catalog.map((item) => item.target)),
};

export const EXERCISE_LIBRARY_TOTAL = catalog.length;
export const DEFAULT_EXERCISE_PAGE_SIZE = 24;
export const MAX_EXERCISE_PAGE_SIZE = 60;
export const EXERCISE_ID_PATTERN = /^\d{4}$/;

export function getExerciseById(id: string | null | undefined): ExerciseDetail | null {
  if (!id) return null;
  return detailById.get(id) ?? null;
}

export function getExerciseSummary(
  id: string | null | undefined,
): ExerciseSummary | null {
  if (!id) return null;
  return summaryById.get(id) ?? null;
}

export function listExerciseSummaries(): ExerciseSummary[] {
  return sortedSummaries;
}

export function getExerciseFacets(): ExerciseFacets {
  return facets;
}

function matchesText(summary: ExerciseSummary, needle: string): boolean {
  return (
    summary.name.toLowerCase().includes(needle) ||
    summary.bodyPart.toLowerCase().includes(needle) ||
    summary.equipment.toLowerCase().includes(needle) ||
    summary.target.toLowerCase().includes(needle) ||
    summary.muscleGroup.toLowerCase().includes(needle)
  );
}

export function searchExerciseLibrary(
  params: ExerciseSearchParams = {},
): ExerciseLibraryResponse {
  const q = (params.q ?? "").trim().toLowerCase();
  const bodyPart = (params.bodyPart ?? "").trim().toLowerCase();
  const equipment = (params.equipment ?? "").trim().toLowerCase();
  const target = (params.target ?? "").trim().toLowerCase();

  const rawLimit = params.limit ?? DEFAULT_EXERCISE_PAGE_SIZE;
  const limit = Math.min(
    MAX_EXERCISE_PAGE_SIZE,
    Math.max(1, Number.isInteger(rawLimit) ? rawLimit : DEFAULT_EXERCISE_PAGE_SIZE),
  );
  const rawOffset = params.offset ?? 0;
  const offset = Math.max(0, Number.isInteger(rawOffset) ? rawOffset : 0);

  const filtered = sortedSummaries.filter((item) => {
    if (q && !matchesText(item, q)) return false;
    if (bodyPart && item.bodyPart.toLowerCase() !== bodyPart) return false;
    if (equipment && item.equipment.toLowerCase() !== equipment) return false;
    if (target && item.target.toLowerCase() !== target) return false;
    return true;
  });

  return {
    exercises: filtered.slice(offset, offset + limit),
    total: filtered.length,
    limit,
    offset,
    facets,
  };
}
