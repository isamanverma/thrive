import { stemExerciseToken } from "./exerciseSemanticSearch";
import type { ExerciseSummary } from "./exerciseTypes";

const CONNECTOR_WORDS = new Set([
  "a",
  "an",
  "the",
  "with",
  "and",
  "or",
  "of",
  "on",
  "off",
  "for",
  "to",
  "at",
  "in",
  "by",
  "using",
]);

const IGNORED_NAME_TOKENS = new Set([
  "machine",
  "flat",
  "standard",
  "regular",
  "basic",
  "exercise",
  "movement",
  "male",
  "female",
  "pov",
  "full",
  "range",
  "motion",
]);

const TOKEN_ALIASES: Record<string, string> = {
  pushup: "push up",
  pushups: "push up",
  pullup: "pull up",
  pullups: "pull up",
  situp: "sit up",
  situps: "sit up",
  bodyweight: "body weight",
  db: "dumbbell",
  dbs: "dumbbell",
  bb: "barbell",
};

const DISFAVORED_EXTRA_TOKENS = new Set([
  "band",
  "assisted",
  "bosu",
  "ball",
  "medicine",
  "stability",
  "twist",
  "twisting",
  "alternate",
  "alternating",
  "dynamic",
  "optional",
  "warm",
  "up",
]);

const PREFERRED_EXTRA_WEIGHTS: Record<string, number> = {
  barbell: 8,
  dumbbell: 8,
  kettlebell: 7,
  body: 6,
  weight: 6,
  cable: 5,
  lever: 5,
  smith: 5,
  sled: 5,
};

const OPPOSITE_GROUPS: string[][] = [
  ["wide", "close", "narrow", "reverse", "underhand", "overhand", "neutral", "parallel"],
  ["incline", "decline", "flat"],
  ["front", "rear"],
  ["seated", "standing", "lying", "kneeling"],
  ["one", "single", "two", "double"],
  ["left", "right"],
  ["high", "low"],
  ["barbell", "dumbbell", "cable", "smith", "sled", "kettlebell", "band", "body", "weighted", "resistance"],
  ["push", "pull"],
  ["upper", "lower"],
].map((group) => group.map((token) => stemExerciseToken(token)));

/** Curated overrides for common free-form names whose dataset match is ambiguous. */
const EXERCISE_ALIAS_IDS: Record<string, string> = {
  "lat pulldown": "0198",
  "lat pulldown machine": "0198",
  "cable lat pulldown": "0198",
  "cable lat pulldown machine": "0198",
  "lat pull down": "0198",
  "lat pull down machine": "0198",
  "wide grip lat pulldown": "0150",
  "wide grip lat pulldown machine": "0150",
  "wide grip lat pull down": "0150",
  "close grip lat pulldown": "0818",
  "face pull": "0233",
  "rope face pull": "0233",
  "chest supported row": "1350",
  "chest supported machine row": "1350",
  "chest supported row machine": "1350",
  "rear delt pec deck": "0602",
  "rear delt pec deck machine": "0602",
  "reverse pec deck": "0602",
  "cable crunch": "0175",
  "cable crunch machine": "0175",
  "leg curl": "0586",
  "leg curl machine": "0586",
  "lying leg curl": "0586",
  "lying leg curl machine": "0586",
  "seated leg curl": "0599",
  "seated leg curl machine": "0599",
  "leg press": "0739",
  "leg press machine": "0739",
  "hack squat": "0743",
  "hack squat machine": "0743",
  "pec deck": "0596",
  "pec deck machine": "0596",
  "pec fly": "0596",
  "tricep pushdown": "0241",
  "triceps pushdown": "0241",
  "cable tricep pushdown": "0241",
  "cable triceps pushdown": "0241",
  "rope tricep pushdown": "0241",
  "rope triceps pushdown": "0241",
  "overhead tricep extension": "0194",
  "overhead triceps extension": "0194",
  "cable overhead tricep extension": "0194",
  "cable overhead triceps extension": "0194",
  "rope overhead triceps extension": "0194",
  "hip thrust": "1409",
  "hip thrust machine": "1409",
  "barbell hip thrust": "1409",
  "glute bridge": "3013",
  "calf stretch": "1377",
  "barbell bicep curl": "0031",
  "barbell biceps curl": "0031",
  "barbell row": "0027",
  "back squat": "0043",
  "barbell back squat": "0043",
  "dumbbell row": "0293",
  "single arm dumbbell row": "0292",
  "one arm dumbbell row": "0292",
  "pull up": "0652",
  plank: "2135",
  "front plank": "2135",
  "side plank": "3544",
  "treadmill run": "3666",
  "treadmill walk": "3666",
  treadmill: "3666",
  "stationary bike": "2138",
  "exercise bike": "2138",
  "shoulder press": "0405",
  "barbell shoulder press": "0091",
  "barbell overhead press": "0091",
  "military press": "0091",
  "hip abduction": "0597",
  "hip abduction machine": "0597",
  "hip adduction": "0598",
  "hip adduction machine": "0598",
  "squat": "0043",
  "calf raise": "1372",
  "calf raises": "1372",
  "standing calf raise": "1372",
  "standing calf raises": "1372",
  "crunch": "0274",
  "crunches": "0274",
  "lunge": "3470",
  "lunges": "3470",
  "dumbbell press": "0289",
  "dumbbell chest press": "0289",
  "dumbbell curl": "0294",
  "dumbbell curls": "0294",
  "tricep extension": "0194",
  "triceps extension": "0194",
  "dumbbell flye": "0308",
  "dumbbell flyes": "0308",
  "chest fly": "0308",
  "chest flye": "0308",
  "chest flyes": "0308",
  "stiff leg deadlift": "0116",
  "stiff legged deadlift": "0116",
};

/** Names with no faithful catalog equivalent; let the rich fallback visual handle them. */
const UNMATCHED_EXERCISE_NAMES = new Set([
  "bodyweight squat",
  "air squat",
  "bicycle crunch",
  "bicycle crunches",
  "high knees",
  "box jump",
  "box jumps",
]);

function extractParentheticalText(name: string): string {
  const matches = Array.from(name.matchAll(/\(([^)]*)\)|\[([^\]]*)\]/g));
  return matches.map((match) => match[1] ?? match[2] ?? "").join(" ");
}

function normalizeNameText(name: string): string {
  return name
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/&/g, " and ")
    .replace(/\bpull[\s-]*downs?\b/g, "pulldown")
    .replace(/\bpull[\s-]*ups?\b/g, "pullup")
    .replace(/\bpush[\s-]*ups?\b/g, "pushup")
    .replace(/\bsit[\s-]*ups?\b/g, "situp")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function aliasKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function expandAliasToken(token: string): string[] {
  const alias = TOKEN_ALIASES[token];
  if (!alias) return [token];
  return alias.split(" ");
}

function canonicalToken(token: string): string {
  const stemmed = stemExerciseToken(token);
  if (stemmed === "lateral" || stemmed === "lats") return "lat";
  return stemmed;
}

function rawNormalizedName(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function rawNameTokens(name: string): string[] {
  const normalized = rawNormalizedName(name);
  if (!normalized) return [];
  return normalized
    .split(" ")
    .filter(Boolean)
    .filter((token) => !CONNECTOR_WORDS.has(token))
    .map(canonicalToken);
}

export function exerciseNameTokens(name: string): string[] {
  const normalized = normalizeNameText(name);
  if (!normalized) return [];
  const tokens: string[] = [];
  for (const raw of normalized.split(" ")) {
    if (!raw) continue;
    if (CONNECTOR_WORDS.has(raw)) continue;
    for (const aliasToken of expandAliasToken(raw)) {
      if (IGNORED_NAME_TOKENS.has(aliasToken)) continue;
      tokens.push(canonicalToken(aliasToken));
    }
  }
  return tokens;
}

interface IndexedExerciseName {
  exercise: ExerciseSummary;
  nameText: string;
  coreTokens: Set<string>;
  parenTokens: Set<string>;
  tokens: Set<string>;
  tokenKey: string;
  rawTokens: Set<string>;
}

function rawExtrasCount(
  entry: IndexedExerciseName,
  queryRawTokens: Set<string>,
): number {
  let count = 0;
  for (const token of entry.rawTokens) {
    if (!queryRawTokens.has(token)) count += 1;
  }
  return count;
}

function pickBestExact(
  entries: IndexedExerciseName[],
  queryRawTokens: Set<string>,
  normalizedQuery: string,
): IndexedExerciseName {
  let best = entries[0];
  let bestScore = Number.NEGATIVE_INFINITY;
  for (const entry of entries) {
    const textBonus = entry.nameText === normalizedQuery ? 100 : 0;
    const score =
      textBonus -
      rawExtrasCount(entry, queryRawTokens) * 10 -
      entry.exercise.name.length * 0.08;
    if (score > bestScore) {
      best = entry;
      bestScore = score;
    }
  }
  return best;
}

/**
 * Build a resolver that maps a free-form exercise name (e.g. from an imported
 * plan) to the closest catalog exercise with a visual and instructions.
 */
export function createExerciseNameMatcher(
  exercises: ExerciseSummary[],
): (name: string) => ExerciseSummary | null {
  const exercisesById = new Map(exercises.map((exercise) => [exercise.id, exercise]));
  const aliasById = new Map<string, ExerciseSummary>();
  for (const [key, id] of Object.entries(EXERCISE_ALIAS_IDS)) {
    const exercise = exercisesById.get(id);
    if (exercise) aliasById.set(key, exercise);
  }

  const entries: IndexedExerciseName[] = exercises
    .map((exercise) => {
      const coreTokens = Array.from(new Set(exerciseNameTokens(exercise.name)));
      const parenTokens = Array.from(
        new Set(exerciseNameTokens(extractParentheticalText(exercise.name))),
      );
      const tokens = Array.from(new Set([...coreTokens, ...parenTokens]));
      return {
        exercise,
        nameText: exercise.name.toLowerCase(),
        coreTokens: new Set(coreTokens),
        parenTokens: new Set(parenTokens),
        tokens: new Set(tokens),
        tokenKey: [...coreTokens].sort().join(" "),
        rawTokens: new Set(rawNameTokens(exercise.name)),
      };
    })
    .filter((entry) => entry.tokens.size > 0);

  const exactByTokenKey = new Map<string, IndexedExerciseName[]>();
  for (const entry of entries) {
    const list = exactByTokenKey.get(entry.tokenKey) ?? [];
    list.push(entry);
    exactByTokenKey.set(entry.tokenKey, list);
  }
  const cache = new Map<string, ExerciseSummary | null>();

  return (name: string): ExerciseSummary | null => {
    const cacheKey = name.trim().toLowerCase();
    if (!cacheKey) return null;
    if (cache.has(cacheKey)) return cache.get(cacheKey) ?? null;

    const key = aliasKey(name);
    if (UNMATCHED_EXERCISE_NAMES.has(key)) {
      cache.set(cacheKey, null);
      return null;
    }
    const alias = /[(\[]/.test(name) ? undefined : aliasById.get(key);
    if (alias) {
      cache.set(cacheKey, alias);
      return alias;
    }

    const baseTokens = Array.from(new Set(exerciseNameTokens(name)));
    const parenTokens = Array.from(
      new Set(exerciseNameTokens(extractParentheticalText(name))),
    );
    const queryTokens = baseTokens.length > 0 ? baseTokens : parenTokens;
    if (queryTokens.length === 0) {
      cache.set(cacheKey, null);
      return null;
    }
    const querySet = new Set([...queryTokens, ...parenTokens]);
    const queryParenTokens = new Set(parenTokens);
    const queryRawTokens = new Set(rawNameTokens(name));
    const queryKey = [...queryTokens].sort().join(" ");
    if (parenTokens.length === 0) {
      const exactList = exactByTokenKey.get(queryKey);
      if (exactList && exactList.length > 0) {
        const chosen = pickBestExact(
          exactList,
          queryRawTokens,
          name.trim().toLowerCase(),
        );
        cache.set(cacheKey, chosen.exercise);
        return chosen.exercise;
      }
    }

    const normalizedQuery = name.trim().toLowerCase();
    let best: {
      exercise: ExerciseSummary;
      score: number;
      extraCount: number;
      charDelta: number;
    } | null = null;

    for (const entry of entries) {
      let matched = 0;
      for (const token of queryTokens) {
        if (entry.tokens.has(token)) matched += 1;
      }
      if (matched === 0) continue;
      const coverage = matched / queryTokens.length;
      if (coverage < 0.65) continue;

      let extraCount = 0;
      let disfavored = 0;
      let preferred = 0;
      for (const token of entry.coreTokens) {
        if (querySet.has(token)) continue;
        extraCount += 1;
        if (DISFAVORED_EXTRA_TOKENS.has(token)) disfavored += 1;
        preferred += PREFERRED_EXTRA_WEIGHTS[token] ?? 0;
      }

      let conflicts = 0;
      for (const group of OPPOSITE_GROUPS) {
        const queryMembers = group.filter((token) => querySet.has(token));
        if (queryMembers.length === 0) continue;
        for (const token of entry.tokens) {
          if (group.includes(token) && !querySet.has(token)) {
            conflicts += 1;
          }
        }
      }

      let matchedParenTokens = 0;
      if (queryParenTokens.size > 0) {
        for (const token of queryParenTokens) {
          if (entry.tokens.has(token)) matchedParenTokens += 1;
        }
      }

      const rawExtras = rawExtrasCount(entry, queryRawTokens);
      const exactTextBonus = entry.nameText === normalizedQuery ? 2000 : 0;
      const score =
        exactTextBonus +
        coverage * 1000 +
        matchedParenTokens * 60 -
        extraCount * 14 +
        preferred -
        disfavored * 8 -
        conflicts * 55 -
        rawExtras * 2.5;
      const charDelta = Math.abs(entry.exercise.name.length - name.trim().length);

      if (
        !best ||
        score > best.score ||
        (score === best.score &&
          (extraCount < best.extraCount ||
            (extraCount === best.extraCount && charDelta < best.charDelta)))
      ) {
        best = {
          exercise: entry.exercise,
          score,
          extraCount,
          charDelta,
        };
      }
    }

    const result = best?.exercise ?? null;
    cache.set(cacheKey, result);
    return result;
  };
}
