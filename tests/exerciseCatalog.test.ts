import fs from "fs";
import path from "path";

import {
  EXERCISE_LIBRARY_TOTAL,
  findExerciseSummaryByName,
  getExerciseById,
  getExerciseFacets,
  getExerciseSummary,
  searchExerciseLibrary,
} from "../src/lib/exerciseCatalog";
import {
  enrichExercisePlanItem,
  enrichExercisePlanView,
  validateExerciseLinks,
} from "../src/lib/exercisePlanCatalog";
import {
  parseExercisePlanDraft,
  parseExercisePlanItemPatch,
  toExercisePlanItemView,
  toExercisePlanView,
  ValidationError,
} from "../src/lib/exercisePlans";
import { STARTER_PLAN_TEMPLATES } from "../src/lib/exercisePlanTemplates";
import { EXERCISE_MEDIA_ATTRIBUTION } from "../src/lib/exerciseTypes";
import { GET as listExercises } from "../src/app/api/exercises/route";
import { GET as getExercise } from "../src/app/api/exercises/[id]/route";

const imageRoot = path.join(process.cwd(), "public");

describe("exercise catalog", () => {
  it("loads all 1,324 exercises with local images", () => {
    expect(EXERCISE_LIBRARY_TOTAL).toBe(1324);
    const result = searchExerciseLibrary({ limit: 60 });
    expect(result.total).toBe(1324);
    expect(result.exercises).toHaveLength(60);
    for (const item of result.exercises) {
      expect(item.image.startsWith("/exercises/images/")).toBe(true);
      expect(item.gifUrl).toContain("cdn.jsdelivr.net/gh/hasaneyldrm/exercises-dataset");
    }
  });

  it("returns detail with English steps and instructions", () => {
    const detail = getExerciseById("0025");
    expect(detail).not.toBeNull();
    expect(detail?.name).toBe("Barbell Bench Press");
    expect(detail?.bodyPart).toBe("chest");
    expect(detail?.equipment).toBe("barbell");
    expect(detail?.target).toBe("pectorals");
    expect(detail?.steps.length).toBeGreaterThan(2);
    expect(detail?.instructions).toContain("barbell");
    expect(EXERCISE_MEDIA_ATTRIBUTION).toContain("Gym visual");
  });

  it("searches by name/muscle and filters by body part, equipment, target", () => {
    const byQuery = searchExerciseLibrary({ q: "bench press", limit: 60 });
    expect(byQuery.exercises.some((item) => item.id === "0025")).toBe(true);

    const filtered = searchExerciseLibrary({
      bodyPart: "chest",
      equipment: "barbell",
      target: "pectorals",
      limit: 60,
    });
    expect(filtered.total).toBeGreaterThan(0);
    expect(
      filtered.exercises.every(
        (item) =>
          item.bodyPart === "chest" &&
          item.equipment === "barbell" &&
          item.target === "pectorals",
      ),
    ).toBe(true);

    const empty = searchExerciseLibrary({ q: "not-a-real-exercise-xyz" });
    expect(empty.total).toBe(0);
    expect(empty.exercises).toEqual([]);
  });

  it("supports natural-language semantic search with strict ranking", () => {
    const legPress45 = searchExerciseLibrary({ q: "leg press 45", limit: 60 });
    expect(legPress45.total).toBeGreaterThan(0);
    expect(legPress45.total).toBeLessThan(20);
    expect(legPress45.exercises[0]?.name).toMatch(/45/);
    expect(legPress45.exercises[0]?.name).toMatch(/leg/i);
    expect(legPress45.exercises[0]?.name).toMatch(/press/i);

    const bodyweightLegs = searchExerciseLibrary({
      q: "legs without equipment",
      limit: 60,
    });
    expect(bodyweightLegs.total).toBeGreaterThan(0);
    expect(
      bodyweightLegs.exercises.every((item) => item.equipment === "body weight"),
    ).toBe(true);

    const homeAbs = searchExerciseLibrary({ q: "abs at home", limit: 60 });
    expect(homeAbs.total).toBeGreaterThan(0);
    expect(homeAbs.exercises.every((item) => item.equipment === "body weight")).toBe(
      true,
    );

    const dumbbellChest = searchExerciseLibrary({
      q: "dumbbell chest",
      limit: 60,
    });
    expect(dumbbellChest.total).toBeGreaterThan(0);
    expect(dumbbellChest.exercises.every((item) => item.equipment === "dumbbell")).toBe(
      true,
    );
    expect(dumbbellChest.exercises.every((item) => item.bodyPart === "chest")).toBe(
      true,
    );

    const hamstringStretch = searchExerciseLibrary({
      q: "stretch hamstrings",
      limit: 10,
    });
    expect(hamstringStretch.total).toBeGreaterThan(0);
    expect(hamstringStretch.exercises[0]?.name).toMatch(/hamstring/i);
    expect(hamstringStretch.exercises[0]?.name).toMatch(/stretch/i);

    const benchPress = searchExerciseLibrary({ q: "bench press", limit: 60 });
    expect(benchPress.exercises.some((item) => item.id === "0025")).toBe(true);
    expect(benchPress.total).toBeLessThan(80);
  });

  it("paginates results with limit and offset", () => {
    const first = searchExerciseLibrary({ limit: 10, offset: 0 });
    const second = searchExerciseLibrary({ limit: 10, offset: 10 });
    expect(first.exercises).toHaveLength(10);
    expect(second.exercises).toHaveLength(10);
    expect(first.total).toBe(1324);
    expect(second.total).toBe(1324);
    const firstIds = new Set(first.exercises.map((item) => item.id));
    expect(second.exercises.every((item) => !firstIds.has(item.id))).toBe(true);
  });

  it("exposes facets for all filter groups", () => {
    const facets = getExerciseFacets();
    expect(facets.bodyParts).toContain("chest");
    expect(facets.bodyParts).toContain("cardio");
    expect(facets.equipments).toContain("body weight");
    expect(facets.equipments).toContain("dumbbell");
    expect(facets.targets).toContain("pectorals");
    expect(facets.targets).toContain("abs");
  });

  it("keeps every catalog thumbnail present on disk", () => {
    const result = searchExerciseLibrary({ limit: 60, offset: 0 });
    expect(result.exercises.length).toBeGreaterThan(0);
    for (const sample of result.exercises) {
      expect(fs.existsSync(path.join(imageRoot, sample.image))).toBe(true);
    }
    for (const template of STARTER_PLAN_TEMPLATES) {
      for (const item of template.items) {
        const summary = getExerciseSummary(item.exerciseId);
        expect(summary).not.toBeNull();
        expect(summary?.name).toBe(item.name);
        expect(fs.existsSync(path.join(imageRoot, summary!.image))).toBe(true);
      }
    }
  });

  it("resolves free-form exercise names to catalog visuals", () => {
    expect(findExerciseSummaryByName("Flat Dumbbell Bench Press")?.name).toBe(
      "Dumbbell Bench Press",
    );
    expect(findExerciseSummaryByName("Bench Press")?.name).toBe(
      "Barbell Bench Press",
    );
    expect(findExerciseSummaryByName("Lying Leg Curl Machine")?.name).toBe(
      "Lever Lying Leg Curl",
    );
    expect(findExerciseSummaryByName("Leg Press Machine (High & Wide Stance)")?.name).toMatch(
      /Leg Wide Press$/,
    );
    expect(findExerciseSummaryByName("Dynamic Upper-Body Warm-Up")).toBeNull();
  });

  it("maps ambiguous exercise aliases to faithful catalog matches", () => {
    expect(findExerciseSummaryByName("Lat Pulldown Machine")?.id).toBe("0198");
    expect(findExerciseSummaryByName("Wide Grip Lat Pulldown")?.id).toBe("0150");
    expect(findExerciseSummaryByName("Tricep Pushdown")?.id).toBe("0241");
    expect(findExerciseSummaryByName("Overhead Triceps Extension")?.id).toBe("0194");
    expect(findExerciseSummaryByName("Leg Press")?.id).toBe("0739");
    expect(findExerciseSummaryByName("Hack Squat")?.id).toBe("0743");
    expect(findExerciseSummaryByName("Pec Deck")?.id).toBe("0596");
    expect(findExerciseSummaryByName("Calf Raise")?.id).toBe("1372");
    expect(findExerciseSummaryByName("Squat")?.id).toBe("0043");
    expect(findExerciseSummaryByName("Crunch")?.id).toBe("0274");
    expect(findExerciseSummaryByName("Barbell Shoulder Press")?.id).toBe("0091");
    expect(findExerciseSummaryByName("Chest-Supported Machine Row")?.id).toBe("1350");
    expect(findExerciseSummaryByName("Dumbbell Flye")?.id).toBe("0308");
    expect(findExerciseSummaryByName("Pull Up (Neutral Grip)")?.id).toBe("0651");
    expect(findExerciseSummaryByName("Bodyweight Squat")).toBeNull();
    expect(findExerciseSummaryByName("Jumping Jacks")).toBeNull();
  });
});

describe("exercise plan catalog linkage", () => {
  const baseItem = {
    id: "item-1",
    planId: "plan-1",
    dayOfWeek: 0,
    order: 0,
    name: "Barbell Bench Press",
    exerciseId: "0025",
    category: "strength",
    muscleGroup: "chest",
    sets: 4,
    reps: 8,
    durationMinutes: 10,
    calories: 90,
    notes: null,
    completed: false,
    completedAt: null,
    completions: [],
    createdAt: new Date("2026-12-20T08:00:00.000Z"),
    updatedAt: new Date("2026-12-20T08:00:00.000Z"),
  };

  const basePlan = {
    id: "plan-1",
    userId: "user-1",
    name: "Upper Body",
    focus: "Strength",
    difficulty: "Intermediate",
    durationMinutes: 40,
    frequencyPerWeek: 3,
    description: null,
    isActive: true,
    completed: false,
    completedAt: null,
    createdAt: new Date("2026-12-20T08:00:00.000Z"),
    updatedAt: new Date("2026-12-20T08:00:00.000Z"),
    items: [baseItem],
  };

  it("attaches catalog summary to plan item views through enrichment", () => {
    const view = toExercisePlanView(basePlan as never, {
      dateKey: "2026-12-28",
    });
    expect(view.items[0].exercise).toBeNull();
    const enriched = enrichExercisePlanView(view);
    expect(enriched.items[0].exerciseId).toBe("0025");
    expect(enriched.items[0].exercise).toMatchObject({
      id: "0025",
      name: "Barbell Bench Press",
      bodyPart: "chest",
      equipment: "barbell",
      target: "pectorals",
    });
  });

  it("leaves custom items without a catalog summary", () => {
    const view = toExercisePlanItemView({
      ...baseItem,
      exerciseId: null,
      name: "Custom Move",
    });
    expect(enrichExercisePlanItem(view).exercise).toBeNull();
  });

  it("enriches imported items by name when no exerciseId is set", () => {
    const view = toExercisePlanItemView({
      ...baseItem,
      exerciseId: null,
      name: "Flat Dumbbell Bench Press",
    });
    expect(view.exercise).toBeNull();
    expect(enrichExercisePlanItem(view).exercise).toMatchObject({
      name: "Dumbbell Bench Press",
    });
  });

  it("validates exerciseId format and catalog membership", () => {
    const draft = parseExercisePlanDraft({
      name: "Plan",
      focus: "Strength",
      difficulty: "Beginner",
      durationMinutes: 20,
      frequencyPerWeek: 2,
      items: [
        {
          dayOfWeek: 0,
          name: "Barbell Bench Press",
          exerciseId: "0025",
        },
      ],
    });
    expect(draft.items[0].exerciseId).toBe("0025");
    expect(() => validateExerciseLinks(draft.items)).not.toThrow();

    expect(() =>
      parseExercisePlanDraft({
        name: "Plan",
        focus: "Strength",
        difficulty: "Beginner",
        durationMinutes: 20,
        frequencyPerWeek: 2,
        items: [{ dayOfWeek: 0, name: "Test", exerciseId: "25" }],
      }),
    ).toThrow(ValidationError);

    expect(() =>
      validateExerciseLinks([{ exerciseId: "9999" }]),
    ).toThrow(ValidationError);

    const patch = parseExercisePlanItemPatch({ exerciseId: "0025" });
    expect(patch.exerciseId).toBe("0025");
    const cleared = parseExercisePlanItemPatch({ exerciseId: null });
    expect(cleared.exerciseId).toBeNull();
  });

  it("serves the library search API with validation", async () => {
    const res = await listExercises(
      new Request(
        "http://localhost/api/exercises?q=squat&limit=5&offset=0",
      ) as never,
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.exercises.length).toBeLessThanOrEqual(5);
    expect(json.total).toBeGreaterThan(0);
    expect(Array.isArray(json.facets.bodyParts)).toBe(true);

    const badLimit = await listExercises(
      new Request("http://localhost/api/exercises?limit=999") as never,
    );
    expect(badLimit.status).toBe(400);
  });

  it("serves the exercise detail API", async () => {
    const res = await getExercise(
      new Request("http://localhost/api/exercises/0025") as never,
      { params: Promise.resolve({ id: "0025" }) },
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.exercise.name).toBe("Barbell Bench Press");
    expect(json.attribution).toBe(EXERCISE_MEDIA_ATTRIBUTION);

    const bad = await getExercise(
      new Request("http://localhost/api/exercises/abc") as never,
      { params: Promise.resolve({ id: "abc" }) },
    );
    expect(bad.status).toBe(400);
    const missing = await getExercise(
      new Request("http://localhost/api/exercises/9999") as never,
      { params: Promise.resolve({ id: "9999" }) },
    );
    expect(missing.status).toBe(404);
  });
});
