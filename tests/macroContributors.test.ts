import {
  getMacroContributors,
  hasCompleteIngredientMacros,
} from "../src/lib/macroContributors";
import type { Ingredient } from "../src/lib/mealEntry";

const ingredients: Ingredient[] = [
  {
    name: "paneer sabji",
    amount: 1,
    unit: "katori",
    calories: 220,
    protein: 14,
    carbs: 6,
    fat: 16,
  },
  {
    name: "plain tandoori roti",
    amount: 2,
    unit: "roti",
    calories: 260,
    protein: 8,
    carbs: 50,
    fat: 4,
  },
  {
    name: "spiced rice",
    amount: 1,
    unit: "katori",
    calories: 170,
    protein: 4,
    carbs: 32,
    fat: 3,
  },
  {
    name: "dal",
    amount: 1,
    unit: "katori",
    calories: 140,
    protein: 9,
    carbs: 18,
    fat: 2,
  },
  {
    name: "water",
    amount: 1,
    unit: "glass",
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
  },
];

describe("hasCompleteIngredientMacros", () => {
  it("requires at least one ingredient and all three macro fields", () => {
    expect(hasCompleteIngredientMacros([])).toBe(false);
    expect(
      hasCompleteIngredientMacros([
        { name: "oats", amount: 40, unit: "g", calories: 150, protein: 5 },
      ]),
    ).toBe(false);
    expect(hasCompleteIngredientMacros(ingredients)).toBe(true);
  });
});

describe("getMacroContributors", () => {
  it("ranks the highest contributors and excludes zero-contribution ingredients", () => {
    const protein = getMacroContributors(ingredients, "protein");
    expect(protein.available).toBe(true);
    expect(protein.attributedGrams).toBe(35);
    expect(protein.totalContributors).toBe(4);
    expect(protein.top.map((item) => [item.name, item.grams, item.sharePercent])).toEqual([
      ["paneer sabji", 14, 40],
      ["dal", 9, 26],
      ["plain tandoori roti", 8, 23],
    ]);

    const carbs = getMacroContributors(ingredients, "carbs");
    expect(carbs.top[0]).toMatchObject({
      name: "plain tandoori roti",
      grams: 50,
      sharePercent: 47,
    });
    expect(carbs.top.map((item) => item.name)).not.toContain("water");
  });

  it("respects a custom limit while reporting total contributors", () => {
    const fat = getMacroContributors(ingredients, "fat", 1);
    expect(fat.top).toHaveLength(1);
    expect(fat.top[0]).toMatchObject({ name: "paneer sabji", grams: 16 });
    expect(fat.totalContributors).toBe(4);
  });

  it("handles available ingredients where no one contributes a macro", () => {
    const sugar: Ingredient[] = [
      {
        name: "mint",
        amount: 1,
        unit: "cup",
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0,
      },
    ];
    const result = getMacroContributors(sugar, "protein");
    expect(result).toMatchObject({
      available: true,
      top: [],
      totalContributors: 0,
      attributedGrams: 0,
    });
  });

  it("reports unavailable instead of guessing when ingredient macros are missing", () => {
    const legacy: Ingredient[] = [
      { name: "roti", amount: 2, unit: "roti", calories: 260 },
      { name: "dal", amount: 1, unit: "katori", calories: 140 },
    ];
    expect(getMacroContributors(legacy, "protein")).toEqual({
      available: false,
      top: [],
      totalContributors: 0,
      attributedGrams: 0,
    });
  });

  it("breaks ties by ingredient order", () => {
    const tied: Ingredient[] = [
      { name: "first", amount: 1, unit: "g", calories: 10, protein: 5, carbs: 0, fat: 0 },
      { name: "second", amount: 1, unit: "g", calories: 10, protein: 5, carbs: 0, fat: 0 },
    ];
    expect(
      getMacroContributors(tied, "protein").top.map((item) => item.name),
    ).toEqual(["first", "second"]);
  });
});
