const mockPrisma: Record<string, any> = {
  user: { findUnique: jest.fn() },
  mealEntry: { findMany: jest.fn() },
};

jest.mock("../src/lib/prisma", () => ({ prisma: mockPrisma }));

const mockAuth = jest.fn();
jest.mock("@clerk/nextjs/server", () => ({ auth: () => mockAuth() }));

const mockParseMealMessage = jest.fn();
jest.mock("../src/lib/llm", () => {
  const actual = jest.requireActual("../src/lib/llm");
  return {
    ...actual,
    parseMealMessage: (...args: unknown[]) => mockParseMealMessage(...args),
  };
});

import { LlmError } from "../src/lib/llm";
import { resetParseRateLimit } from "../src/lib/parseRateLimit";
import { addDays } from "../src/lib/mealDate";

const { POST: parseMeal } = require("../src/app/api/meals/parse/route");

const profile = {
  id: "user-1",
  clerkId: "test-user",
  email: "test@example.com",
};

const clarifyingQuestions = [
  {
    id: "q-0",
    question: "Were the 2 spoons of roasted garlic mayo tablespoons or teaspoons?",
    options: [
      { label: "2 teaspoons", caloriesDelta: -100 },
      { label: "2 tablespoons", caloriesDelta: 0 },
    ],
  },
  {
    id: "q-1",
    question: "What kind of bread were the 4 slices — white, whole wheat, or sourdough?",
    options: [
      { label: "White", caloriesDelta: 0 },
      { label: "Whole wheat", caloriesDelta: -20 },
    ],
  },
  {
    id: "q-2",
    question: "Were the eggs fried with oil/butter, or boiled?",
    options: [
      { label: "Fried", caloriesDelta: 0 },
      { label: "Boiled", caloriesDelta: -90 },
    ],
  },
  {
    id: "q-3",
    question: "How much butter did you use?",
    options: [
      { label: "1 tsp", caloriesDelta: 35 },
      { label: "1 tbsp", caloriesDelta: 100 },
      { label: "Skip", caloriesDelta: 0 },
    ],
  },
];

const llmResult = (overrides: Record<string, unknown> = {}) => ({
  draft: {
    date: "2026-12-24",
    slot: "breakfast",
    title: "Eggs and toast",
    ingredients: [
      { name: "eggs", amount: 2, unit: "piece", calories: 140 },
      { name: "toast", amount: 1, unit: "slice", calories: 120 },
      { name: "butter", amount: 1, unit: "tsp", calories: 35 },
    ],
    macros: { calories: 295, protein: 16, carbs: 24, fat: 14 },
    assumptions: [{ label: "butter", value: "1 tsp", confidence: "low" }],
    visualMode: "none",
  },
  clarifyingQuestions,
  readyToCommit: false,
  ...overrides,
});

function makeRequest(body: unknown) {
  return new Request("http://localhost/api/meals/parse", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("POST /api/meals/parse", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    resetParseRateLimit();
    mockAuth.mockResolvedValue({ userId: "test-user" });
    mockPrisma.user.findUnique.mockResolvedValue(profile);
    mockPrisma.mealEntry.findMany.mockResolvedValue([]);
    mockParseMealMessage.mockResolvedValue(llmResult());
  });

  it("returns 401 when unauthenticated", async () => {
    mockAuth.mockResolvedValueOnce({ userId: null });
    const res = await parseMeal(
      makeRequest({ message: "2 eggs and toast" }) as any,
    );
    expect(res.status).toBe(401);
  });

  it("returns 404 when the DB user is missing", async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce(null);
    const res = await parseMeal(
      makeRequest({ message: "2 eggs and toast" }) as any,
    );
    expect(res.status).toBe(404);
  });

  it("validates the request body", async () => {
    const cases = [
      { body: { message: "" } },
      { body: { message: "x".repeat(1001) } },
      { body: { message: "eggs", date: "24-12-2026" } },
      { body: { message: "eggs", slot: "brunch" } },
      { body: { message: "eggs", history: "nope" } },
      {
        body: {
          message: "eggs",
          history: [{ role: "system", content: "nope" }],
        },
      },
      { body: { message: "eggs", currentDraft: "nope" } },
    ];
    for (const { body } of cases) {
      const res = await parseMeal(makeRequest(body) as any);
      expect(res.status).toBe(400);
    }
    expect(mockParseMealMessage).not.toHaveBeenCalled();
  });

  it("returns 400 for invalid JSON", async () => {
    const res = await parseMeal(makeRequest("{bad") as any);
    expect(res.status).toBe(400);
  });

  it("returns the parsed draft, clarifier, options, and passes recent entries", async () => {
    mockPrisma.mealEntry.findMany.mockResolvedValueOnce([
      {
        id: "prev-1",
        userId: "user-1",
        date: "2026-12-23",
        timestamp: new Date("2026-12-23T08:00:00.000Z"),
        slot: "breakfast",
        title: "Oat bowl",
        ingredients: [{ name: "oats", amount: 40, unit: "g" }],
        macros: { calories: 300, protein: 12, carbs: 50, fat: 6 },
        assumptions: [],
        visualUrl: null,
        visualMode: "none",
        chatNote: null,
        transcript: null,
        completed: true,
        sourceEntryId: null,
        createdAt: new Date("2026-12-23T08:00:00.000Z"),
        updatedAt: new Date("2026-12-23T08:00:00.000Z"),
      },
    ]);

    const res = await parseMeal(
      makeRequest({
        message: "2 eggs and toast",
        date: "2026-12-24",
        slot: "breakfast",
        history: [],
      }) as any,
    );
    expect(res.status).toBe(200);
    const json = await res.json();

    expect(json.clarifyingQuestions).toEqual(clarifyingQuestions);
    expect(json.clarifyingQuestions).toHaveLength(4);
    expect(json.readyToCommit).toBe(false);
    expect(json.turnCount).toBe(0);
    expect(json.draft).toMatchObject({
      date: "2026-12-24",
      slot: "breakfast",
      title: "Eggs and toast",
      visualMode: "none",
      chatNote: "2 eggs and toast",
    });
    expect(json.draft.macros).toEqual({
      calories: 295,
      protein: 16,
      carbs: 24,
      fat: 14,
    });
    expect(json.draft.transcript).toEqual([
      { role: "user", content: "2 eggs and toast" },
      {
        role: "assistant",
        content: clarifyingQuestions.map((q) => q.question).join(" "),
      },
    ]);

    expect(mockPrisma.mealEntry.findMany).toHaveBeenCalledWith({
      where: {
        userId: "user-1",
        date: { gte: addDays("2026-12-24", -7), lte: "2026-12-24" },
      },
      orderBy: { timestamp: "desc" },
      take: 10,
    });
    const parseArg = mockParseMealMessage.mock.calls[0][0];
    expect(parseArg.recentEntries).toHaveLength(1);
    expect(parseArg.recentEntries[0].title).toBe("Oat bowl");
    expect(parseArg.recentEntries[0]).not.toHaveProperty("userId");
    expect(parseArg.userContext).toMatchObject({
      goals: null,
      dietPreferences: null,
      activityLevel: null,
      targets: { calories: 2000 },
    });
  });

  it("passes diet, goals, activity, and computed targets to the parser", async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce({
      ...profile,
      age: 30,
      weight: 80,
      height: 180,
      sex: "Male",
      activityLevel: "Moderately Active",
      goals: "Lose Weight",
      diet_preference: "Vegetarian",
    });
    const res = await parseMeal(makeRequest({ message: "2 eggs and toast" }) as any);
    expect(res.status).toBe(200);
    const parseArg = mockParseMealMessage.mock.calls[0][0];
    expect(parseArg.userContext).toMatchObject({
      goals: "Lose Weight",
      dietPreferences: "Vegetarian",
      activityLevel: "Moderately Active",
    });
    expect(parseArg.userContext.targets.calories).toBe(2345);
  });

  it("tolerates empty placeholder fields in currentDraft", async () => {
    const res = await parseMeal(
      makeRequest({
        message:
          "2 egg and 4 bread sandwitch. used 2 spoons of roasted garlic mayo and 2 small sachet of ketchup",
        date: "2026-12-24",
        slot: "snack",
        currentDraft: {
          date: "2026-12-24",
          slot: "snack",
          title: "",
          ingredients: [],
          macros: { calories: 0, protein: 0, carbs: 0, fat: 0 },
          assumptions: [],
          visualMode: "none",
        },
      }) as any,
    );
    expect(res.status).toBe(200);
    expect((await res.json()).draft.title).toBe("Eggs and toast");

    const parseArg = mockParseMealMessage.mock.calls.at(-1)[0];
    expect(parseArg.currentDraft.title).toBeUndefined();
    expect(parseArg.currentDraft.ingredients).toBeUndefined();
    expect(parseArg.currentDraft.slot).toBe("snack");
  });

  it("forces readyToCommit and clears questions after 2 assistant turns", async () => {
    const res = await parseMeal(
      makeRequest({
        message: "a little butter",
        date: "2026-12-24",
        history: [
          { role: "user", content: "2 eggs and toast" },
          { role: "assistant", content: "How much butter?" },
          { role: "user", content: "some" },
          { role: "assistant", content: "How much salt?" },
        ],
      }) as any,
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.turnCount).toBe(2);
    expect(json.readyToCommit).toBe(true);
    expect(json.clarifyingQuestions).toEqual([]);
  });

  it("returns 429 from the rate limiter after 10 requests", async () => {
    for (let i = 0; i < 10; i++) {
      const res = await parseMeal(
        makeRequest({ message: "2 eggs and toast" }) as any,
      );
      expect(res.status).toBe(200);
    }
    const limited = await parseMeal(
      makeRequest({ message: "2 eggs and toast" }) as any,
    );
    expect(limited.status).toBe(429);
    const json = await limited.json();
    expect(json.error).toBe("Too many requests");
    expect(typeof json.retryAfter).toBe("number");
  });

  it("returns 429 when the provider rate limit errors", async () => {
    mockParseMealMessage.mockRejectedValueOnce(
      new LlmError("Free usage limit reached", 429),
    );
    const res = await parseMeal(
      makeRequest({ message: "2 eggs and toast" }) as any,
    );
    expect(res.status).toBe(429);
    expect((await res.json()).error).toBe("Free usage limit reached");
  });

  it("returns 502 on generic LLM failure and 500 when API key is missing", async () => {
    mockParseMealMessage.mockRejectedValueOnce(
      new LlmError("Model returned invalid JSON", 502),
    );
    const bad = await parseMeal(
      makeRequest({ message: "2 eggs and toast" }) as any,
    );
    expect(bad.status).toBe(502);
    expect((await bad.json()).error).toBe("Could not parse meal");

    mockParseMealMessage.mockRejectedValueOnce(
      new LlmError("OPENCODE_API_KEY is not configured", 500),
    );
    const noKey = await parseMeal(
      makeRequest({ message: "2 eggs and toast" }) as any,
    );
    expect(noKey.status).toBe(500);
    expect((await noKey.json()).error).toBe("Meal parsing is not configured");
  });

  it("maps LLM timeouts to 504 with a clear client message", async () => {
    mockParseMealMessage.mockRejectedValueOnce(
      new LlmError("Request timed out", 504),
    );
    const res = await parseMeal(
      makeRequest({ message: "2 eggs and toast" }) as any,
    );
    expect(res.status).toBe(504);
    expect((await res.json()).error).toBe("Meal parsing timed out");
  });
});
