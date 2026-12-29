import {
  recalcReceipt,
  withAssumptionPatch,
  withIngredientAmount,
  withIngredientCalories,
} from "../src/lib/mealReceipt";

const macros = { calories: 300, protein: 20, carbs: 30, fat: 10 };

describe("recalcReceipt", () => {
  it("sums ingredient calories and scales macros proportionally", () => {
    const result = recalcReceipt(
      [
        { name: "oats", amount: 40, unit: "g", calories: 150 },
        { name: "banana", amount: 1, unit: "medium", calories: 105 },
      ],
      macros,
    );
    expect(result.ingredientCaloriesKnown).toBe(255);
    expect(result.scaled).toBe(true);
    expect(result.macros).toEqual({
      calories: 255,
      protein: 17,
      carbs: 26,
      fat: 9,
    });
    expect(result.hasUnknownIngredientCalories).toBe(false);
  });

  it("reports unknown calories without changing totals when none are known", () => {
    const result = recalcReceipt(
      [{ name: "oats", amount: 40, unit: "g" }],
      macros,
    );
    expect(result.macros).toEqual(macros);
    expect(result.scaled).toBe(false);
    expect(result.ingredientCaloriesKnown).toBe(0);
    expect(result.hasUnknownIngredientCalories).toBe(true);
  });

  it("sums per-ingredient macros when every ingredient has them", () => {
    const ingredients = [
      {
        name: "paneer",
        amount: 100,
        unit: "g",
        calories: 220,
        protein: 14,
        carbs: 4,
        fat: 16,
      },
      {
        name: "roti",
        amount: 2,
        unit: "roti",
        calories: 260,
        protein: 8,
        carbs: 50,
        fat: 4,
      },
    ];
    const result = recalcReceipt(ingredients, {
      calories: 480,
      protein: 22,
      carbs: 54,
      fat: 20,
    });
    expect(result.macros).toEqual({
      calories: 480,
      protein: 22,
      carbs: 54,
      fat: 20,
    });
    expect(result.scaled).toBe(false);
  });

  it("keeps summed per-ingredient macros aligned after amount edits", () => {
    const ingredients = [
      withIngredientAmount(
        {
          name: "paneer",
          amount: 100,
          unit: "g",
          calories: 220,
          protein: 14,
          carbs: 4,
          fat: 16,
        },
        200,
      ),
      {
        name: "roti",
        amount: 2,
        unit: "roti",
        calories: 260,
        protein: 8,
        carbs: 50,
        fat: 4,
      },
    ];
    const result = recalcReceipt(ingredients, {
      calories: 480,
      protein: 22,
      carbs: 54,
      fat: 20,
    });
    expect(ingredients[0]).toMatchObject({
      calories: 440,
      protein: 28,
      carbs: 8,
      fat: 32,
    });
    expect(result.macros).toEqual({
      calories: 700,
      protein: 36,
      carbs: 58,
      fat: 36,
    });
    expect(result.scaled).toBe(true);
  });

  it("sets calories from ingredients when previous macros had zero calories", () => {
    const result = recalcReceipt(
      [{ name: "oats", amount: 40, unit: "g", calories: 150 }],
      { calories: 0, protein: 5, carbs: 10, fat: 2 },
    );
    expect(result.macros).toEqual({
      calories: 150,
      protein: 5,
      carbs: 10,
      fat: 2,
    });
    expect(result.scaled).toBe(false);
  });
});

describe("ingredient helpers", () => {
  it("scales ingredient calories when amount changes", () => {
    expect(
      withIngredientAmount(
        { name: "ghee", amount: 1, unit: "tsp", calories: 40 },
        2,
      ),
    ).toEqual({ name: "ghee", amount: 2, unit: "tsp", calories: 80 });
    expect(
      withIngredientAmount(
        { name: "ghee", amount: 2, unit: "tsp", calories: 80 },
        0,
      ),
    ).toEqual({ name: "ghee", amount: 0, unit: "tsp", calories: 0 });
    expect(
      withIngredientAmount(
        { name: "oats", amount: 40, unit: "g" },
        60,
      ),
    ).toEqual({ name: "oats", amount: 60, unit: "g" });
  });

  it("scales ingredient macro estimates when amount or calories change", () => {
    expect(
      withIngredientAmount(
        {
          name: "paneer",
          amount: 100,
          unit: "g",
          calories: 220,
          protein: 14,
          carbs: 4,
          fat: 16,
        },
        200,
      ),
    ).toEqual({
      name: "paneer",
      amount: 200,
      unit: "g",
      calories: 440,
      protein: 28,
      carbs: 8,
      fat: 32,
    });

    expect(
      withIngredientCalories(
        {
          name: "ghee",
          amount: 1,
          unit: "tsp",
          calories: 40,
          protein: 0,
          carbs: 0,
          fat: 4.5,
        },
        80,
      ),
    ).toEqual({
      name: "ghee",
      amount: 1,
      unit: "tsp",
      calories: 80,
      protein: 0,
      carbs: 0,
      fat: 9,
    });
  });

  it("sets or clears ingredient calories", () => {
    expect(
      withIngredientCalories(
        { name: "oats", amount: 40, unit: "g", calories: 150 },
        160,
      ),
    ).toMatchObject({ calories: 160 });
    expect(
      withIngredientCalories(
        { name: "oats", amount: 40, unit: "g", calories: 150 },
        null,
      ),
    ).toEqual({ name: "oats", amount: 40, unit: "g" });
  });
});

describe("withAssumptionPatch", () => {
  it("updates label/value/confidence immutably and ignores invalid confidence", () => {
    const assumptions = [
      { label: "ghee", value: "1 tsp", confidence: "low" as const },
      { label: "bread", value: "2 slices", confidence: "medium" as const },
    ];
    const updated = withAssumptionPatch(assumptions, 0, {
      value: " 2 tsp ",
      confidence: "high",
    });
    expect(updated[0]).toEqual({
      label: "ghee",
      value: "2 tsp",
      confidence: "high",
    });
    expect(updated[1]).toEqual(assumptions[1]);
    expect(assumptions[0].value).toBe("1 tsp");

    const unchanged = withAssumptionPatch(assumptions, 0, {
      confidence: null,
    });
    expect(unchanged[0]).toEqual({ label: "ghee", value: "1 tsp" });
    expect(withAssumptionPatch(assumptions, 9, { value: "x" })).toBe(
      assumptions,
    );
  });
});
