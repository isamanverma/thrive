import {
  computeTargets,
  FALLBACK_TARGETS,
  getCustomTargets,
  hasCustomTargets,
  isProfileComplete,
  normalizeSex,
  resolveEffectiveWeight,
} from "../src/lib/nutritionTargets";

const baseProfile = {
  age: 30,
  weight: 80,
  height: 180,
  sex: "Male",
  activityLevel: "Moderately Active",
  goals: "Lose Weight",
};

describe("normalizeSex", () => {
  it("handles male, female, other, and unknown values explicitly", () => {
    expect(normalizeSex("Male")).toBe("male");
    expect(normalizeSex(" female ")).toBe("female");
    expect(normalizeSex("Other")).toBe("other");
    expect(normalizeSex("non-binary")).toBe("other");
    expect(normalizeSex("")).toBeNull();
    expect(normalizeSex(null)).toBeNull();
    expect(normalizeSex("unknown")).toBeNull();
  });
});

describe("isProfileComplete", () => {
  it("requires valid age, weight, height and sex", () => {
    expect(isProfileComplete(baseProfile)).toBe(true);
    expect(isProfileComplete({ ...baseProfile, sex: "Other" })).toBe(true);
    expect(isProfileComplete({ ...baseProfile, sex: null })).toBe(false);
    expect(isProfileComplete({ ...baseProfile, age: null })).toBe(false);
    expect(isProfileComplete({ ...baseProfile, weight: 0 })).toBe(false);
    expect(isProfileComplete({ ...baseProfile, height: undefined })).toBe(
      false,
    );
  });
});

describe("resolveEffectiveWeight", () => {
  it("prefers the latest weight log and falls back to profile weight", () => {
    expect(resolveEffectiveWeight(80, 72.4)).toBe(72.4);
    expect(resolveEffectiveWeight(80, null)).toBe(80);
    expect(resolveEffectiveWeight(80, 0)).toBe(80);
    expect(resolveEffectiveWeight(null, 72.4)).toBe(72.4);
    expect(resolveEffectiveWeight(null, null)).toBeNull();
  });
});

describe("computeTargets sex handling", () => {
  it("uses distinct constants for male/female and average for other/missing", () => {
    const male = computeTargets({ ...baseProfile, sex: "Male", goals: null });
    const female = computeTargets({
      ...baseProfile,
      sex: "Female",
      goals: null,
    });
    const other = computeTargets({ ...baseProfile, sex: "Other", goals: null });
    const missing = computeTargets({
      ...baseProfile,
      sex: null,
      goals: null,
    });

    expect(male.calories).toBeGreaterThan(female.calories);
    expect(other).toEqual(missing);
  });

  it("returns fallback targets when required metrics are missing", () => {
    expect(computeTargets({ ...baseProfile, age: null })).toEqual(
      FALLBACK_TARGETS,
    );
    expect(computeTargets({ ...baseProfile, height: 0 })).toEqual(
      FALLBACK_TARGETS,
    );
  });
});

describe("custom targets", () => {
  const custom = {
    targetCalories: 2350,
    targetProtein: 180,
    targetCarbs: 260,
    targetFat: 75,
  };

  it("detects and returns all four custom targets", () => {
    expect(hasCustomTargets(custom)).toBe(true);
    expect(getCustomTargets(custom)).toEqual({
      calories: 2350,
      protein: 180,
      carbs: 260,
      fat: 75,
    });
  });

  it("overrides computed targets even when profile metrics are incomplete", () => {
    expect(computeTargets({ ...custom })).toEqual({
      calories: 2350,
      protein: 180,
      carbs: 260,
      fat: 75,
    });
    expect(computeTargets({ ...custom, ...baseProfile })).toEqual({
      calories: 2350,
      protein: 180,
      carbs: 260,
      fat: 75,
    });
  });

  it("ignores partial custom targets and falls back to computed", () => {
    expect(hasCustomTargets({ targetCalories: 2350 })).toBe(false);
    expect(getCustomTargets({ ...custom, targetFat: null })).toBeNull();
    expect(
      computeTargets({ ...baseProfile, targetCalories: 2350 }),
    ).toEqual(computeTargets(baseProfile));
  });
});
