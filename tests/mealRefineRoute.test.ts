const mockPrisma: Record<string, any> = {
  user: { findUnique: jest.fn() },
};

jest.mock("../src/lib/prisma", () => ({ prisma: mockPrisma }));

const mockAuth = jest.fn();
jest.mock("@clerk/nextjs/server", () => ({ auth: () => mockAuth() }));

const mockGenerateRefineQuestions = jest.fn();
jest.mock("../src/lib/llm", () => {
  const actual = jest.requireActual("../src/lib/llm");
  return {
    ...actual,
    generateRefineQuestions: (...args: unknown[]) =>
      mockGenerateRefineQuestions(...args),
  };
});

const mockLogAppEvent = jest.fn();
jest.mock("../src/lib/appLogs", () => ({
  logAppEvent: (...args: unknown[]) => mockLogAppEvent(...args),
}));

import { LlmError } from "../src/lib/llm";
import { resetParseRateLimit } from "../src/lib/parseRateLimit";

const { POST: refineMeal } = require("../src/app/api/meals/refine/route");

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

const questions = [
  {
    id: "q-0",
    question: "Which brand of Greek yogurt?",
    reason: "brand",
    ingredientName: "Greek yogurt",
    options: [
      { label: "Generic / homemade" },
      { label: "Store brand" },
      { label: "Restaurant" },
    ],
    allowCustom: true,
  },
  {
    id: "q-1",
    question: "Was yogurt closer to 2% plain?",
    reason: "assumption",
    options: [{ label: "2% plain" }, { label: "Less" }, { label: "More" }],
    allowCustom: false,
  },
];

function makeRequest(body: unknown) {
  return new Request("http://localhost/api/meals/refine", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("POST /api/meals/refine", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    resetParseRateLimit();
    mockAuth.mockResolvedValue({ userId: "test-user" });
    mockPrisma.user.findUnique.mockResolvedValue(profile);
    mockGenerateRefineQuestions.mockResolvedValue(questions);
  });

  it("returns 401 when unauthenticated", async () => {
    mockAuth.mockResolvedValueOnce({ userId: null });
    const res = await refineMeal(makeRequest({ draft }) as any);
    expect(res.status).toBe(401);
    expect(mockGenerateRefineQuestions).not.toHaveBeenCalled();
  });

  it("returns 404 when the DB user is missing", async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce(null);
    const res = await refineMeal(makeRequest({ draft }) as any);
    expect(res.status).toBe(404);
  });

  it("validates the draft and JSON body", async () => {
    const cases: unknown[] = [
      [],
      {},
      { draft: "nope" },
      { draft: { ...draft, title: "" } },
      { draft: { ...draft, ingredients: [] } },
      { draft: { ...draft, assumptions: "bad" } },
      { draft: { ...draft, macros: { calories: 10 } } },
      {
        draft: {
          ...draft,
          ingredients: [{ name: "yogurt", amount: -1, unit: "g" }],
        },
      },
    ];
    for (const body of cases) {
      const res = await refineMeal(makeRequest(body) as any);
      expect(res.status).toBe(400);
    }
    const badJson = await refineMeal(makeRequest("{bad") as any);
    expect(badJson.status).toBe(400);
    expect(mockGenerateRefineQuestions).not.toHaveBeenCalled();
  });

  it("returns normalized refine questions and passes user context", async () => {
    const res = await refineMeal(makeRequest({ draft }) as any);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ questions });

    const arg = mockGenerateRefineQuestions.mock.calls[0][0];
    expect(arg.draft).toMatchObject({
      title: "Greek yogurt bowl",
      ingredients: draft.ingredients,
      assumptions: draft.assumptions,
    });
    expect(arg.userContext).toMatchObject({
      goals: "Lose Weight",
      dietPreferences: "Vegetarian",
      activityLevel: "Moderately Active",
    });
    expect(arg.userContext.targets.calories).toBeGreaterThan(0);

    const telemetry = JSON.stringify(mockLogAppEvent.mock.calls);
    expect(telemetry).not.toContain("test@example.com");
    expect(telemetry).not.toContain("Greek yogurt");
    expect(telemetry).not.toContain("yogurt bowl");
    expect(mockLogAppEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        event: "meal.refine_succeeded",
        context: { questionCount: 2 },
      }),
    );
  });

  it("caps returned questions at 4", async () => {
    mockGenerateRefineQuestions.mockResolvedValueOnce([
      ...questions,
      { ...questions[0], id: "q-2", question: "Third?" },
      { ...questions[0], id: "q-3", question: "Fourth?" },
      { ...questions[0], id: "q-4", question: "Fifth?" },
    ]);
    const res = await refineMeal(makeRequest({ draft }) as any);
    expect(res.status).toBe(200);
    expect((await res.json()).questions).toHaveLength(4);
  });

  it("returns 429 when the provider rate limits", async () => {
    mockGenerateRefineQuestions.mockRejectedValueOnce(
      new LlmError("Provider limit reached", 429),
    );
    const res = await refineMeal(makeRequest({ draft }) as any);
    expect(res.status).toBe(429);
    expect((await res.json()).error).toBe("Meal refine rate limited");
    expect(mockLogAppEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        event: "meal.refine_llm_failed",
        context: { reason: "rate_limited" },
      }),
    );
  });

  it("falls back to deterministic questions on LLM failures", async () => {
    for (const status of [504, 502, 500]) {
      mockGenerateRefineQuestions.mockRejectedValueOnce(
        new LlmError("LLM unavailable", status),
      );
      const res = await refineMeal(makeRequest({ draft }) as any);
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.questions.length).toBeGreaterThanOrEqual(2);
      expect(json.questions.length).toBeLessThanOrEqual(4);
      expect(json.questions[0]).toMatchObject({
        id: "q-0",
        question: "Was yogurt closer to 2% plain?",
        reason: "assumption",
      });
      expect(json.questions.some((q: any) => q.reason === "brand")).toBe(true);
    }
    expect(mockLogAppEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        event: "meal.refine_fallback",
        context: expect.objectContaining({ reason: "timeout" }),
      }),
    );
    const telemetry = JSON.stringify(mockLogAppEvent.mock.calls);
    expect(telemetry).not.toContain("test@example.com");
    expect(telemetry).not.toContain("Greek yogurt");
  });

  it("returns 429 from the rate limiter after 10 requests", async () => {
    for (let i = 0; i < 10; i += 1) {
      const res = await refineMeal(makeRequest({ draft }) as any);
      expect(res.status).toBe(200);
    }
    const limited = await refineMeal(makeRequest({ draft }) as any);
    expect(limited.status).toBe(429);
    const json = await limited.json();
    expect(json.error).toBe("Too many requests");
    expect(typeof json.retryAfter).toBe("number");
    expect(mockLogAppEvent).toHaveBeenCalledWith(
      expect.objectContaining({ event: "meal.refine_rate_limited" }),
    );
  });
});
