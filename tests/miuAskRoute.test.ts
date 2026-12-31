const mockPrisma: Record<string, any> = {
  user: { findUnique: jest.fn() },
};

jest.mock("../src/lib/prisma", () => ({ prisma: mockPrisma }));

const mockAuth = jest.fn();
jest.mock("@clerk/nextjs/server", () => ({ auth: () => mockAuth() }));

jest.mock("../src/lib/appLogs", () => ({ logAppEvent: jest.fn() }));

const mockLoadMiuContext = jest.fn();
jest.mock("../src/lib/miu/server/context", () => ({
  loadMiuContext: (...args: unknown[]) => mockLoadMiuContext(...args),
}));

const mockStreamOpenCodeChat = jest.fn();
jest.mock("../src/lib/llm", () => {
  const actual = jest.requireActual("../src/lib/llm");
  return {
    ...actual,
    streamOpenCodeChat: (...args: unknown[]) =>
      mockStreamOpenCodeChat(...args),
  };
});

import { NextRequest } from "next/server";
import { LlmError } from "../src/lib/llm";
import { resetMiuAskRateLimit } from "../src/lib/miu/server/rateLimit";

const { POST } = require("../src/app/api/miu/ask/route");

const user = {
  id: "user-1",
  clerkId: "clerk-1",
  weight: 82,
  height: 175,
  age: 30,
  sex: "male",
  activityLevel: "Moderately active",
  goals: "Lose weight",
  diet_preference: "Vegetarian",
  targetCalories: null,
  targetProtein: null,
  targetCarbs: null,
  targetFat: null,
  preferences: { timezone: "Asia/Kolkata" },
};

const context = {
  todayKey: "2026-12-31",
  localTime: "13:30",
  profile: {
    goals: "Lose weight",
    diet: "Vegetarian",
    activityLevel: "Moderately active",
    effectiveWeight: 82,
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
  ],
  streakDays: 3,
  weights: [],
  exercise: { todayItems: [], activities: [], completions: [] },
};

function ask(body: unknown) {
  return POST(
    new NextRequest("http://localhost/api/miu/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
}

async function* chunks(...values: string[]) {
  for (const value of values) yield value;
}

describe("POST /api/miu/ask", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    resetMiuAskRateLimit();
    mockAuth.mockResolvedValue({ userId: "clerk-1" });
    mockPrisma.user.findUnique.mockResolvedValue(user);
    mockLoadMiuContext.mockResolvedValue(context);
  });

  it("rejects unauthenticated requests", async () => {
    mockAuth.mockResolvedValueOnce({ userId: null });
    const res = await ask({ message: "What's left today?" });
    expect(res.status).toBe(401);
    expect(mockLoadMiuContext).not.toHaveBeenCalled();
  });

  it("validates the body and history", async () => {
    expect((await ask({})).status).toBe(400);
    expect((await ask({ message: "   " })).status).toBe(400);
    expect((await ask({ message: "x".repeat(501) })).status).toBe(400);
    expect(
      (
        await ask({
          message: "hello",
          history: [{ role: "system", content: "nope" }],
        })
      ).status,
    ).toBe(400);
    expect((await ask("not json")).status).toBe(400);
  });

  it("returns 404 when the user record is missing", async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce(null);
    const res = await ask({ message: "What's left today?" });
    expect(res.status).toBe(404);
  });

  it("answers instant stats without calling the LLM", async () => {
    const res = await ask({ message: "What's left today?" });
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/plain");
    expect(res.headers.get("x-miu-mode")).toBe("instant");
    const text = await res.text();
    expect(text).toContain("1,200 kcal left today");
    expect(mockStreamOpenCodeChat).not.toHaveBeenCalled();
    expect(mockLoadMiuContext).toHaveBeenCalledWith(user);
  });

  it("streams an LLM answer with history and grounded context", async () => {
    mockStreamOpenCodeChat.mockReturnValueOnce(
      chunks("Try a ", "paneer bowl."),
    );
    const res = await ask({
      message: "Suggest a dinner idea that fits my day",
      history: [
        { role: "user", content: "What did I eat today?" },
        { role: "assistant", content: "You ate oats." },
      ],
    });
    expect(res.status).toBe(200);
    expect(res.headers.get("x-miu-mode")).toBe("llm");
    expect(await res.text()).toBe("Try a paneer bowl.");
    expect(mockStreamOpenCodeChat).toHaveBeenCalledTimes(1);
    const messages = mockStreamOpenCodeChat.mock.calls[0][0] as Array<{
      role: string;
      content: string;
    }>;
    expect(messages).toHaveLength(4);
    expect(messages[0].role).toBe("system");
    expect(messages[0].content).toContain("USER DATA:");
    expect(messages[0].content).toContain("Oats with berries");
    expect(messages[0].content).toContain("Today is 2026-12-31");
    expect(messages[1]).toEqual({
      role: "user",
      content: "What did I eat today?",
    });
    expect(messages[3]).toEqual({
      role: "user",
      content: "Suggest a dinner idea that fits my day",
    });
  });

  it("maps LLM errors to status codes with JSON errors", async () => {
    async function* failing() {
      throw new LlmError("rate limited", 429);
    }
    mockStreamOpenCodeChat.mockReturnValueOnce(failing());
    const res = await ask({ message: "Suggest a dinner idea that fits my day" });
    expect(res.status).toBe(429);
    expect(await res.json()).toEqual({ error: "rate limited" });
  });

  it("returns 502 when the model returns nothing", async () => {
    mockStreamOpenCodeChat.mockReturnValueOnce(chunks());
    const res = await ask({ message: "Suggest a dinner idea that fits my day" });
    expect(res.status).toBe(502);
  });

  it("rate limits after 20 questions in the window", async () => {
    for (let index = 0; index < 20; index += 1) {
      const res = await ask({ message: "What's left today?" });
      expect(res.status).toBe(200);
    }
    const limited = await ask({ message: "What's left today?" });
    expect(limited.status).toBe(429);
    expect(limited.headers.get("Retry-After")).toBeTruthy();
  });
});
