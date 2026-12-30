export interface ExerciseSemanticRecord {
  id: string;
  name: string;
  bodyPart: string;
  equipment: string;
  target: string;
  muscleGroup: string;
  secondaryMuscles: string[];
}

export interface ExerciseSearchDocument {
  record: ExerciseSemanticRecord;
  nameLower: string;
  nameText: string;
  bodyPartLower: string;
  targetLower: string;
  equipmentLower: string;
  muscleText: string;
  nameTokens: Set<string>;
  bodyPartTokens: Set<string>;
  targetTokens: Set<string>;
  muscleTokens: Set<string>;
}

export interface ExerciseQueryRequirement {
  token: string;
  concepts: string[];
}

export interface ExerciseSemanticQuery {
  phrase: string;
  tokens: string[];
  concepts: string[];
  requirements: ExerciseQueryRequirement[];
  requiredEquipment: string[];
  excludedEquipment: string[];
  hasCriteria: boolean;
}

const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "for",
  "with",
  "to",
  "of",
  "and",
  "or",
  "in",
  "on",
  "at",
  "from",
  "by",
  "me",
  "my",
  "i",
  "you",
  "your",
  "we",
  "want",
  "need",
  "show",
  "give",
  "list",
  "find",
  "some",
  "any",
  "all",
  "best",
  "good",
  "great",
  "exercise",
  "exercises",
  "workout",
  "workouts",
  "routine",
  "routines",
  "move",
  "moves",
  "that",
  "this",
  "which",
  "can",
  "do",
  "does",
  "how",
  "what",
  "please",
  "just",
  "only",
  "like",
  "about",
  "around",
  "is",
  "are",
  "be",
  "more",
  "less",
  "using",
  "use",
  "used",
  "with",
  "body",
  "day",
  "days",
  "today",
  "week",
  "weekly",
  "plan",
  "plans",
  "session",
  "sessions",
  "training",
  "train",
  "gym",
  "muscle",
  "muscles",
  "target",
  "targets",
  "area",
  "part",
  "parts",
]);

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function stemExerciseToken(token: string): string {
  if (token.length <= 3) return token;
  if (token.endsWith("ies") && token.length > 4) {
    return `${token.slice(0, -3)}y`;
  }
  if (/(?:ches|shes|sses|xes|zes)$/.test(token)) {
    return token.slice(0, -2);
  }
  if (token.endsWith("s") && !token.endsWith("ss")) {
    return token.slice(0, -1);
  }
  return token;
}

function tokenize(text: string, skipStopWords = false): string[] {
  const tokens: string[] = [];
  for (const raw of normalizeText(text).split(" ")) {
    if (!raw) continue;
    if (skipStopWords && STOP_WORDS.has(raw)) continue;
    tokens.push(stemExerciseToken(raw));
  }
  return tokens;
}

interface EquipmentGroup {
  key: string;
  terms: string[];
  matches: (equipment: string) => boolean;
}

const EQUIPMENT_GROUPS: EquipmentGroup[] = [
  {
    key: "bodyweight",
    terms: ["body weight", "bodyweight"],
    matches: (equipment) => equipment === "body weight",
  },
  {
    key: "dumbbell",
    terms: ["dumbbell"],
    matches: (equipment) => equipment === "dumbbell",
  },
  {
    key: "barbell",
    terms: ["olympic barbell", "ez barbell", "ez bar", "trap bar", "barbell"],
    matches: (equipment) =>
      equipment.includes("barbell") || equipment === "trap bar",
  },
  {
    key: "cable",
    terms: ["cable", "rope"],
    matches: (equipment) =>
      equipment.includes("cable") || equipment === "rope",
  },
  {
    key: "machine",
    terms: ["machine"],
    matches: (equipment) =>
      equipment.includes("machine") || equipment === "assisted",
  },
  {
    key: "kettlebell",
    terms: ["kettlebell"],
    matches: (equipment) => equipment === "kettlebell",
  },
  {
    key: "band",
    terms: ["resistance band", "band"],
    matches: (equipment) =>
      equipment === "band" || equipment === "resistance band",
  },
  {
    key: "ball",
    terms: ["medicine ball", "stability ball", "bosu ball", "bosu", "ball"],
    matches: (equipment) =>
      equipment.includes("ball") || equipment === "bosu ball",
  },
];

const EQUIPMENT_TERMS: Array<{ key: string; term: string }> = EQUIPMENT_GROUPS.flatMap(
  (group) =>
    group.terms.map((term) => ({
      key: group.key,
      term,
    })),
).sort((a, b) => b.term.length - a.term.length);

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matchesEquipmentGroup(equipmentLower: string, groupKey: string): boolean {
  const group = EQUIPMENT_GROUPS.find((item) => item.key === groupKey);
  return group ? group.matches(equipmentLower) : false;
}

interface ConceptDefinition {
  bodyParts?: string[];
  targets?: string[];
  nameTerms?: string[];
  muscleTerms?: string[];
}

const CONCEPTS: Record<string, ConceptDefinition> = {
  legs: {
    bodyParts: ["upper legs", "lower legs"],
    targets: ["quads", "hamstrings", "glutes", "calves", "adductors", "abductors"],
    nameTerms: [
      "squat",
      "lunge",
      "leg",
      "calf",
      "glute",
      "hamstring",
      "hip thrust",
      "step-up",
      "step up",
      "deadlift",
      "kickback",
      "pistol",
      "skater",
    ],
    muscleTerms: ["quad", "hamstring", "glute", "calve", "adductor", "abductor"],
  },
  arms: {
    bodyParts: ["upper arms", "lower arms"],
    targets: ["biceps", "triceps", "forearms"],
    nameTerms: [
      "triceps",
      "biceps",
      "pushdown",
      "forearm",
      "wrist",
      "hammer",
      "arm",
    ],
    muscleTerms: ["bicep", "tricep", "forearm", "arm"],
  },
  abs: {
    bodyParts: ["waist"],
    targets: ["abs", "obliques", "serratus anterior"],
    nameTerms: [
      "ab",
      "crunch",
      "plank",
      "sit-up",
      "sit up",
      "situp",
      "leg raise",
      "twist",
      "dead bug",
      "hollow",
      "bicycle",
      "air bike",
      "mountain climber",
    ],
    muscleTerms: ["abdominal", "oblique", "core", "waist"],
  },
  back: {
    bodyParts: ["back"],
    targets: ["lats", "upper back", "traps", "spine", "levator scapulae"],
    nameTerms: [
      "row",
      "pull-up",
      "pullup",
      "pull up",
      "pulldown",
      "pull down",
      "deadlift",
      "back extension",
      "lat",
      "shrug",
      "face pull",
      "reverse fly",
    ],
    muscleTerms: ["lat", "rhomboid", "trapez", "lower back", "upper back"],
  },
  chest: {
    bodyParts: ["chest"],
    targets: ["pectorals", "serratus anterior"],
    nameTerms: ["chest", "pec"],
    muscleTerms: ["chest", "pec"],
  },
  shoulders: {
    bodyParts: ["shoulders"],
    targets: ["delts", "traps"],
    nameTerms: [
      "shoulder",
      "overhead press",
      "lateral raise",
      "front raise",
      "rear delt",
      "shrug",
      "face pull",
      "upright row",
    ],
    muscleTerms: ["deltoid", "shoulder", "trapezius"],
  },
  glutes: {
    targets: ["glutes", "abductors"],
    nameTerms: ["glute", "hip thrust", "bridge", "kickback"],
    muscleTerms: ["glute", "hip"],
  },
  hamstrings: {
    targets: ["hamstrings"],
    nameTerms: ["hamstring", "leg curl", "romanian", "good morning"],
    muscleTerms: ["hamstring"],
  },
  quads: {
    targets: ["quads", "adductors"],
    nameTerms: [
      "squat",
      "lunge",
      "leg extension",
      "leg press",
      "quad",
      "step-up",
    ],
    muscleTerms: ["quad"],
  },
  calves: {
    targets: ["calves"],
    nameTerms: ["calf", "calves"],
    muscleTerms: ["calve", "soleus"],
  },
  biceps: {
    targets: ["biceps"],
    nameTerms: ["bicep", "chin-up", "chin up"],
    muscleTerms: ["bicep"],
  },
  triceps: {
    targets: ["triceps"],
    nameTerms: [
      "tricep",
      "pushdown",
      "dip",
      "close-grip",
      "close grip",
      "skull",
    ],
    muscleTerms: ["tricep"],
  },
  forearms: {
    bodyParts: ["lower arms"],
    targets: ["forearms"],
    nameTerms: ["forearm", "wrist", "grip"],
    muscleTerms: ["forearm", "wrist"],
  },
  cardio: {
    bodyParts: ["cardio"],
    targets: ["cardiovascular system"],
    nameTerms: [
      "run",
      "jog",
      "bike",
      "cycle",
      "burpee",
      "jump",
      "mountain climber",
      "skater",
      "elliptical",
      "rope",
      "ski",
      "walk",
      "sprint",
      "rower",
    ],
    muscleTerms: ["cardio", "cardiovascular"],
  },
  stretch: {
    nameTerms: ["stretch", "pose", "yoga", "mobility", "flexibility"],
  },
  mobility: {
    nameTerms: ["mobility", "stretch", "pose", "yoga"],
  },
  push: {
    bodyParts: ["chest", "shoulders"],
    targets: ["pectorals", "delts", "triceps"],
    nameTerms: [
      "bench press",
      "overhead press",
      "shoulder press",
      "push-up",
      "push up",
      "pushup",
      "dip",
      "fly",
      "pushdown",
    ],
    muscleTerms: ["chest", "pectoral", "tricep", "deltoid"],
  },
  pull: {
    bodyParts: ["back"],
    targets: ["lats", "upper back", "biceps", "forearms", "traps"],
    nameTerms: [
      "row",
      "pull",
      "curl",
      "pulldown",
      "chin-up",
      "chin up",
      "lat",
      "face pull",
    ],
    muscleTerms: ["lat", "bicep", "back", "forearm"],
  },
  upper_body: {
    bodyParts: [
      "chest",
      "back",
      "shoulders",
      "upper arms",
      "lower arms",
      "neck",
    ],
    targets: [
      "pectorals",
      "lats",
      "upper back",
      "delts",
      "biceps",
      "triceps",
      "forearms",
      "traps",
    ],
  },
  full_body: {
    nameTerms: [
      "full body",
      "burpee",
      "thruster",
      "clean",
      "snatch",
      "swing",
      "deadlift",
      "squat",
      "lunge",
      "push-up",
      "push up",
    ],
  },
};

const SEMANTIC_PHRASES: Array<[string, string[]]> = [
  ["upper body", ["upper_body"]],
  ["lower body", ["legs"]],
  ["full body", ["full_body"]],
  ["total body", ["full_body"]],
  ["leg day", ["legs"]],
  ["arm day", ["arms"]],
  ["chest day", ["chest"]],
  ["back day", ["back"]],
  ["shoulder day", ["shoulders"]],
  ["core workout", ["abs"]],
  ["fat loss", ["cardio"]],
  ["weight loss", ["cardio"]],
  ["fat burn", ["cardio"]],
  ["burn fat", ["cardio"]],
  ["belly fat", ["abs"]],
  ["love handles", ["abs"]],
  ["six pack", ["abs"]],
  ["warm up", ["mobility"]],
  ["cool down", ["stretch"]],
];

const PHRASE_CONCEPTS: Array<[string, string[]]> = [
  ["bench press", ["chest", "push"]],
  ["overhead press", ["shoulders", "push"]],
  ["shoulder press", ["shoulders", "push"]],
  ["push up", ["chest", "push"]],
  ["push-up", ["chest", "push"]],
  ["pushup", ["chest", "push"]],
  ["pull up", ["back", "pull"]],
  ["pull-up", ["back", "pull"]],
  ["pullup", ["back", "pull"]],
  ["chin up", ["back", "pull", "biceps"]],
  ["chin-up", ["back", "pull", "biceps"]],
  ["sit up", ["abs"]],
  ["sit-up", ["abs"]],
  ["situp", ["abs"]],
  ["leg press", ["legs", "quads"]],
  ["leg curl", ["legs", "hamstrings"]],
  ["leg extension", ["legs", "quads"]],
  ["calf raise", ["legs", "calves"]],
  ["bicep curl", ["arms", "biceps"]],
  ["biceps curl", ["arms", "biceps"]],
  ["tricep extension", ["arms", "triceps"]],
  ["triceps extension", ["arms", "triceps"]],
  ["lat pulldown", ["back", "pull"]],
  ["deadlift", ["back", "legs"]],
  ["squat", ["legs", "glutes", "quads"]],
  ["lunge", ["legs", "glutes", "quads"]],
];

const WORD_CONCEPTS_RAW: Record<string, string[]> = {
  leg: ["legs"],
  arm: ["arms"],
  ab: ["abs"],
  core: ["abs"],
  belly: ["abs"],
  stomach: ["abs"],
  midsection: ["abs"],
  waist: ["abs"],
  back: ["back"],
  lat: ["back"],
  chest: ["chest"],
  pec: ["chest"],
  shoulder: ["shoulders"],
  delt: ["shoulders"],
  glute: ["glutes"],
  butt: ["glutes"],
  booty: ["glutes"],
  hip: ["glutes"],
  hamstring: ["hamstrings"],
  quad: ["quads"],
  thigh: ["quads"],
  calf: ["calves"],
  calve: ["calves"],
  bicep: ["biceps"],
  tricep: ["triceps"],
  forearm: ["forearms"],
  wrist: ["forearms"],
  cardio: ["cardio"],
  conditioning: ["cardio"],
  endurance: ["cardio"],
  hiit: ["cardio"],
  stretch: ["stretch"],
  stretching: ["stretch"],
  flexibility: ["stretch"],
  yoga: ["stretch"],
  mobility: ["mobility"],
  push: ["push"],
  pushing: ["push"],
  pull: ["pull"],
  pulling: ["pull"],
  overhead: ["shoulders", "push"],
  upper: ["upper_body"],
  lower: ["legs"],
  full: ["full_body"],
  total: ["full_body"],
  fat: ["abs", "cardio"],
  loss: ["cardio"],
  weight: ["cardio"],
  burn: ["cardio"],
};

const SEMANTIC_PHRASES_NORMALIZED = SEMANTIC_PHRASES.map(
  ([phrase, concepts]) => [normalizeText(phrase), concepts] as const,
).sort((a, b) => b[0].length - a[0].length);

const PHRASE_CONCEPTS_NORMALIZED = PHRASE_CONCEPTS.map(([phrase, concepts]) => [
  normalizeText(phrase),
  concepts,
] as const).sort((a, b) => b[0].length - a[0].length);

const WORD_CONCEPTS = new Map<string, string[]>();
for (const [word, concepts] of Object.entries(WORD_CONCEPTS_RAW)) {
  for (const token of tokenize(word, true)) {
    const existing = WORD_CONCEPTS.get(token) ?? [];
    WORD_CONCEPTS.set(token, Array.from(new Set([...existing, ...concepts])));
  }
}

function removePhrase(text: string, pattern: RegExp): string {
  return text.replace(pattern, " ").replace(/\s+/g, " ").trim();
}

export function buildExerciseSemanticQuery(raw: string): ExerciseSemanticQuery {
  const normalized = normalizeText(raw);
  if (!normalized) {
    return {
      phrase: "",
      tokens: [],
      concepts: [],
      requirements: [],
      requiredEquipment: [],
      excludedEquipment: [],
      hasCriteria: false,
    };
  }

  let working = normalized;
  const requiredEquipment = new Set<string>();
  const excludedEquipment = new Set<string>();

  // "No equipment / at home" means bodyweight-only.
  const noEquipmentPatterns = [
    /\b(?:no|without|zero|avoid)\s+(?:any\s+)?(?:equipment|gear|weights?)\b/g,
    /\bequipment[-\s]?free\b/g,
    /\b(?:at home|home workout|home workouts|home session|home)\b/g,
  ];
  for (const pattern of noEquipmentPatterns) {
    if (pattern.test(working)) {
      requiredEquipment.add("bodyweight");
      pattern.lastIndex = 0;
      working = removePhrase(working, pattern);
    }
  }

  // Specific exclusions: "without dumbbells", "no machines", etc.
  for (const { key, term } of EQUIPMENT_TERMS) {
    const pattern = new RegExp(
      `\\b(?:no|without|zero|avoid)\\s+(?:any\\s+)?${escapeRegex(term)}s?\\b`,
      "g",
    );
    if (pattern.test(working)) {
      excludedEquipment.add(key);
      pattern.lastIndex = 0;
      working = removePhrase(working, pattern);
    }
  }

  // Positive equipment mentions become a hard equipment filter.
  for (const { key, term } of EQUIPMENT_TERMS) {
    const pattern = new RegExp(`\\b${escapeRegex(term)}s?\\b`, "g");
    if (pattern.test(working)) {
      requiredEquipment.add(key);
      pattern.lastIndex = 0;
      working = removePhrase(working, pattern);
    }
  }

  const concepts = new Set<string>();

  // Semantic phrases like "upper body" / "fat loss" are replaced by concepts,
  // so they don't leave behind literal tokens that can never match.
  for (const [phrase, phraseConcepts] of SEMANTIC_PHRASES_NORMALIZED) {
    const pattern = new RegExp(`\\b${escapeRegex(phrase)}\\b`, "g");
    if (pattern.test(working)) {
      for (const concept of phraseConcepts) concepts.add(concept);
      pattern.lastIndex = 0;
      working = removePhrase(working, pattern);
    }
  }

  for (const [phrase, phraseConcepts] of PHRASE_CONCEPTS_NORMALIZED) {
    if (
      phrase === working ||
      new RegExp(`\\b${escapeRegex(phrase)}\\b`).test(working)
    ) {
      for (const concept of phraseConcepts) concepts.add(concept);
    }
  }

  const tokens = Array.from(new Set(tokenize(working, true)));
  const requirements: ExerciseQueryRequirement[] = [];
  for (const token of tokens) {
    const matched = WORD_CONCEPTS.get(token) ?? [];
    for (const concept of matched) concepts.add(concept);
    requirements.push({ token, concepts: matched });
  }

  const hasCriteria =
    tokens.length > 0 ||
    concepts.size > 0 ||
    requiredEquipment.size > 0 ||
    excludedEquipment.size > 0;

  return {
    phrase: normalized,
    tokens,
    concepts: Array.from(concepts),
    requirements,
    requiredEquipment: Array.from(requiredEquipment),
    excludedEquipment: Array.from(excludedEquipment),
    hasCriteria,
  };
}

export function buildExerciseSearchDocument(
  record: ExerciseSemanticRecord,
): ExerciseSearchDocument {
  const muscleText = normalizeText(
    [record.muscleGroup, ...record.secondaryMuscles].join(" "),
  );
  const nameLower = record.name.toLowerCase();
  const nameText = normalizeText(record.name);
  return {
    record,
    nameLower,
    nameText,
    bodyPartLower: record.bodyPart.toLowerCase(),
    targetLower: record.target.toLowerCase(),
    equipmentLower: record.equipment.toLowerCase(),
    muscleText,
    nameTokens: new Set(tokenize(record.name)),
    bodyPartTokens: new Set(tokenize(record.bodyPart)),
    targetTokens: new Set(tokenize(record.target)),
    muscleTokens: new Set(tokenize(muscleText)),
  };
}

export function exerciseMatchesSemanticEquipment(
  equipmentLower: string,
  query: ExerciseSemanticQuery,
): boolean {
  for (const required of query.requiredEquipment) {
    if (!matchesEquipmentGroup(equipmentLower, required)) return false;
  }
  for (const excluded of query.excludedEquipment) {
    if (matchesEquipmentGroup(equipmentLower, excluded)) return false;
  }
  return true;
}

function matchesToken(
  tokens: Set<string>,
  queryToken: string,
  allowPrefix: boolean,
): boolean {
  if (tokens.has(queryToken)) return true;
  if (!allowPrefix || queryToken.length < 3) return false;
  for (const token of tokens) {
    if (token.startsWith(queryToken)) return true;
  }
  return false;
}

function containsConceptTerm(text: string, term: string): boolean {
  const normalizedTerm = normalizeText(term);
  if (!normalizedTerm) return false;
  return new RegExp(`\\b${escapeRegex(normalizedTerm)}(?:s|es)?\\b`).test(text);
}

function recordMatchesConcept(
  doc: ExerciseSearchDocument,
  concept: string,
): boolean {
  const definition = CONCEPTS[concept];
  if (!definition) return false;
  if (
    definition.bodyParts?.some((bodyPart) =>
      doc.bodyPartLower.includes(bodyPart),
    )
  ) {
    return true;
  }
  if (
    definition.targets?.some((target) => doc.targetLower.includes(target))
  ) {
    return true;
  }
  return Boolean(
    definition.nameTerms?.some((term) =>
      containsConceptTerm(doc.nameText, term),
    ),
  );
}

function tokenMatchesDocument(
  doc: ExerciseSearchDocument,
  token: string,
): boolean {
  const allowPrefix = token.length >= 4;
  return (
    matchesToken(doc.nameTokens, token, allowPrefix) ||
    matchesToken(doc.bodyPartTokens, token, allowPrefix) ||
    matchesToken(doc.targetTokens, token, allowPrefix)
  );
}

export function exerciseMatchesSemanticRequirements(
  doc: ExerciseSearchDocument,
  query: ExerciseSemanticQuery,
): boolean {
  if (query.requirements.length === 0) {
    if (query.concepts.length === 0) return true;
    return query.concepts.some((concept) =>
      recordMatchesConcept(doc, concept),
    );
  }

  return query.requirements.every((requirement) => {
    if (tokenMatchesDocument(doc, requirement.token)) return true;
    return requirement.concepts.some((concept) =>
      recordMatchesConcept(doc, concept),
    );
  });
}

function conceptScore(
  doc: ExerciseSearchDocument,
  concept: string,
): number {
  const definition = CONCEPTS[concept];
  if (!definition) return 0;
  let score = 0;
  if (definition.bodyParts?.includes(doc.bodyPartLower)) score += 35;
  if (definition.targets?.includes(doc.targetLower)) score += 35;
  if (
    definition.bodyParts?.some((bodyPart) =>
      doc.bodyPartLower.includes(bodyPart),
    )
  ) {
    score += 10;
  }
  if (
    definition.targets?.some((target) => doc.targetLower.includes(target))
  ) {
    score += 10;
  }
  if (
    definition.muscleTerms?.some(
      (term) =>
        containsConceptTerm(doc.muscleText, term) ||
        containsConceptTerm(doc.targetLower, term),
    )
  ) {
    score += 15;
  }
  if (
    definition.nameTerms?.some((term) =>
      containsConceptTerm(doc.nameText, term),
    )
  ) {
    score += 25;
  }
  return Math.min(score, 85);
}

export function scoreExerciseSemanticMatch(
  doc: ExerciseSearchDocument,
  query: ExerciseSemanticQuery,
): number {
  let score = 0;

  if (query.phrase.length >= 2 && doc.nameText.includes(query.phrase)) {
    score += 120;
  }

  for (const token of query.tokens) {
    if (matchesToken(doc.nameTokens, token, true)) score += 16;
    if (matchesToken(doc.bodyPartTokens, token, true)) score += 10;
    if (matchesToken(doc.targetTokens, token, true)) score += 10;
    if (matchesToken(doc.muscleTokens, token, true)) score += 6;
  }

  for (const concept of query.concepts) {
    score += conceptScore(doc, concept);
  }

  return score;
}
