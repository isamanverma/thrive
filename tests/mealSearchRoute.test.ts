const mockPrisma: Record<string, any> = {
  user: { findUnique: jest.fn() },
};

jest.mock("../src/lib/prisma", () => ({ prisma: mockPrisma }));

const mockAuth = jest.fn();
jest.mock("@clerk/nextjs/server", () => ({ auth: () => mockAuth() }));

const mockUpdateMealFromSearch = jest.fn();
jest.mock("../src/lib/llm", () => {
  const actual = jest.requireActual("../src/lib/llm");
  return {
    ...actual,
    updateMealFromSearch: (...args: unknown[]) =>
      mockUpdateMealFromSearch(...args),
  };
});

const mockSearchNutritionEvidence = jest.fn();
jest.mock("../src/lib/webSearch", () => ({
  searchNutritionEvidence: (...args: unknown[]) =>
    mockSearchNutritionEvidence(...args),
}));

const mockLogAppEvent = jest.fn();
jest.mock("../src/lib/appLogs", () => ({
  logAppEvent: (...args: unknown[]) => mockLogAppEvent(...args),
}));

import { LlmError } from "../src/lib/llm";
import { resetParseRateLimit } from "../src/lib/parseRateLimit";

const { POST: searchMeal } = require("../src/app/api/meals/search/route");

const profile = {
  id: "user-1",
  clerkId: "test-user",
  email: "test@example.com",
  goals: "Lose Weight",
  diet_preference: "Vegetarian",
  activityLevel: "Moderately Active",
  age: 30,
  weight: 80,
  height: 180,
  sex: "Male",
};

const draft = {
  title: "Greek yogurt bowl",
  ingredients: [
    { name: "Greek yogurt", amount: 170, unit: "g", calories: 150 },
    { name: "granola", amount: 30, unit: "g", calories: 120 },
  ],
  macros: { calories: 270, protein: 18, carbs: 28, fat: 8 },
  assumptions: [{ label: "yogurt", value: "2% plain", confidence: "low" }],
};

const answers = [
  { question: "Which brand of Greek yogurt?", answer: "Fage Total 2%" },
];

const evidence = [
  {
    query: "Fage Total 2% Greek yogurt 170 g calories protein carbs fat",
    ingredient: "Greek yogurt",
    results: [
      {
        title: "Fage Total 2%",
        url: "https://fage.com/products/total-2",
        snippet: "150 calories per 170g cup.",
      },
    ],
    facts: [
      {
        url: "https://fage.com/products/total-2",
        title: "Fage Total 2%",
        snippet: "150 calories per 170g cup.",
        facts: ["Nutrition per 170 g: 150 kcal, protein 20 g"],
      },
    ],
  },
];

const updated = {
  draft: {
    title: "Fage 2% Greek yogurt bowl",
    ingredients: [
      {
        name: "Greek yogurt (Fage Total 2%)",
        amount: 170,
        unit: "g",
        calories: 150,
      },
      { name: "granola", amount: 30, unit: "g", calories: 120 },
    ],
    macros: { calories: 270, protein: 20, carbs: 30, fat: 7 },
    assumptions: [
      { label: "Greek yogurt", value: "Fage Total 2% · per 170g cup" },
    ],
  },
  sources: [
    { title: "Fage Total 2%", url: "https://fage.com/products/total-2" },
  ],
};

function makeRequest(body: unknown) {
  return new Request("http://localhost/api/meals/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("POST /api/meals/search", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    resetParseRateLimit();
    mockAuth.mockResolvedValue({ userId: "test-user" });
    mockPrisma.user.findUnique.mockResolvedValue(profile);
    mockSearchNutritionEvidence.mockResolvedValue(evidence);
    mockUpdateMealFromSearch.mockResolvedValue(updated);
  });

  it("returns 401 when unauthenticated", async () => {
    mockAuth.mockResolvedValueOnce({ userId: null });
    const res = await searchMeal(makeRequest({ draft, answers }) as any);
    expect(res.status).toBe(401);
    expect(mockSearchNutritionEvidence).not.toHaveBeenCalled();
  });

  it("returns 404 when the DB user is missing", async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce(null);
    const res = await searchMeal(makeRequest({ draft, answers }) as any);
    expect(res.status).toBe(404);
  });

  it("validates draft, answers, and JSON body", async () => {
    const cases: unknown[] = [
      [],
      {},
      { draft: "nope", answers: [] },
      { draft, answers: "nope" },
      { draft, answers: Array(9).fill({ question: "q", answer: "a" }) },
      { draft, answers: [{ question: "", answer: "a" }] },
      { draft, answers: [{ question: "q", answer: "" }] },
      { draft, answers: [{ question: "q", answer: "a".repeat(301) }] },
      { draft, answers: [{ question: "q".repeat(301), answer: "a" }] },
      { draft, answers: [null] },
      {
        draft: { ...draft, ingredients: [] },
        answers: [],
      },
    ];
    for (const body of cases) {
      const res = await searchMeal(makeRequest(body) as any);
      expect(res.status).toBe(400);
    }
    const badJson = await searchMeal(makeRequest("{bad") as any);
    expect(badJson.status).toBe(400);
    expect(mockSearchNutritionEvidence).not.toHaveBeenCalled();
    expect(mockUpdateMealFromSearch).not.toHaveBeenCalled();
  });

  it("builds sanitized queries, searches, updates the draft, and returns sources", async () => {
    const res = await searchMeal(makeRequest({ draft, answers }) as any);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      draft: updated.draft,
      sources: updated.sources,
      usedSearch: true,
    });

    const queries = mockSearchNutritionEvidence.mock.calls[0][0];
    expect(queries.length).toBeLessThanOrEqual(4);
    expect(queries[0]).toEqual({
      query: "Fage Total 2% Greek yogurt 170 g calories protein carbs fat",
      ingredient: "Greek yogurt",
    });
    expect(queries.every((item: any) => item.query.length <= 160)).toBe(true);
    expect(queries.every((item: any) => !item.query.includes("http"))).toBe(
      true,
    );

    const updateArg = mockUpdateMealFromSearch.mock.calls[0][0];
    expect(updateArg.draft).toMatchObject({
      title: draft.title,
      ingredients: draft.ingredients,
      assumptions: draft.assumptions,
      macros: draft.macros,
    });
    expect(updateArg.answers).toEqual(answers);
    expect(updateArg.evidence).toEqual(evidence);
    expect(updateArg.userContext).toMatchObject({
      goals: "Lose Weight",
      dietPreferences: "Vegetarian",
      activityLevel: "Moderately Active",
    });
    expect(updateArg.userContext.targets.calories).toBeGreaterThan(0);

    const telemetry = JSON.stringify(mockLogAppEvent.mock.calls);
    expect(telemetry).not.toContain("test@example.com");
    expect(telemetry).not.toContain("Greek yogurt");
    expect(telemetry).not.toContain("Fage");
    expect(mockLogAppEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        event: "meal.search_succeeded",
        context: {
          queryCount: 3,
          evidenceCount: 1,
          sourceCount: 1,
          usedSearch: true,
        },
      }),
    );
  });

  it("tolerates empty search evidence and search exceptions", async () => {
    mockSearchNutritionEvidence.mockResolvedValueOnce([]);
    mockUpdateMealFromSearch.mockResolvedValueOnce({
      ...updated,
      sources: [],
    });
    const res = await searchMeal(makeRequest({ draft, answers }) as any);
    expect(res.status).toBe(200);
    expect((await res.json()).usedSearch).toBe(false);
    expect(mockUpdateMealFromSearch.mock.calls[0][0].evidence).toEqual([]);

    mockSearchNutritionEvidence.mockRejectedValueOnce(new Error("search boom"));
    mockUpdateMealFromSearch.mockResolvedValueOnce({
      ...updated,
      sources: [],
    });
    const res2 = await searchMeal(makeRequest({ draft, answers }) as any);
    expect(res2.status).toBe(200);
    expect((await res2.json()).usedSearch).toBe(false);
  });

  it("reports usedSearch only when evidence has facts and keeps sources consistent", async () => {
    const evidenceWithoutFacts = [
      {
        ...evidence[0],
        facts: [],
      },
    ];
    mockSearchNutritionEvidence.mockResolvedValueOnce(evidenceWithoutFacts);
    mockUpdateMealFromSearch.mockResolvedValueOnce({
      ...updated,
      sources: updated.sources,
      usedSearch: true,
    });
    const res = await searchMeal(makeRequest({ draft, answers }) as any);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.usedSearch).toBe(false);
    expect(json.sources).toEqual([]);
    const event = mockLogAppEvent.mock.calls.find(
      (call) => call[0]?.event === "meal.search_succeeded",
    );
    expect(event?.[0]?.context).toMatchObject({
      usedSearch: false,
      sourceCount: 0,
      evidenceCount: 1,
    });

    mockSearchNutritionEvidence.mockResolvedValueOnce(evidence);
    mockUpdateMealFromSearch.mockResolvedValueOnce({
      ...updated,
      usedSearch: false,
    });
    const res2 = await searchMeal(makeRequest({ draft, answers }) as any);
    expect(res2.status).toBe(200);
    const json2 = await res2.json();
    expect(json2.usedSearch).toBe(false);
    expect(json2.sources).toEqual([]);
  });

  it("maps LLM errors to 429/504/500/502", async () => {
    mockUpdateMealFromSearch.mockRejectedValueOnce(
      new LlmError("Provider limit", 429),
    );
    const limited = await searchMeal(makeRequest({ draft, answers }) as any);
    expect(limited.status).toBe(429);
    expect((await limited.json()).error).toBe("Meal search rate limited");

    mockUpdateMealFromSearch.mockRejectedValueOnce(
      new LlmError("Timed out", 504),
    );
    const timeout = await searchMeal(makeRequest({ draft, answers }) as any);
    expect(timeout.status).toBe(504);
    expect((await timeout.json()).error).toBe("Meal search timed out");

    mockUpdateMealFromSearch.mockRejectedValueOnce(
      new LlmError("OPENCODE_API_KEY is not configured", 500),
    );
    const noKey = await searchMeal(makeRequest({ draft, answers }) as any);
    expect(noKey.status).toBe(500);
    expect((await noKey.json()).error).toBe("Meal search is not configured");

    mockUpdateMealFromSearch.mockRejectedValueOnce(
      new LlmError("Invalid JSON", 502),
    );
    const bad = await searchMeal(makeRequest({ draft, answers }) as any);
    expect(bad.status).toBe(502);
    expect((await bad.json()).error).toBe(
      "Could not update meal from search",
    );

    const telemetry = JSON.stringify(mockLogAppEvent.mock.calls);
    expect(telemetry).not.toContain("test@example.com");
    expect(telemetry).not.toContain("Greek yogurt");
    expect(telemetry).not.toContain("Fage");
  });

  it("returns 429 from the rate limiter after 10 requests", async () => {
    for (let i = 0; i < 10; i += 1) {
      const res = await searchMeal(makeRequest({ draft, answers }) as any);
      expect(res.status).toBe(200);
    }
    const limited = await searchMeal(makeRequest({ draft, answers }) as any);
    expect(limited.status).toBe(429);
    const json = await limited.json();
    expect(json.error).toBe("Too many requests");
    expect(typeof json.retryAfter).toBe("number");
    expect(mockLogAppEvent).toHaveBeenCalledWith(
      expect.objectContaining({ event: "meal.search_rate_limited" }),
    );
  });
});
