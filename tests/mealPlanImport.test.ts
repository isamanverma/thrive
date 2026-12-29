import {
  buildImportedMealDrafts,
  localDateFromKey,
  MealPlanImportError,
  nextMondayDateKey,
  parseMealPlanImport,
  validateMealPlanImport,
} from "../src/lib/mealPlanImport";
import {
  buildMealPlanGeneratorPrompt,
  MEAL_PLAN_GENERATOR_PROMPT,
} from "../src/lib/mealPlanImportPrompt";

const DAY_LABELS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

function validMeal(overrides: Record<string, unknown> = {}) {
  return {
    slot: "breakfast",
    title: "Greek yogurt bowl with berries",
    ingredients: [
      { name: "Greek yogurt", amount: 200, unit: "g", calories: 130 },
      { name: "Mixed berries", amount: 100, unit: "g", calories: 50 },
      { name: "Granola", amount: 30, unit: "g", calories: 120 },
    ],
    macros: { calories: 320, protein: 22, carbs: 38, fat: 8 },
    assumptions: [
      { label: "Portion", value: "1 medium bowl", confidence: "medium" },
    ],
    ...overrides,
  };
}

function validPlan(overrides: Record<string, unknown> = {}) {
  return {
    planName: "Weekly meal plan",
    days: DAY_LABELS.map((label, index) => ({
      label,
      meals: [validMeal({ title: `Day ${index + 1} bowl` })],
    })),
    ...overrides,
  };
}

function issuesFor(value: unknown): string[] {
  try {
    parseMealPlanImport(JSON.stringify(value));
  } catch (error) {
    if (error instanceof MealPlanImportError) return error.issues;
    throw error;
  }
  throw new Error("Expected validation to fail");
}

describe("MEAL_PLAN_GENERATOR_PROMPT", () => {
  const prompt = MEAL_PLAN_GENERATOR_PROMPT;

  it("is the full updated Meal Plan Generator template with dynamic target tokens", () => {
    expect(prompt.startsWith("# Meal Plan Generator")).toBe(true);
    expect(prompt.endsWith("return ONLY the complete JSON object. Nothing else.")).toBe(true);
    expect(prompt.length).toBeGreaterThan(9000);
    expect(prompt).toContain("- Calories: {{CALORIES}}");
    expect(prompt).toContain("- Protein: {{PROTEIN}}");
    expect(prompt).toContain("- Carbs: {{CARBS}}");
    expect(prompt).toContain("- Fat: {{FAT}}");
    expect(prompt).not.toContain("- Calories: 1600 kcal\n- Protein: 120 g");
  });

  it("includes the critical one-question-per-response interaction rule", () => {
    expect(prompt).toContain("# CRITICAL INTERACTION RULE");
    expect(prompt).toContain(
      "**Ask EXACTLY ONE question per response during information gathering.**",
    );
    expect(prompt).toContain(
      "Never ask multiple clarification questions in one message",
    );
    expect(prompt).toContain("# Step 2: Sequential Questioning Protocol");
    expect(prompt).toContain("**Question 2 of approximately 7**");
    expect(prompt).toContain("**Question 3 of approximately 7**");
    expect(prompt).toContain("*Approximately 5 questions remaining.*");
  });

  it("covers Thrive context, both modes and final requirements confirmation", () => {
    expect(prompt).toContain("# Your Thrive Context");
    expect(prompt).toContain(
      "The user's current daily targets from their Thrive profile",
    );
    expect(prompt).toContain("Never silently change the user's nutritional targets.");
    expect(prompt).toContain("# Step 1: Determine the Mode");
    expect(prompt).toContain("# Mode A: Convert Existing Meal Plan");
    expect(prompt).toContain("# Mode B: Create a New Meal Plan");
    expect(prompt).toContain("# Step 3: Finalize Requirements");
    expect(prompt).toContain("**Requirements collected.**");
    expect(prompt).toContain("Should I proceed with these requirements?");
    expect(prompt).toContain(
      "Respect the user's food preferences rather than designing an idealized diet they cannot realistically follow.",
    );
  });

  it("specifies 7 days, slots, ingredients, macros, assumptions and JSON output", () => {
    expect(prompt).toContain("# Step 4: Meal Plan Generation Rules");
    expect(prompt).toContain("Generate exactly 7 days, Monday through Sunday.");
    expect(prompt).toContain("  - breakfast\n  - lunch\n  - snack\n  - dinner");
    expect(prompt).toContain("`name`: Ingredient name.");
    expect(prompt).toContain(
      "`calories`: Estimated calories contributed by that ingredient.",
    );
    expect(prompt).toContain("- `calories`\n- `protein`\n- `carbs`\n- `fat`");
    expect(prompt).toContain("- `label`\n- `value`\n- `confidence`");
    expect(prompt).toContain("Do not falsely claim exact nutritional precision.");
    expect(prompt).toContain("# Step 5: Final JSON Output");
    expect(prompt).toContain('"planName": "Weekly meal plan"');
    expect(prompt).toContain('"label": "Monday"');
    expect(prompt).toContain("# Step 6: Final Validation Checklist");
    expect(prompt).toContain("Exactly 7 days are present.");
    expect(prompt).toContain("Use plain numbers, not strings");
    expect(prompt).toContain(
      "Ingredient calories reasonably reconcile with meal calories.",
    );
    expect(prompt).toContain(
      "No meals, ingredients, or quantities have been unnecessarily changed when converting an existing plan.",
    );
    expect(prompt).toContain(
      "After all requirements have been confirmed, return ONLY the complete JSON object. Nothing else.",
    );
  });
});

describe("buildMealPlanGeneratorPrompt", () => {
  it("injects dynamic Thrive targets into the context section", () => {
    const first = buildMealPlanGeneratorPrompt({
      calories: 1600,
      protein: 120,
      carbs: 155,
      fat: 45,
    });
    expect(first).toContain("# Your Thrive Context");
    expect(first).toContain(
      "- Calories: 1600 kcal\n- Protein: 120 g\n- Carbs: 155 g\n- Fat: 45 g",
    );
    expect(first).not.toContain("{{CALORIES}}");
    expect(first).not.toContain("{{PROTEIN}}");
    expect(first).not.toContain("{{CARBS}}");
    expect(first).not.toContain("{{FAT}}");
    expect(first.indexOf("# Your Thrive Context")).toBeLessThan(
      first.indexOf("# Step 1: Determine the Mode"),
    );
    expect(first.startsWith("# Meal Plan Generator")).toBe(true);
    expect(first.endsWith("return ONLY the complete JSON object. Nothing else.")).toBe(true);

    const second = buildMealPlanGeneratorPrompt({
      calories: 2230.4,
      protein: 175.2,
      carbs: 210,
      fat: 80,
    });
    const contextSection = second.slice(
      0,
      second.indexOf("# Step 1: Determine the Mode"),
    );
    expect(contextSection).toContain(
      "- Calories: 2230 kcal\n- Protein: 175 g\n- Carbs: 210 g\n- Fat: 80 g",
    );
    expect(contextSection).not.toContain("1600");
  });

  it("uses 'not set' placeholders when targets are missing", () => {
    const missing = buildMealPlanGeneratorPrompt(null);
    expect(missing).toContain("- Calories: not set");
    expect(missing).toContain("- Protein: not set");
    expect(missing).toContain("- Carbs: not set");
    expect(missing).toContain("- Fat: not set");
    expect(missing).not.toContain("{{CALORIES}}");
    expect(
      buildMealPlanGeneratorPrompt({ calories: 0, protein: 10 }),
    ).toContain("- Calories: 0 kcal\n- Protein: 10 g");
  });
});

describe("validateMealPlanImport / parseMealPlanImport", () => {
  it("accepts the canonical 7-day schema", () => {
    const result = validateMealPlanImport(validPlan());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.plan.planName).toBe("Weekly meal plan");
    expect(result.plan.days).toHaveLength(7);
    expect(result.plan.mealCount).toBe(7);
    expect(result.plan.days[0].label).toBe("Monday");
    expect(result.plan.days[6].label).toBe("Sunday");
    expect(result.plan.days[0].meals[0].ingredients[0]).toEqual({
      name: "Greek yogurt",
      amount: 200,
      unit: "g",
      calories: 130,
    });
    expect(result.plan.days[0].meals[0].assumptions[0]).toEqual({
      label: "Portion",
      value: "1 medium bowl",
      confidence: "medium",
    });
  });

  it("parses canonical JSON wrapped in prose and code fences", () => {
    const raw = `Here is your plan!\n\`\`\`json\n${JSON.stringify(validPlan({ planName: "Cut week" }))}\n\`\`\`\nEnjoy.`;
    const parsed = parseMealPlanImport(raw);
    expect(parsed.planName).toBe("Cut week");
    expect(parsed.days).toHaveLength(7);
    expect(parsed.mealCount).toBe(7);
  });

  it("canonicalizes weekday label casing", () => {
    const plan = validPlan();
    plan.days[0].label = "monday";
    const parsed = parseMealPlanImport(JSON.stringify(plan));
    expect(parsed.days[0].label).toBe("Monday");
  });

  it("throws a friendly error for empty or invalid JSON", () => {
    expect(() => parseMealPlanImport("   ")).toThrow(MealPlanImportError);
    expect(() => parseMealPlanImport("not json at all")).toThrow(
      /valid JSON/,
    );
    expect(() => parseMealPlanImport("{broken")).toThrow(MealPlanImportError);
  });

  it("rejects wrong roots, missing planName and extra root properties", () => {
    expect(issuesFor(null)[0]).toMatch(/Root must be a single JSON object/);
    expect(issuesFor([])[0]).toMatch(/Root must be a single JSON object/);
    expect(issuesFor({ days: validPlan().days })[0]).toMatch(
      /planName: required/,
    );
    expect(issuesFor(validPlan({ planName: 12 }))[0]).toMatch(
      /planName: required/,
    );
    expect(
      issuesFor(validPlan({ extra: true })).some((issue) =>
        /unexpected property "extra"/.test(issue),
      ),
    ).toBe(true);
  });

  it("accepts a 1-day plan in the same schema", () => {
    const singleDay = validPlan({
      planName: "One day plan",
      days: [{ label: "Day 1", meals: [validMeal()] }],
    });
    const parsed = parseMealPlanImport(JSON.stringify(singleDay));
    expect(parsed.planName).toBe("One day plan");
    expect(parsed.days).toHaveLength(1);
    expect(parsed.days[0].label).toBe("Day 1");
    expect(parsed.mealCount).toBe(1);

    const weekdayLabel = validPlan({
      days: [{ label: "monday", meals: [validMeal()] }],
    });
    expect(parseMealPlanImport(JSON.stringify(weekdayLabel)).days[0].label).toBe(
      "Monday",
    );

    expect(
      issuesFor(validPlan({ days: [{ label: "  ", meals: [validMeal()] }] })),
    ).toEqual(["days[0].label: required non-empty string."]);
  });

  it("requires either 1 day or 7 days labeled Monday through Sunday in order", () => {
    const sixDays = validPlan();
    sixDays.days = sixDays.days.slice(0, 6);
    expect(issuesFor(sixDays).join(" ")).toMatch(
      /either 1 day or 7 days \(Monday to Sunday\); found 6/,
    );

    const twoDays = validPlan();
    twoDays.days = twoDays.days.slice(0, 2);
    expect(issuesFor(twoDays).join(" ")).toMatch(
      /either 1 day or 7 days \(Monday to Sunday\); found 2/,
    );

    const eightDays = validPlan();
    eightDays.days = [
      ...eightDays.days,
      { label: "Monday", meals: [validMeal()] },
    ];
    expect(issuesFor(eightDays).join(" ")).toMatch(
      /either 1 day or 7 days \(Monday to Sunday\); found 8/,
    );

    expect(issuesFor(validPlan({ days: "nope" }))[0]).toMatch(
      /days: required array/,
    );

    expect(issuesFor(validPlan({ days: [] })).join(" ")).toMatch(
      /either 1 day or 7 days \(Monday to Sunday\); found 0/,
    );

    const wrongLabel = validPlan();
    wrongLabel.days[0].label = "Day 1";
    expect(issuesFor(wrongLabel).join(" ")).toMatch(
      /days\[0\]\.label: must be "Monday"/,
    );

    const swapped = validPlan();
    swapped.days = [swapped.days[1], swapped.days[0], ...swapped.days.slice(2)];
    expect(issuesFor(swapped).join(" ")).toMatch(/"Tuesday"/);
  });

  it("validates meal slots, titles, duplicates and meal array limits", () => {
    const badSlot = validPlan();
    badSlot.days[0].meals[0].slot = "supper";
    expect(issuesFor(badSlot).join(" ")).toMatch(
      /slot must be one of breakfast, lunch, snack, dinner/,
    );

    const upperSlot = validPlan();
    upperSlot.days[0].meals[0].slot = "Breakfast";
    expect(issuesFor(upperSlot).join(" ")).toMatch(/lowercase/);

    const missingTitle = validPlan();
    missingTitle.days[1].meals[0].title = "   ";
    expect(issuesFor(missingTitle).join(" ")).toMatch(
      /Monday|Tuesday · meal 1: title must be a non-empty string/,
    );

    const duplicateSlot = validPlan();
    duplicateSlot.days[0].meals.push(
      validMeal({ title: "Second breakfast" }),
    );
    expect(issuesFor(duplicateSlot).join(" ")).toMatch(
      /duplicate "breakfast" slot on Monday/,
    );

    const emptyMeals = validPlan();
    emptyMeals.days[2].meals = [];
    expect(issuesFor(emptyMeals).join(" ")).toMatch(
      /must contain at least one meal/,
    );

    const tooManyMeals = validPlan();
    tooManyMeals.days[0].meals = [
      validMeal({ slot: "breakfast", title: "B" }),
      validMeal({ slot: "lunch", title: "L" }),
      validMeal({ slot: "snack", title: "S" }),
      validMeal({ slot: "dinner", title: "D" }),
      validMeal({ slot: "lunch", title: "L2" }),
    ];
    expect(issuesFor(tooManyMeals).join(" ")).toMatch(
      /at most 4 meals \(one per slot\)/,
    );
  });

  it("validates ingredient, macro and assumption types strictly", () => {
    const ingredientStringCalories = validPlan();
    ingredientStringCalories.days[0].meals[0].ingredients[0].calories = "130" as unknown as number;
    expect(issuesFor(ingredientStringCalories).join(" ")).toMatch(
      /ingredient 1\.calories: required non-negative number \(plain number, not a string\)/,
    );

    const missing = validPlan();
    delete (missing.days[0].meals[0].ingredients[0] as Record<string, unknown>)
      .calories;
    expect(issuesFor(missing).join(" ")).toMatch(/ingredient 1\.calories/);

    const extraIngredientProp = validPlan();
    (extraIngredientProp.days[0].meals[0].ingredients[0] as Record<string, unknown>).note =
      "nope";
    expect(issuesFor(extraIngredientProp).join(" ")).toMatch(
      /unexpected property "note"/,
    );

    const macroStrings = validPlan();
    macroStrings.days[0].meals[0].macros = {
      calories: "320" as unknown as number,
      protein: 22,
      carbs: 38,
      fat: 8,
    };
    expect(issuesFor(macroStrings).join(" ")).toMatch(
      /macros\.calories: required non-negative number/,
    );

    const missingMacros = validPlan();
    delete (missingMacros.days[0].meals[0] as Record<string, unknown>).macros;
    expect(issuesFor(missingMacros).join(" ")).toMatch(
      /macros must be an object/,
    );

    const noAssumptions = validPlan();
    noAssumptions.days[0].meals[0].assumptions = [];
    expect(issuesFor(noAssumptions).join(" ")).toMatch(
      /assumptions must contain 1-3 items; found 0/,
    );

    const tooManyAssumptions = validPlan();
    tooManyAssumptions.days[0].meals[0].assumptions = Array.from(
      { length: 4 },
      (_, index) => ({
        label: `A${index}`,
        value: "value",
        confidence: "low",
      }),
    );
    expect(issuesFor(tooManyAssumptions).join(" ")).toMatch(
      /assumptions must contain 1-3 items; found 4/,
    );

    const badConfidence = validPlan();
    badConfidence.days[0].meals[0].assumptions[0].confidence = "High";
    expect(issuesFor(badConfidence).join(" ")).toMatch(
      /confidence: must be "low", "medium" or "high"/,
    );

    const extraMealProp = validPlan();
    (extraMealProp.days[0].meals[0] as Record<string, unknown>).note =
      "not allowed";
    expect(issuesFor(extraMealProp).join(" ")).toMatch(
      /unexpected property "note"/,
    );
  });

  it("catches inconsistent ingredient calories and macros", () => {
    const badIngredientSum = validPlan();
    badIngredientSum.days[0].meals[0].ingredients = [
      { name: "Tiny portion", amount: 10, unit: "g", calories: 20 },
    ];
    expect(issuesFor(badIngredientSum).join(" ")).toMatch(
      /ingredient calories sum to 20 kcal, which doesn't match macros\.calories 320 kcal/,
    );

    const badMacros = validPlan();
    badMacros.days[0].meals[0].ingredients = [
      { name: "Large meal", amount: 300, unit: "g", calories: 900 },
    ];
    badMacros.days[0].meals[0].macros = {
      calories: 900,
      protein: 10,
      carbs: 10,
      fat: 5,
    };
    expect(issuesFor(badMacros).join(" ")).toMatch(
      /macros \(10g protein, 10g carbs, 5g fat ≈ 125 kcal\) don't match macros\.calories 900 kcal/,
    );
  });

  it("collects multiple issues at once", () => {
    const plan = validPlan();
    plan.planName = "";
    plan.days[0].meals[0].slot = "brunch";
    plan.days[1].label = "Funday";
    const issues = issuesFor(plan);
    expect(issues.length).toBeGreaterThanOrEqual(3);
    expect(issues.join(" ")).toMatch(/planName: required/);
    expect(issues.join(" ")).toMatch(/slot must be one of/);
    expect(issues.join(" ")).toMatch(/must be "Tuesday"/);
  });
});

describe("buildImportedMealDrafts", () => {
  it("maps Monday–Sunday sequentially from the start date as planned drafts", () => {
    const plan = validPlan();
    plan.days[0].meals.push(
      validMeal({
        slot: "dinner",
        title: "Chicken rice plate",
        ingredients: [
          { name: "Chicken breast", amount: 180, unit: "g", calories: 300 },
          { name: "Rice", amount: 150, unit: "g", calories: 200 },
        ],
        macros: { calories: 560, protein: 48, carbs: 58, fat: 12 },
        assumptions: [
          { label: "Oil", value: "1 tsp", confidence: "low" },
        ],
      }),
    );
    const parsed = parseMealPlanImport(JSON.stringify(plan));
    expect(parsed.mealCount).toBe(8);

    const built = buildImportedMealDrafts(parsed, "2027-01-04");
    expect(built.startDate).toBe("2027-01-04");
    expect(built.endDate).toBe("2027-01-10");
    expect(built.totalMeals).toBe(8);
    expect(built.days).toHaveLength(7);
    expect(built.days.map((day) => day.date)).toEqual([
      "2027-01-04",
      "2027-01-05",
      "2027-01-06",
      "2027-01-07",
      "2027-01-08",
      "2027-01-09",
      "2027-01-10",
    ]);
    expect(built.days[0].meals.map((meal) => meal.slot)).toEqual([
      "breakfast",
      "dinner",
    ]);
    expect(built.days[0].totals).toEqual({
      calories: 880,
      protein: 70,
      carbs: 96,
      fat: 20,
    });
    const breakfast = built.drafts[0];
    expect(breakfast).toMatchObject({
      date: "2027-01-04",
      slot: "breakfast",
      title: "Day 1 bowl",
      completed: false,
      visualMode: "none",
    });
    expect(Number.isNaN(Date.parse(breakfast.timestamp ?? ""))).toBe(false);
    expect(breakfast.assumptions).toHaveLength(1);
  });

  it("maps a 1-day plan onto a single chosen date", () => {
    const parsed = parseMealPlanImport(
      JSON.stringify(
        validPlan({
          planName: "One day",
          days: [{ label: "Day 1", meals: [validMeal()] }],
        }),
      ),
    );
    const built = buildImportedMealDrafts(parsed, "2027-01-07");
    expect(built.startDate).toBe("2027-01-07");
    expect(built.endDate).toBe("2027-01-07");
    expect(built.totalMeals).toBe(1);
    expect(built.days).toHaveLength(1);
    expect(built.days[0]).toMatchObject({
      date: "2027-01-07",
      label: "Day 1",
    });
    expect(built.drafts[0]).toMatchObject({
      date: "2027-01-07",
      slot: "breakfast",
      completed: false,
      visualMode: "none",
    });
  });

  it("rejects an invalid start date", () => {
    const parsed = parseMealPlanImport(JSON.stringify(validPlan()));
    expect(() => buildImportedMealDrafts(parsed, "2027-13-40")).toThrow(
      /valid start date/,
    );
  });
});

describe("schedule date helpers", () => {
  it("computes the next Monday strictly after today", () => {
    expect(nextMondayDateKey("2026-12-29")).toBe("2027-01-04");
    expect(nextMondayDateKey("2026-12-27")).toBe("2026-12-28");
    expect(nextMondayDateKey("2026-12-28")).toBe("2027-01-04");
    expect(nextMondayDateKey("2027-01-02")).toBe("2027-01-04");
  });

  it("parses local date keys and rejects invalid strings", () => {
    const date = localDateFromKey("2027-01-04");
    expect(date).not.toBeNull();
    expect(date?.getFullYear()).toBe(2027);
    expect(date?.getMonth()).toBe(0);
    expect(date?.getDate()).toBe(4);
    expect(localDateFromKey("nope")).toBeNull();
  });
});
