import {
  buildMessages,
  callOpenCodeChat,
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

const okFetchResponse = (content: string) => ({
  ok: true,
  status: 200,
  json: async () => ({
    choices: [{ message: { role: "assistant", content } }],
  }),
  text: async () => JSON.stringify({ choices: [{ message: { content } }] }),
});

describe("extractJsonObject", () => {
  it("parses plain JSON and fenced JSON with surrounding text", () => {
    expect(extractJsonObject('{"a":1}')).toEqual({ a: 1 });
    expect(
      extractJsonObject('```json\n{"title":"Eggs"}\n```'),
    ).toEqual({ title: "Eggs" });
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
        clarifyingQuestion: null,
        clarifyingOptions: [],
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
    expect(result.clarifyingQuestion).toBeNull();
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

  it("normalizes clarify options from strings and objects and caps at 4", () => {
    const result = normalizeParseResponse(
      {
        clarifyingQuestion: "Which?",
        clarifyingOptions: [
          "1 tsp",
          { label: "1 tbsp", caloriesDelta: 100 },
          { label: "", caloriesDelta: 5 },
          "Skip",
          "Extra",
          "Ignored",
        ],
        readyToCommit: false,
      },
      baseInput(),
    );
    expect(result.clarifyingOptions).toEqual([
      { label: "1 tsp" },
      { label: "1 tbsp", caloriesDelta: 100 },
      { label: "Skip" },
      { label: "Extra" },
    ]);
    expect(result.readyToCommit).toBe(false);
  });

  it("forces commit after 2 assistant turns", () => {
    const result = normalizeParseResponse(
      {
        clarifyingQuestion: "Another question?",
        clarifyingOptions: ["Yes"],
        readyToCommit: false,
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
    expect(result.clarifyingQuestion).toBeNull();
    expect(result.clarifyingOptions).toEqual([]);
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
    expect(messages[0].content).toContain("clarifyingOptions");
    expect(messages[1].content).toContain("Oat bowl");
    expect(messages[1].content).toContain("2026-12-24");
    expect(messages.slice(2)).toEqual([
      { role: "user", content: "2 eggs" },
      { role: "assistant", content: "How much butter?" },
      { role: "user", content: "2 eggs and toast" },
    ]);
  });
});

describe("callOpenCodeChat", () => {
  const originalEnv = { ...process.env };
  const fetchMock = jest.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    (global as any).fetch = fetchMock;
    process.env.OPENCODE_API_KEY = "test-opencode-key";
    process.env.OPENCODE_MODEL = "hy4-flash-free";
    delete process.env.OPENCODE_BASE_URL;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it("calls the OpenCode OpenAI-compatible endpoint with auth headers", async () => {
    fetchMock.mockResolvedValueOnce(okFetchResponse('{"title":"Eggs"}'));
    const content = await callOpenCodeChat([
      { role: "user", content: "hi" },
    ]);
    expect(content).toBe('{"title":"Eggs"}');

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(
      "https://opencode.ai/inference/openai/v1/chat/completions",
    );
    expect(init.method).toBe("POST");
    expect(init.headers.Authorization).toBe("Bearer test-opencode-key");
    expect(init.headers["Content-Type"]).toBe("application/json");
    expect(typeof init.headers["x-opencode-session"]).toBe("string");
    expect(init.headers["User-Agent"]).toBeTruthy();
    const body = JSON.parse(init.body);
    expect(body.model).toBe("hy4-flash-free");
    expect(body.messages).toEqual([{ role: "user", content: "hi" }]);
    expect(body.response_format).toEqual({ type: "json_object" });
  });

  it("respects OPENCODE_BASE_URL override", async () => {
    process.env.OPENCODE_BASE_URL = "https://example.test/v1/";
    fetchMock.mockResolvedValueOnce(okFetchResponse('{"ok":true}'));
    await callOpenCodeChat([{ role: "user", content: "hi" }]);
    expect(fetchMock.mock.calls[0][0]).toBe(
      "https://example.test/v1/chat/completions",
    );
  });

  it("throws 500 when the API key is missing", async () => {
    delete process.env.OPENCODE_API_KEY;
    await expect(
      callOpenCodeChat([{ role: "user", content: "hi" }]),
    ).rejects.toMatchObject({ status: 500 });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("maps provider 429 errors to LlmError with the provider message", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 429,
      text: async () =>
        JSON.stringify({
          type: "error",
          error: {
            type: "FreeUsageLimitError",
            message: "Free usage limit reached.",
          },
        }),
    });
    await expect(
      callOpenCodeChat([{ role: "user", content: "hi" }]),
    ).rejects.toMatchObject({
      status: 429,
      message: "Free usage limit reached.",
    });
  });

  it("maps other provider failures to 502 and timeouts to 504", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 500,
      text: async () => "boom",
    });
    await expect(
      callOpenCodeChat([{ role: "user", content: "hi" }]),
    ).rejects.toMatchObject({ status: 502 });

    fetchMock.mockRejectedValueOnce(
      Object.assign(new Error("timed out"), { name: "TimeoutError" }),
    );
    await expect(
      callOpenCodeChat([{ role: "user", content: "hi" }]),
    ).rejects.toMatchObject({ status: 504 });
  });

  it("handles array-style content parts", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        choices: [
          { message: { content: [{ type: "text", text: '{"a":' }, { type: "text", text: "1}" }] } },
        ],
      }),
    });
    expect(
      await callOpenCodeChat([{ role: "user", content: "hi" }]),
    ).toBe('{"a":1}');
  });
});

describe("parseMealMessage", () => {
  const fetchMock = jest.fn();
  const originalEnv = { ...process.env };

  beforeEach(() => {
    fetchMock.mockReset();
    (global as any).fetch = fetchMock;
    process.env.OPENCODE_API_KEY = "test-opencode-key";
    process.env.OPENCODE_MODEL = "hy4-flash-free";
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it("parses a valid JSON response", async () => {
    fetchMock.mockResolvedValueOnce(
      okFetchResponse(
        JSON.stringify({
          title: "Eggs and toast",
          slot: "breakfast",
          ingredients: [{ name: "eggs", amount: 2, unit: "piece" }],
          macros: { calories: 295, protein: 16, carbs: 24, fat: 14 },
          assumptions: [],
          clarifyingQuestion: null,
          clarifyingOptions: [],
          readyToCommit: true,
        }),
      ),
    );
    const result = await parseMealMessage(baseInput());
    expect(result.draft.title).toBe("Eggs and toast");
    expect(result.readyToCommit).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("retries once when the model returns invalid JSON", async () => {
    fetchMock
      .mockResolvedValueOnce(okFetchResponse("not json"))
      .mockResolvedValueOnce(
        okFetchResponse(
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
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const secondBody = JSON.parse(fetchMock.mock.calls[1][1].body);
    expect(secondBody.messages.at(-1).content).toContain("not valid JSON");
  });

  it("throws LlmError after the retry also fails", async () => {
    fetchMock
      .mockResolvedValueOnce(okFetchResponse("nope"))
      .mockResolvedValueOnce(okFetchResponse("still nope"));
    await expect(parseMealMessage(baseInput())).rejects.toMatchObject({
      name: "LlmError",
      status: 502,
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
