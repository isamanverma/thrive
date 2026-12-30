import {
  ExercisePlanImportError,
  parseExercisePlanImport,
} from "../src/lib/exercisePlanImport";
import { buildExercisePlanImportPrompt } from "../src/lib/exercisePlanImportPrompt";

describe("parseExercisePlanImport", () => {
  it("parses a plans array and normalizes fields", () => {
    const result = parseExercisePlanImport(
      JSON.stringify({
        plans: [
          {
            name: "  Push Pull  ",
            focus: "strength",
            difficulty: "intermediate",
            durationMinutes: 40,
            frequencyPerWeek: 3,
            description: "  Upper body  ",
            items: [
              {
                dayOfWeek: "Monday",
                name: " Barbell Bench Press ",
                category: "STRENGTH",
                muscleGroup: " Chest ",
                sets: 4,
                reps: 8,
                durationMinutes: 10,
                calories: 90,
                notes: "  controlled  ",
              },
              {
                day: "Wed",
                name: "Pull-Up",
                sets: null,
                reps: 8,
              },
            ],
          },
        ],
      }),
    );

    expect(result.totalPlans).toBe(1);
    expect(result.totalItems).toBe(2);
    expect(result.plans[0]).toMatchObject({
      name: "Push Pull",
      focus: "Strength",
      difficulty: "Intermediate",
      durationMinutes: 40,
      frequencyPerWeek: 3,
      description: "Upper body",
      isActive: false,
    });
    expect(result.plans[0].items[0]).toMatchObject({
      dayOfWeek: 0,
      order: 0,
      name: "Barbell Bench Press",
      category: "strength",
      muscleGroup: "Chest",
      sets: 4,
      reps: 8,
      durationMinutes: 10,
      calories: 90,
      notes: "controlled",
    });
    expect(result.plans[0].items[1]).toMatchObject({
      dayOfWeek: 2,
      order: 0,
      name: "Pull-Up",
      category: "strength",
      sets: null,
      reps: 8,
    });
  });

  it("accepts a single plan object and export-shaped payloads", () => {
    const single = parseExercisePlanImport(
      JSON.stringify({
        name: "Core",
        items: [{ dayOfWeek: 0, name: "Plank", sets: 3, reps: 30 }],
      }),
    );
    expect(single.totalPlans).toBe(1);
    expect(single.plans[0]).toMatchObject({
      name: "Core",
      focus: "Strength",
      difficulty: "All Levels",
      durationMinutes: 30,
      frequencyPerWeek: 3,
    });

    const exported = parseExercisePlanImport(
      JSON.stringify({
        exportedAt: "2026-12-30T00:00:00.000Z",
        exercisePlans: [
          {
            name: "Exported",
            focus: "Cardio",
            difficulty: "Beginner",
            durationMinutes: 20,
            frequencyPerWeek: 4,
            completed: false,
            items: [
              {
                dayOfWeek: 1,
                order: 0,
                name: "Run",
                category: "cardio",
                completions: [],
              },
            ],
          },
        ],
      }),
    );
    expect(exported.plans[0].name).toBe("Exported");
    expect(exported.plans[0].items[0]).toMatchObject({
      name: "Run",
      category: "cardio",
    });
  });

  it("parses the prompt's exercises/duration/frequency schema", () => {
    const result = parseExercisePlanImport(
      JSON.stringify({
        plans: [
          {
            name: "Push Pull Legs",
            focus: "Muscle Building",
            difficulty: "Intermediate",
            duration: 60,
            frequency: 5,
            description: "A balanced weekly strength training program.",
            exercises: [
              {
                name: "Bench Press",
                day: "Monday",
                sets: 3,
                reps: 10,
                minutes: 10,
                notes: "Maintain controlled movement and proper form.",
              },
            ],
          },
        ],
      }),
    );

    expect(result.totalPlans).toBe(1);
    expect(result.plans[0]).toMatchObject({
      name: "Push Pull Legs",
      focus: "Strength",
      difficulty: "Intermediate",
      durationMinutes: 60,
      frequencyPerWeek: 5,
    });
    expect(result.plans[0].items[0]).toMatchObject({
      name: "Bench Press",
      dayOfWeek: 0,
      sets: 3,
      reps: 10,
      durationMinutes: 10,
      notes: "Maintain controlled movement and proper form.",
    });
  });

  it("reports friendly issues for bad JSON and invalid fields", () => {
    expect(() => parseExercisePlanImport("{bad")).toThrow(
      ExercisePlanImportError,
    );
    expect(() => parseExercisePlanImport("   ")).toThrow(
      ExercisePlanImportError,
    );
    expect(() => parseExercisePlanImport("{}")).toThrow(
      ExercisePlanImportError,
    );

    try {
      parseExercisePlanImport(
        JSON.stringify({
          plans: [
            {
              name: "Bad plan",
              items: [
                {
                  dayOfWeek: 9,
                  name: "Move",
                  sets: 0,
                  reps: 500,
                },
              ],
            },
            { name: "", items: [{ dayOfWeek: 0, name: "Plank" }] },
          ],
        }),
      );
      throw new Error("Expected parse to fail");
    } catch (error) {
      expect(error).toBeInstanceOf(ExercisePlanImportError);
      const issues = (error as ExercisePlanImportError).issues;
      expect(issues.join("\n")).toMatch(/name is required/i);
      expect(issues.join("\n")).toMatch(/dayOfWeek/i);
      expect(issues.join("\n")).toMatch(/sets/i);
      expect(issues.join("\n")).toMatch(/reps/i);
    }
  });
});

describe("buildExercisePlanImportPrompt", () => {
  it("includes the JSON schema and weekday rules", () => {
    const prompt = buildExercisePlanImportPrompt();
    expect(prompt).toContain("Thrive Exercise Plan Generator");
    expect(prompt).toContain('"plans"');
    expect(prompt).toContain('"exercises"');
    expect(prompt).toContain('"day"');
    expect(prompt).toContain("Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday");
    expect(prompt).toContain("one question at a time");
  });
});
