import { buildMiuMessages, buildMiuSystemPrompt, summarizeMiuContext } from "../src/lib/miu/server/prompt";
import type { MiuContext } from "../src/lib/miu/server/types";

const context: MiuContext = {
  todayKey: "2026-12-31",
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
      date: "2026-12-31",
      slot: "breakfast",
      title: "Oats with berries",
      calories: 400,
      protein: 30,
      carbs: 40,
      fat: 15,
      completed: true,
    },
    {
      date: "2026-12-31",
      slot: "lunch",
      title: "Paneer bowl",
      calories: 500,
      protein: 25,
      carbs: 45,
      fat: 20,
      completed: false,
    },
    {
      date: "2026-11-01",
      slot: "dinner",
      title: "Old meal outside window",
      calories: 700,
      protein: 20,
      carbs: 90,
      fat: 25,
      completed: true,
    },
  ],
  streakDays: 3,
  weights: [{ date: "2026-12-30", weight: 82.4 }],
  exercise: {
    todayItems: [
      { name: "Push-ups", completed: true, durationMinutes: 10 },
    ],
    activities: [],
    completions: [{ date: "2026-12-31", name: "Push-ups" }],
  },
};

describe("miu prompt", () => {
  it("summarizes context without PII or out-of-window daily totals", () => {
    const summary = summarizeMiuContext(context) as {
      dailyTotals: Array<{ date: string; eatenKcal: number; plannedKcal: number }>;
      meals: Array<{ title: string }>;
    };
    expect(summary.dailyTotals).toEqual([
      {
        date: "2026-12-31",
        eatenKcal: 400,
        protein: 30,
        carbs: 40,
        fat: 15,
        plannedKcal: 500,
      },
    ]);
    expect(summary.meals.map((meal) => meal.title)).toContain("Paneer bowl");
    expect(JSON.stringify(summary)).not.toContain("@");
  });

  it("builds a plain-text, grounded system prompt", () => {
    const prompt = buildMiuSystemPrompt(context);
    expect(prompt).toContain("You are miu");
    expect(prompt).toContain("USER DATA:");
    expect(prompt).toContain("Plain text only");
    expect(prompt).toContain("Today is 2026-12-31");
    expect(prompt).toContain("Oats with berries");
    expect(prompt).toContain('"calories":1600');
  });

  it("keeps only the last 8 valid history turns before the question", () => {
    const history = Array.from({ length: 12 }, (_, index) => ({
      role: index % 2 === 0 ? ("user" as const) : ("assistant" as const),
      content: `turn-${index}`,
    }));
    const messages = buildMiuMessages(context, history, "current question");
    expect(messages).toHaveLength(1 + 8 + 1);
    expect(messages[0].role).toBe("system");
    expect(messages[1].content).toBe("turn-4");
    expect(messages[8].content).toBe("turn-11");
    expect(messages[9]).toEqual({
      role: "user",
      content: "current question",
    });
  });
});
