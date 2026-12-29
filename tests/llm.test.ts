const mockCreate = jest.fn();
const mockOpenAIConstructor = jest.fn();

jest.mock("openai", () => ({
  __esModule: true,
  default: class MockOpenAI {
    chat = { completions: { create: mockCreate } };
    constructor(options: unknown) {
      mockOpenAIConstructor(options);
    }
  },
}));

import {
  buildMessages,
  callOpenCodeChat,
  DEFAULT_OPENCODE_BASE_URL,
  DEFAULT_OPENCODE_MODEL,
  extractJsonObject,
  LlmError,
  normalizeParseResponse,
  parseMealMessage,
  type ParseLlmInput,
} from "../src/lib/llm";

const baseInput = (overrides: Partial<ParseLlmInput> = {}): ParseLlmInput => ({
  message: "2 eggs and toast",
  date: "2026-12-24",
  slot: "breakfast",
  history: [],
  currentDraft: null,
  recentEntries: [],
  ...overrides,
});

const okCompletion = (content: string) => ({
  choices: [{ message: { role: "assistant", content } }],
});

describe("extractJsonObject", () => {
  it("parses plain JSON and fenced JSON with surrounding text", () => {
    expect(extractJsonObject('{"a":1}')).toEqual({ a: 1 });
    expect(extractJsonObject('```json\n{"title":"Eggs"}\n```')).toEqual({
      title: "Eggs",
    });
    expect(
      extractJsonObject('Sure! {"title":"Eggs"} hope that helps'),
    ).toEqual({ title: "Eggs" });
  });

  it("throws LlmError on empty, non-object, or invalid JSON", () => {
    expect(() => extractJsonObject("   ")).toThrow(LlmError);
    expect(() => extractJsonObject("no json here")).toThrow(LlmError);
    expect(() => extractJsonObject("{bad json}")).toThrow(LlmError);
    expect(() => extractJsonObject("[1,2,3]")).toThrow(LlmError);
  });
});

describe("normalizeParseResponse", () => {
  it("fills defaults and falls back to the existing draft", () => {
    const input = baseInput({
      currentDraft: {
        date: "2026-12-24",
        slot: "lunch",
        title: "Existing",
        ingredients: [{ name: "rice", amount: 1, unit: "bowl" }],
        macros: { calories: 400, protein: 10, carbs: 70, fat: 5 },
        assumptions: [{ label: "oil", value: "1 tsp" }],
      },
    });
    const result = normalizeParseResponse(
      {
        title: "Updated meal",
        ingredients: [{ name: "rice", amount: 1.5, unit: "bowl" }],
        macros: { calories: -10, protein: "bad", carbs: 80, fat: 6 },
        clarifyingQuestions: [],
      },
      input,
    );

    expect(result.draft.date).toBe("2026-12-24");
    expect(result.draft.slot).toBe("lunch");
    expect(result.draft.title).toBe("Updated meal");
    expect(result.draft.ingredients).toEqual([
      { name: "rice", amount: 1.5, unit: "bowl" },
    ]);
    // negative calories clamped to 0, non-number falls back to existing value
    expect(result.draft.macros).toEqual({
      calories: 0,
      protein: 10,
      carbs: 80,
      fat: 6,
    });
    expect(result.draft.assumptions).toEqual([
      { label: "oil", value: "1 tsp" },
    ]);
    expect(result.draft.visualMode).toBe("none");
    expect(result.readyToCommit).toBe(true);
    expect(result.clarifyingQuestions).toEqual([]);
  });

  it("uses the requested date and slot when raw values are invalid", () => {
    const result = normalizeParseResponse(
      { slot: "brunch", date: "nope", ingredients: [], macros: {} },
      baseInput(),
    );
    expect(result.draft.slot).toBe("breakfast");
    expect(result.draft.date).toBe("2026-12-24");
    expect(result.draft.title).toBe("Meal");
  });

  it("normalizes question batches, option strings/objects, signed deltas, and caps limits", () => {
    const result = normalizeParseResponse(
      {
        clarifyingQuestions: [
          {
            question: "Which spoon size?",
            options: [
              "1 tsp",
              { label: "1 tbsp", caloriesDelta: 100 },
              { label: "", caloriesDelta: 5 },
              { label: "Skip", caloriesDelta: -35 },
              "Extra",
              "Ignored",
            ],
          },
          { question: "   " },
          { question: "Which bread?", options: [{ label: "White" }] },
          { question: "Q3" },
          { question: "Q4" },
          { question: "Q5" },
          { question: "Q6 should be dropped" },
        ],
        readyToCommit: true,
      },
      baseInput(),
    );
    expect(result.clarifyingQuestions).toHaveLength(3);
    expect(result.clarifyingQuestions[0]).toEqual({
      id: "q-0",
      question: "Which spoon size?",
      options: [
        { label: "1 tsp" },
        { label: "1 tbsp", caloriesDelta: 100 },
        { label: "Skip", caloriesDelta: -35 },
        { label: "Extra" },
      ],
    });
    expect(result.clarifyingQuestions[1].question).toBe("Which bread?");
    expect(result.clarifyingQuestions[2].question).toBe("Q3");
    // readyToCommit is forced false while questions remain.
    expect(result.readyToCommit).toBe(false);
  });

  it("keeps valid per-ingredient macros and drops invalid values", () => {
    const result = normalizeParseResponse(
      {
        ingredients: [
          {
            name: "paneer",
            amount: 100,
            unit: "g",
            calories: 220,
            protein: 14.4,
            carbs: 4.2,
            fat: 16.6,
          },
          {
            name: "rice",
            amount: 1,
            unit: "cup",
            calories: 170,
            protein: "bad",
            carbs: -4,
            fat: 1.6,
          },
        ],
        macros: { calories: 390, protein: 14, carbs: 4, fat: 18 },
      },
      baseInput(),
    );

    expect(result.draft.ingredients).toEqual([
      {
        name: "paneer",
        amount: 100,
        unit: "g",
        calories: 220,
        protein: 14,
        carbs: 4,
        fat: 17,
      },
      {
        name: "rice",
        amount: 1,
        unit: "cup",
        calories: 170,
        carbs: 0,
        fat: 2,
      },
    ]);
  });

  it("accepts zero clarifying questions when the meal is detailed enough", () => {
    const result = normalizeParseResponse(
      {
        title: "Chicken rice bowl",
        ingredients: [{ name: "chicken breast", amount: 150, unit: "g", calories: 248 }],
        macros: { calories: 248, protein: 46, carbs: 0, fat: 5 },
        clarifyingQuestions: [],
        readyToCommit: true,
      },
      baseInput({ message: "150g grilled chicken breast" }),
    );
    expect(result.clarifyingQuestions).toEqual([]);
    expect(result.readyToCommit).toBe(true);
  });

  it("supports legacy single clarifyingQuestion output", () => {
    const result = normalizeParseResponse(
      {
        clarifyingQuestion: "How much butter?",
        clarifyingOptions: [{ label: "1 tsp", caloriesDelta: 35 }],
      },
      baseInput(),
    );
    expect(result.clarifyingQuestions).toEqual([
      {
        id: "q-0",
        question: "How much butter?",
        options: [{ label: "1 tsp", caloriesDelta: 35 }],
      },
    ]);
    expect(result.readyToCommit).toBe(false);
  });

  it("forces commit after 2 assistant turns", () => {
    const result = normalizeParseResponse(
      {
        clarifyingQuestions: [
          { question: "Another question?", options: ["Yes", "No"] },
        ],
      },
      baseInput({
        history: [
          { role: "user", content: "a" },
          { role: "assistant", content: "q1" },
          { role: "user", content: "b" },
          { role: "assistant", content: "q2" },
        ],
      }),
    );
    expect(result.clarifyingQuestions).toEqual([]);
    expect(result.readyToCommit).toBe(true);
  });
});

describe("buildMessages", () => {
  it("includes schema, context, recent entries, and history turns", () => {
    const messages = buildMessages(
      baseInput({
        history: [
          { role: "user", content: "2 eggs" },
          { role: "assistant", content: "How much butter?" },
        ],
        recentEntries: [
          {
            id: "e1",
            date: "2026-12-23",
            timestamp: "2026-12-23T08:00:00.000Z",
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
          },
        ],
      }),
    );
    expect(messages[0].role).toBe("system");
    expect(messages[0].content).toContain("clarifyingQuestions");
    expect(messages[0].content).toContain('"protein": 0');
    expect(messages[0].content).toContain("per-line protein/carbs/fat grams");
    expect(messages[0].content).toContain("0 to 3 questions");
    expect(messages[0].content).toContain("clarifyingQuestions: []");
    expect(messages[1].content).toContain("Oat bowl");
    expect(messages[1].content).toContain("2026-12-24");
    expect(messages.slice(2)).toEqual([
      { role: "user", content: "2 eggs" },
      { role: "assistant", content: "How much butter?" },
      { role: "user", content: "2 eggs and toast" },
    ]);
  });
});

describe("callOpenCodeChat (openai SDK)", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    mockCreate.mockReset();
    mockOpenAIConstructor.mockReset();
    process.env.OPENCODE_API_KEY = "test-opencode-key";
    process.env.OPENCODE_MODEL = "iceman-contributor-free";
    delete process.env.OPENCODE_BASE_URL;
    delete process.env.OPENAI_BASE_URL;
    delete process.env.OPENAI_MODEL;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it("configures the openai SDK client for the OpenCode endpoint/headers", async () => {
    mockCreate.mockResolvedValueOnce(okCompletion('{"title":"Eggs"}'));
    const content = await callOpenCodeChat([
      { role: "user", content: "hi" },
    ]);
    expect(content).toBe('{"title":"Eggs"}');

    expect(mockOpenAIConstructor).toHaveBeenCalledTimes(1);
    expect(mockOpenAIConstructor).toHaveBeenCalledWith(
      expect.objectContaining({
        apiKey: "test-opencode-key",
        baseURL: DEFAULT_OPENCODE_BASE_URL,
        timeout: 20000,
        maxRetries: 0,
        defaultHeaders: expect.objectContaining({
          "User-Agent": "my-coding-agent/1.0",
          "x-opencode-session": expect.stringMatching(/^ses_/),
        }),
      }),
    );

    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        model: "iceman-contributor-free",
        messages: [{ role: "user", content: "hi" }],
        temperature: 0.2,
        max_tokens: 2000,
        response_format: { type: "json_object" },
        reasoning_effort: "none",
      }),
    );
  });

  it("uses the default model when OPENCODE_MODEL is unset and forwards timeoutMs", async () => {
    delete process.env.OPENCODE_MODEL;
    mockCreate.mockResolvedValueOnce(okCompletion('{"ok":true}'));
    await callOpenCodeChat([{ role: "user", content: "hi" }], {
      timeoutMs: 5000,
    });

    expect(DEFAULT_OPENCODE_MODEL).toBe("iceman-contributor-free");
    expect(mockOpenAIConstructor).toHaveBeenCalledWith(
      expect.objectContaining({ timeout: 5000 }),
    );
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({ model: "iceman-contributor-free" }),
    );
  });

  it("respects OPENCODE_BASE_URL / OPENAI_BASE_URL overrides and strips trailing slash", async () => {
    process.env.OPENCODE_BASE_URL = "https://example.test/v1/";
    mockCreate.mockResolvedValueOnce(okCompletion('{"ok":true}'));
    await callOpenCodeChat([{ role: "user", content: "hi" }]);
    expect(mockOpenAIConstructor).toHaveBeenCalledWith(
      expect.objectContaining({ baseURL: "https://example.test/v1" }),
    );

    mockOpenAIConstructor.mockReset();
    delete process.env.OPENCODE_BASE_URL;
    process.env.OPENAI_BASE_URL = "https://opencode.ai/inference/go/openai/v1/";
    mockCreate.mockResolvedValueOnce(okCompletion('{"ok":true}'));
    await callOpenCodeChat([{ role: "user", content: "hi" }]);
    expect(mockOpenAIConstructor).toHaveBeenCalledWith(
      expect.objectContaining({
        baseURL: "https://opencode.ai/inference/go/openai/v1",
      }),
    );
  });

  it("generates a fresh ses_<uuid> session per client", async () => {
    mockCreate.mockResolvedValue(okCompletion('{"ok":true}'));
    await callOpenCodeChat([{ role: "user", content: "hi" }]);
    await callOpenCodeChat([{ role: "user", content: "hi" }]);
    const firstSession =
      mockOpenAIConstructor.mock.calls[0][0].defaultHeaders[
        "x-opencode-session"
      ];
    const secondSession =
      mockOpenAIConstructor.mock.calls[1][0].defaultHeaders[
        "x-opencode-session"
      ];
    expect(firstSession).toMatch(/^ses_[0-9a-z-]+$/);
    expect(secondSession).not.toBe(firstSession);
  });

  it("falls back to OPENAI_MODEL when OPENCODE_MODEL is unset", async () => {
    delete process.env.OPENCODE_MODEL;
    process.env.OPENAI_MODEL = "hy4-flash";
    mockCreate.mockResolvedValueOnce(okCompletion('{"ok":true}'));
    await callOpenCodeChat([{ role: "user", content: "hi" }]);
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({ model: "hy4-flash" }),
    );
  });

  it("throws 500 when the API key is missing", async () => {
    delete process.env.OPENCODE_API_KEY;
    await expect(
      callOpenCodeChat([{ role: "user", content: "hi" }]),
    ).rejects.toMatchObject({ status: 500 });
    expect(mockOpenAIConstructor).not.toHaveBeenCalled();
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("maps provider 429 errors to LlmError with the provider message", async () => {
    mockCreate.mockRejectedValueOnce(
      Object.assign(new Error("429 Free usage limit reached."), {
        status: 429,
        error: { message: "Free usage limit reached." },
      }),
    );
    await expect(
      callOpenCodeChat([{ role: "user", content: "hi" }]),
    ).rejects.toMatchObject({
      status: 429,
      message: "Free usage limit reached.",
    });
  });

  it("maps 401/403 to 502 auth errors, 5xx to 502, and timeouts to 504", async () => {
    mockCreate.mockRejectedValueOnce(
      Object.assign(new Error("Unauthorized"), { status: 401 }),
    );
    await expect(
      callOpenCodeChat([{ role: "user", content: "hi" }]),
    ).rejects.toMatchObject({
      status: 502,
      message: "OpenCode API authentication failed",
    });

    mockCreate.mockRejectedValueOnce(
      Object.assign(new Error("500 boom"), { status: 500 }),
    );
    await expect(
      callOpenCodeChat([{ role: "user", content: "hi" }]),
    ).rejects.toMatchObject({ status: 502 });

    mockCreate.mockRejectedValueOnce(
      Object.assign(new Error("Request timed out."), {
        name: "APIConnectionTimeoutError",
      }),
    );
    await expect(
      callOpenCodeChat([{ role: "user", content: "hi" }]),
    ).rejects.toMatchObject({ status: 504 });
  });

  it("handles array-style content parts and empty responses", async () => {
    mockCreate.mockResolvedValueOnce({
      choices: [
        {
          message: {
            content: [
              { type: "text", text: '{"a":' },
              { type: "text", text: "1}" },
            ],
          },
        },
      ],
    });
    expect(
      await callOpenCodeChat([{ role: "user", content: "hi" }]),
    ).toBe('{"a":1}');

    mockCreate.mockResolvedValueOnce({ choices: [] });
    await expect(
      callOpenCodeChat([{ role: "user", content: "hi" }]),
    ).rejects.toMatchObject({ status: 502 });
  });
});

describe("parseMealMessage", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    mockCreate.mockReset();
    mockOpenAIConstructor.mockReset();
    process.env.OPENCODE_API_KEY = "test-opencode-key";
    process.env.OPENCODE_MODEL = "iceman-contributor-free";
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it("parses a valid JSON response", async () => {
    mockCreate.mockResolvedValueOnce(
      okCompletion(
        JSON.stringify({
          title: "Eggs and toast",
          slot: "breakfast",
          ingredients: [{ name: "eggs", amount: 2, unit: "piece" }],
          macros: { calories: 295, protein: 16, carbs: 24, fat: 14 },
          assumptions: [],
          clarifyingQuestions: [],
          readyToCommit: true,
        }),
      ),
    );
    const result = await parseMealMessage(baseInput());
    expect(result.draft.title).toBe("Eggs and toast");
    expect(result.readyToCommit).toBe(true);
    expect(mockCreate).toHaveBeenCalledTimes(1);
  });

  it("retries once when the model returns invalid JSON", async () => {
    mockCreate
      .mockResolvedValueOnce(okCompletion("not json"))
      .mockResolvedValueOnce(
        okCompletion(
          JSON.stringify({
            title: "Eggs",
            ingredients: [{ name: "eggs", amount: 1, unit: "piece" }],
            macros: { calories: 70, protein: 6, carbs: 0, fat: 5 },
            readyToCommit: true,
          }),
        ),
      );
    const result = await parseMealMessage(baseInput());
    expect(result.draft.title).toBe("Eggs");
    expect(mockCreate).toHaveBeenCalledTimes(2);
    const secondCall = mockCreate.mock.calls[1][0];
    expect(secondCall.messages.at(-1).content).toContain("not valid JSON");
  });

  it("throws LlmError after the retry also fails", async () => {
    mockCreate
      .mockResolvedValueOnce(okCompletion("nope"))
      .mockResolvedValueOnce(okCompletion("still nope"));
    await expect(parseMealMessage(baseInput())).rejects.toMatchObject({
      name: "LlmError",
      status: 502,
    });
    expect(mockCreate).toHaveBeenCalledTimes(2);
  });
});

describe("buildMessages user context", () => {
  it("includes goals, diet, activity, and targets without personal identifiers", () => {
    const messages = buildMessages(
      baseInput({
        userContext: {
          goals: "Build Muscle",
          dietPreferences: "Vegetarian",
          activityLevel: "Very Active",
          targets: { calories: 2600, protein: 195, carbs: 260, fat: 87 },
        },
      }),
    );
    const context = messages[1].content;
    expect(context).toContain("goals: Build Muscle");
    expect(context).toContain("diet preferences: Vegetarian");
    expect(context).toContain("activity level: Very Active");
    expect(context).toContain(
      "daily targets: 2600 kcal, protein 195g, carbs 260g, fat 87g",
    );
    expect(context).not.toContain("@");
  });

  it("omits the placeholder None diet and empty context", () => {
    const messages = buildMessages(
      baseInput({
        userContext: {
          goals: null,
          dietPreferences: "None",
          activityLevel: null,
          targets: null,
        },
      }),
    );
    expect(messages[1].content).not.toContain("User context");
  });
});
