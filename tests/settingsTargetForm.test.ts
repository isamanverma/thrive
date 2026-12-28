import {
  activeTargetsFromForm,
  buildTargetPreview,
  targetsFormFromUser,
  targetsPayloadFromForm,
  targetsPayloadFromUser,
  validateTargetsForm,
  type ProfileForm,
  type SettingsUser,
  type TargetsForm,
} from "../src/components/dashboard/settings/profileForm";
import { computeTargets } from "../src/lib/nutritionTargets";

const form: ProfileForm = {
  name: "Ada",
  age: "30",
  weight: "90",
  height: "180",
  sex: "Male",
  activityLevel: "Moderately Active",
  goals: ["Lose Weight"],
  dietPreference: [],
};

const baseUser: SettingsUser = {
  id: "user-1",
  email: "ada@example.com",
  name: "Ada",
  age: 30,
  weight: 90,
  height: 180,
  sex: "Male",
  activityLevel: "Moderately Active",
  goals: "Lose Weight",
  diet_preference: null,
  targetCalories: null,
  targetProtein: null,
  targetCarbs: null,
  targetFat: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

const recommended = { calories: 2000, protein: 150, carbs: 250, fat: 65 };

describe("settings target preview", () => {
  it("uses the latest weigh-in over profile weight for recommended targets", () => {
    const latest = buildTargetPreview(form, { latestWeight: 70 });
    expect(latest.previewTargets).toEqual(
      computeTargets({
        age: 30,
        weight: 70,
        height: 180,
        sex: "Male",
        activityLevel: "Moderately Active",
        goals: "Lose Weight",
      }),
    );
    expect(latest.previewWeight).toBe(70);
    expect(latest.usingLatestWeighIn).toBe(true);
    expect(latest.hasCompleteMetrics).toBe(true);
    expect(latest.bmi).toBeCloseTo(70 / Math.pow(1.8, 2), 5);

    const profileOnly = buildTargetPreview(form);
    expect(profileOnly.previewWeight).toBe(90);
    expect(profileOnly.usingLatestWeighIn).toBe(false);
    expect(profileOnly.previewTargets).toEqual(
      computeTargets({
        age: 30,
        weight: 90,
        height: 180,
        sex: "Male",
        activityLevel: "Moderately Active",
        goals: "Lose Weight",
      }),
    );
    expect(profileOnly.previewTargets).not.toEqual(latest.previewTargets);
  });

  it("ignores non-positive latest weights and incomplete metrics fall back", () => {
    const ignored = buildTargetPreview(form, { latestWeight: 0 });
    expect(ignored.usingLatestWeighIn).toBe(false);
    expect(ignored.previewWeight).toBe(90);

    const empty = buildTargetPreview({
      ...form,
      age: "",
      weight: "",
      height: "",
    });
    expect(empty.hasCompleteMetrics).toBe(false);
    expect(empty.bmi).toBeNull();
    expect(empty.previewTargets).toEqual(computeTargets({}));
  });

  it("maps recommended and custom target forms symmetrically", () => {
    const recommendedForm = targetsFormFromUser(baseUser, recommended);
    expect(recommendedForm).toEqual({
      mode: "recommended",
      calories: "2000",
      protein: "150",
      carbs: "250",
      fat: "65",
    });
    expect(targetsPayloadFromForm(recommendedForm)).toEqual({
      targetCalories: null,
      targetProtein: null,
      targetCarbs: null,
      targetFat: null,
    });
    expect(targetsPayloadFromUser(baseUser)).toEqual({
      targetCalories: null,
      targetProtein: null,
      targetCarbs: null,
      targetFat: null,
    });

    const customUser: SettingsUser = {
      ...baseUser,
      targetCalories: 2200,
      targetProtein: 160,
      targetCarbs: 230,
      targetFat: 70,
    };
    const customForm = targetsFormFromUser(customUser, recommended);
    expect(customForm).toEqual({
      mode: "custom",
      calories: "2200",
      protein: "160",
      carbs: "230",
      fat: "70",
    });
    expect(targetsPayloadFromUser(customUser)).toEqual({
      targetCalories: 2200,
      targetProtein: 160,
      targetCarbs: 230,
      targetFat: 70,
    });
    expect(targetsPayloadFromForm(customForm)).toEqual({
      targetCalories: 2200,
      targetProtein: 160,
      targetCarbs: 230,
      targetFat: 70,
    });
  });

  it("validates custom targets and falls back safely", () => {
    const custom: TargetsForm = {
      mode: "custom",
      calories: "2200",
      protein: "160",
      carbs: "230",
      fat: "70",
    };
    const recommendedForm: TargetsForm = {
      mode: "recommended",
      calories: "2000",
      protein: "150",
      carbs: "250",
      fat: "65",
    };

    expect(validateTargetsForm(recommendedForm)).toBeNull();
    expect(validateTargetsForm(custom)).toBeNull();
    expect(validateTargetsForm({ ...custom, calories: "499" })).toBe(
      "Calories target must be between 500 and 10000.",
    );
    expect(validateTargetsForm({ ...custom, protein: "12.5" })).toBe(
      "Protein target must be a whole number.",
    );
    expect(validateTargetsForm({ ...custom, carbs: "" })).toBe(
      "Carbs target is required.",
    );

    expect(activeTargetsFromForm(recommendedForm, recommended)).toEqual(
      recommended,
    );
    expect(activeTargetsFromForm(custom, recommended)).toEqual({
      calories: 2200,
      protein: 160,
      carbs: 230,
      fat: 70,
    });
    expect(
      activeTargetsFromForm({ ...custom, calories: "0" }, recommended),
    ).toEqual(recommended);
  });
});
