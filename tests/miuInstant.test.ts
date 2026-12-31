import {
  resolveInstantIntent,
  type InstantIntent,
} from "../src/lib/miu/instant";
import { answerInstantIntent } from "../src/lib/miu/server/stats";
import type { MiuContext } from "../src/lib/miu/server/types";

const TODAY = "2026-12-31";

const context: MiuContext = {
  todayKey: TODAY,
  localTime: "13:30",
  profile: {
    goals: "Lose weight",
    diet: "Vegetarian",
    activityLevel: "Moderately active",
    effectiveWeight: 82.4,
  },
  targets: { calories: 1600, protein: 120, carbs: 180, fat: 50 },
  meals: [
    {
      date: TODAY,
      slot: "breakfast",
      title: "Oats with berries",
      calories: 400,
      protein: 30,
      carbs: 40,
      fat: 15,
      completed: true,
    },
    {
      date: TODAY,
      slot: "lunch",
      title: "Paneer bowl",
      calories: 500,
      protein: 25,
      carbs: 45,
      fat: 20,
      completed: false,
    },
    {
      date: "2026-12-30",
      slot: "dinner",
      title: "Dal and rice",
      calories: 600,
      protein: 24,
      carbs: 90,
      fat: 12,
      completed: true,
    },
  ],
  streakDays: 3,
  weights: [
    { date: "2026-12-01", weight: 83.2 },
    { date: "2026-12-30", weight: 82.4 },
  ],
  exercise: {
    todayItems: [
      { name: "Push-ups", completed: true, durationMinutes: 10 },
      { name: "Plank", completed: false, durationMinutes: 5 },
    ],
    activities: [
      {
        date: TODAY,
        title: "Run",
        durationMinutes: 30,
        intensity: "moderate",
      },
    ],
    completions: [{ date: TODAY, name: "Push-ups" }],
  },
};

describe("resolveInstantIntent", () => {
  const cases: Array<[string, InstantIntent | null]> = [
    ["What's left today?", { kind: "calories-left" }],
    ["how many calories do I have left", { kind: "calories-left" }],
    ["How many calories did I eat today?", { kind: "calories-today" }],
    ["protein today", { kind: "macro-today", macro: "protein" }],
    ["How much protein and carbs left?", { kind: "macros-today" }],
    ["what are my daily targets", { kind: "targets" }],
    ["how many calories should I eat", { kind: "targets" }],
    ["what's my streak", { kind: "streak" }],
    ["what's my weight trend", { kind: "weight" }],
    [
      "What did I eat yesterday?",
      { kind: "meals-on", dateKey: "2026-12-30" },
    ],
    [
      "what did I have for lunch",
      { kind: "meals-on", dateKey: TODAY, slot: "lunch" },
    ],
    [
      "what's planned for tomorrow?",
      { kind: "planned-meals", dateKey: "2027-01-01" },
    ],
    ["did I work out today?", { kind: "exercise-today" }],
    ["how much protein in 2 eggs", null],
    ["how many calories did I burn today", null],
    ["Should I try a new recipe this weekend?", null],
  ];

  it.each(cases)("matches %s", (question, expected) => {
    expect(resolveInstantIntent(question, TODAY)).toEqual(expected);
  });
});

describe("answerInstantIntent", () => {
  it("answers calories left with planned note", () => {
    const answer = answerInstantIntent({ kind: "calories-left" }, context);
    expect(answer).toContain("1,200 kcal left today");
    expect(answer).toContain("400 kcal eaten of 1,600 kcal");
    expect(answer).toContain("500 kcal is planned");
  });

  it("answers calories eaten, macros, and targets", () => {
    expect(answerInstantIntent({ kind: "calories-today" }, context)).toContain(
      "You've eaten 400 kcal today across 1 meal",
    );
    expect(answerInstantIntent({ kind: "macros-today" }, context)).toContain(
      "protein 30 g of 120 g · carbs 40 g of 180 g · fat 15 g of 50 g",
    );
    expect(
      answerInstantIntent(
        { kind: "macro-today", macro: "protein" },
        context,
      ),
    ).toBe("Protein today: 30 g of 120 g (90 g left).");
    expect(answerInstantIntent({ kind: "targets" }, context)).toContain(
      "Daily targets: 1,600 kcal · protein 120 g · carbs 180 g · fat 50 g.",
    );
  });

  it("answers streak and weight with 30-day delta", () => {
    expect(answerInstantIntent({ kind: "streak" }, context)).toContain(
      "3 days",
    );
    const weight = answerInstantIntent({ kind: "weight" }, context);
    expect(weight).toContain("82.4 kg");
    expect(weight).toContain("down 0.8 kg");
  });

  it("lists eaten and planned meals for a date", () => {
    expect(
      answerInstantIntent({ kind: "meals-on", dateKey: TODAY }, context),
    ).toBe(
      "Today you ate:\n- Breakfast: Oats with berries — 400 kcal\nTotal: 400 kcal · protein 30 g · carbs 40 g · fat 15 g.",
    );
    expect(
      answerInstantIntent(
        { kind: "meals-on", dateKey: TODAY, slot: "lunch" },
        context,
      ),
    ).toBe("No lunch logged for today.");
    expect(
      answerInstantIntent(
        { kind: "planned-meals", dateKey: TODAY },
        context,
      ),
    ).toBe(
      "Planned for today:\n- Lunch: Paneer bowl — 500 kcal\nTotal: 500 kcal (not counted as eaten).",
    );
    expect(
      answerInstantIntent(
        { kind: "planned-meals", dateKey: "2027-01-01" },
        context,
      ),
    ).toBe("Nothing planned for tomorrow yet.");
  });

  it("answers today's exercise", () => {
    const answer = answerInstantIntent({ kind: "exercise-today" }, context);
    expect(answer).toContain("1 of 2 items done");
    expect(answer).toContain("Push-ups (done), Plank (pending)");
    expect(answer).toContain("Run (30 min)");
  });

  it("handles empty data gracefully", () => {
    const empty: MiuContext = {
      ...context,
      meals: [],
      streakDays: 0,
      weights: [],
      profile: { ...context.profile, effectiveWeight: null },
      exercise: { todayItems: [], activities: [], completions: [] },
    };
    expect(answerInstantIntent({ kind: "streak" }, empty)).toContain(
      "don't have an active meal streak",
    );
    expect(answerInstantIntent({ kind: "weight" }, empty)).toContain(
      "No weight entries yet",
    );
    expect(
      answerInstantIntent({ kind: "meals-on", dateKey: TODAY }, empty),
    ).toBe("No eaten meals logged for today.");
    expect(
      answerInstantIntent({ kind: "exercise-today" }, empty),
    ).toContain("No workout is scheduled for today.");
  });
});
