import {
  requestRefineQuestions,
  requestRefinedMeal,
  sanitizeSourceUrl,
  sanitizeSources,
} from "../src/components/meals/refineClient";
import type { ComposerDraft } from "../src/components/meals/types";

function makeDraft(overrides: Partial<ComposerDraft> = {}): ComposerDraft {
  return {
    date: "2026-12-31",
    slot: "lunch",
    title: "Chicken bowl",
    ingredients: [{ name: "Chicken", amount: 150, unit: "g", calories: 250 }],
    macros: { calories: 420, protein: 35, carbs: 40, fat: 12 },
    assumptions: [{ label: "Portion", value: "1 bowl", confidence: "medium" }],
    completed: true,
    visualUrl: "data:image/png;base64,abc",
    chatNote: "internal note",
    reviewedAt: "2026-12-31T10:00:00.000Z",
    ...overrides,
  };
}

const expectedDraftPayload = {
  date: "2026-12-31",
  slot: "lunch",
  title: "Chicken bowl",
  ingredients: [{ name: "Chicken", amount: 150, unit: "g", calories: 250 }],
  macros: { calories: 420, protein: 35, carbs: 40, fat: 12 },
  assumptions: [{ label: "Portion", value: "1 bowl", confidence: "medium" }],
};

function jsonResponse(status: number, body: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as unknown as Response;
}

function makeAbortError(): Error {
  const error = new Error("aborted");
  error.name = "AbortError";
  return error;
}

describe("sanitizeSourceUrl", () => {
  it("accepts and normalizes http/https URLs", () => {
    expect(sanitizeSourceUrl("  HTTPS://Example.COM/Path?x=1#top  ")).toBe(
      "https://example.com/Path?x=1#top",
    );
    expect(sanitizeSourceUrl("http://example.com")).toBe(
      "http://example.com/",
    );
    expect(sanitizeSourceUrl("https://example.com/a/../b")).toBe(
      "https://example.com/b",
    );
  });

  it("rejects non-http(s), malformed, and non-string values", () => {
    expect(sanitizeSourceUrl("javascript:alert(1)")).toBeNull();
    expect(sanitizeSourceUrl("data:text/html,hi")).toBeNull();
    expect(sanitizeSourceUrl("ftp://example.com/file")).toBeNull();
    expect(sanitizeSourceUrl("file:///etc/passwd")).toBeNull();
    expect(sanitizeSourceUrl("not a url")).toBeNull();
    expect(sanitizeSourceUrl("")).toBeNull();
    expect(sanitizeSourceUrl("   ")).toBeNull();
    expect(sanitizeSourceUrl(null)).toBeNull();
    expect(sanitizeSourceUrl(undefined)).toBeNull();
    expect(sanitizeSourceUrl(42)).toBeNull();
    expect(sanitizeSourceUrl({ url: "https://example.com" })).toBeNull();
  });
});

describe("sanitizeSources", () => {
  it("returns an empty array for non-array input", () => {
    expect(sanitizeSources(null)).toEqual([]);
    expect(sanitizeSources(undefined)).toEqual([]);
    expect(sanitizeSources("https://example.com")).toEqual([]);
    expect(sanitizeSources({ url: "https://example.com" })).toEqual([]);
  });

  it("trims titles and falls back to the hostname", () => {
    const result = sanitizeSources([
      { title: "  Nutrition DB  ", url: "https://example.com/food" },
      { title: "   ", url: "https://www.Fallback.org/page" },
      { url: "http://no-title.dev/item" },
      { title: 123, url: "https://nonstring.example/x" },
    ]);
    expect(result).toEqual([
      { title: "Nutrition DB", url: "https://example.com/food" },
      { title: "www.fallback.org", url: "https://www.fallback.org/page" },
      { title: "no-title.dev", url: "http://no-title.dev/item" },
      { title: "nonstring.example", url: "https://nonstring.example/x" },
    ]);
  });

  it("drops malformed items and non-http(s) URLs", () => {
    const result = sanitizeSources([
      null,
      "https://example.com",
      { title: "No URL" },
      { title: "Bad scheme", url: "javascript:alert(1)" },
      { title: "Bad url", url: "not-a-url" },
      { title: "Good", url: "https://good.example/item" },
    ]);
    expect(result).toEqual([
      { title: "Good", url: "https://good.example/item" },
    ]);
  });

  it("dedupes normalized URLs and keeps the first occurrence", () => {
    const result = sanitizeSources([
      { title: "First", url: "https://example.com/page" },
      { title: "Dupe", url: "  HTTPS://EXAMPLE.COM/page  " },
      { title: "Second", url: "https://example.com/other" },
    ]);
    expect(result).toEqual([
      { title: "First", url: "https://example.com/page" },
      { title: "Second", url: "https://example.com/other" },
    ]);
  });

  it("caps the list at 4 sources", () => {
    const raw = Array.from({ length: 7 }, (_, index) => ({
      title: `Source ${index + 1}`,
      url: `https://example.com/${index + 1}`,
    }));
    const result = sanitizeSources(raw);
    expect(result).toHaveLength(4);
    expect(result.map((source) => source.title)).toEqual([
      "Source 1",
      "Source 2",
      "Source 3",
      "Source 4",
    ]);
  });
});

describe("requestRefineQuestions", () => {
  const fetchMock = jest.fn();
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  it("posts only the draft payload to /api/meals/refine", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(200, { questions: [] }));

    await requestRefineQuestions(makeDraft());

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/meals/refine");
    expect(init.method).toBe("POST");
    expect(init.headers).toEqual({ "Content-Type": "application/json" });
    expect(init.signal).toBeInstanceOf(AbortSignal);
    expect(JSON.parse(init.body)).toEqual({ draft: expectedDraftPayload });
  });

  it("normalizes questions, trims, defaults fields, filters invalid, and caps at 4", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, {
        questions: [
          {
            id: "q1",
            question: "  Which brand of oats?  ",
            reason: "brand",
            ingredientName: "  Oats  ",
            options: [
              { label: "  Quaker  " },
              { label: "   " },
              { label: 7 },
              null,
              "not-an-object",
            ],
            allowCustom: false,
          },
          { question: "Missing id", reason: "brand" },
          { id: "q2", question: "Missing reason", allowCustom: true },
          {
            id: "q3",
            question: "Missing options",
            reason: "portion",
            ingredientName: "   ",
            options: "nope",
          },
          { id: "bad", question: "   ", reason: "brand" },
          {
            id: "q4",
            question: "Unknown reason defaults",
            reason: "something-else",
            allowCustom: undefined,
          },
          { id: "q5", question: "Fifth valid question", reason: "assumption" },
          null,
        ],
      }),
    );

    const questions = await requestRefineQuestions(makeDraft());

    expect(questions).toEqual([
      {
        id: "q1",
        question: "Which brand of oats?",
        reason: "brand",
        ingredientName: "Oats",
        options: [{ label: "Quaker" }],
        allowCustom: false,
      },
      {
        id: "q2",
        question: "Missing reason",
        reason: "assumption",
        options: [],
        allowCustom: true,
      },
      {
        id: "q3",
        question: "Missing options",
        reason: "portion",
        options: [],
        allowCustom: true,
      },
      {
        id: "q4",
        question: "Unknown reason defaults",
        reason: "assumption",
        options: [],
        allowCustom: true,
      },
    ]);
  });

  it("returns an empty list when questions is missing or not an array", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(200, { questions: "nope" }));
    await expect(requestRefineQuestions(makeDraft())).resolves.toEqual([]);

    fetchMock.mockResolvedValueOnce(jsonResponse(200, {}));
    await expect(requestRefineQuestions(makeDraft())).resolves.toEqual([]);
  });

  it("maps 429 to the friendly rate-limit message", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(429, { error: "rate_limited: internal detail" }),
    );
    await expect(requestRefineQuestions(makeDraft())).rejects.toThrow(
      "Too many requests. Try again in a moment.",
    );
  });

  it("maps 504 to the timeout message", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(504, { error: "upstream timeout at gateway" }),
    );
    await expect(requestRefineQuestions(makeDraft())).rejects.toThrow(
      "Request timed out. Try again.",
    );
  });

  it.each([401, 500, 502, 503])(
    "maps %i to fallback copy without leaking server text",
    async (status) => {
      fetchMock.mockResolvedValueOnce(
        jsonResponse(status, { error: "SECRET_STACK_TRACE internal failure" }),
      );
      const error = await requestRefineQuestions(makeDraft()).catch(
        (err: unknown) => err,
      );
      expect(error).toBeInstanceOf(Error);
      expect((error as Error).message).toBe("Could not check assumptions");
      expect((error as Error).message).not.toContain("SECRET_STACK_TRACE");
    },
  );

  it("keeps 400 validation messages and falls back when absent", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(400, { error: "  draft.title is required  " }),
    );
    await expect(requestRefineQuestions(makeDraft())).rejects.toThrow(
      "draft.title is required",
    );

    fetchMock.mockResolvedValueOnce(jsonResponse(400, { error: "   " }));
    await expect(requestRefineQuestions(makeDraft())).rejects.toThrow(
      "Could not check assumptions",
    );

    fetchMock.mockResolvedValueOnce(jsonResponse(400, {}));
    await expect(requestRefineQuestions(makeDraft())).rejects.toThrow(
      "Could not check assumptions",
    );
  });

  it("maps network errors and invalid success payloads to fallback copy", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    await expect(requestRefineQuestions(makeDraft())).rejects.toThrow(
      "Could not check assumptions",
    );

    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => {
        throw new SyntaxError("bad json");
      },
    } as unknown as Response);
    await expect(requestRefineQuestions(makeDraft())).rejects.toThrow(
      "Could not check assumptions",
    );

    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => null,
    } as unknown as Response);
    await expect(requestRefineQuestions(makeDraft())).rejects.toThrow(
      "Could not check assumptions",
    );
  });

  it("aborts with an AbortError when the external signal is already aborted", async () => {
    const controller = new AbortController();
    controller.abort();
    fetchMock.mockImplementationOnce(
      async (_url: string, init: RequestInit) => {
        expect((init.signal as AbortSignal).aborted).toBe(true);
        throw makeAbortError();
      },
    );

    await expect(
      requestRefineQuestions(makeDraft(), controller.signal),
    ).rejects.toMatchObject({
      name: "AbortError",
      message: "Could not check assumptions",
    });
  });

  it("times out and aborts the request after 20s", async () => {
    jest.useFakeTimers();
    try {
      fetchMock.mockImplementationOnce(
        (_url: string, init: RequestInit) =>
          new Promise<Response>((_resolve, reject) => {
            const signal = init.signal as AbortSignal;
            signal.addEventListener("abort", () => reject(makeAbortError()), {
              once: true,
            });
          }),
      );

      const promise = requestRefineQuestions(makeDraft());
      const assertion = expect(promise).rejects.toMatchObject({
        name: "AbortError",
        message: "Request timed out. Try again.",
      });

      await jest.advanceTimersByTimeAsync(19_999);
      expect(fetchMock.mock.calls[0][1].signal.aborted).toBe(false);
      await jest.advanceTimersByTimeAsync(1);

      await assertion;
      expect(fetchMock.mock.calls[0][1].signal.aborted).toBe(true);
    } finally {
      jest.useRealTimers();
    }
  });
});

describe("requestRefinedMeal", () => {
  const fetchMock = jest.fn();
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  it("posts draft and answers to /api/meals/search and sanitizes the response", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, {
        draft: {
          title: "Refined bowl",
          ingredients: [{ name: "Chicken", amount: 150, unit: "g" }],
          macros: { calories: 420, protein: 35, carbs: 40, fat: 12 },
          assumptions: [],
        },
        sources: [
          { title: "  USDA  ", url: "https://fdc.nal.usda.gov/food" },
          { title: "Bad", url: "javascript:alert(1)" },
          { url: "https://fallback.example/calories" },
          { title: "Dupe", url: "https://fdc.nal.usda.gov/food" },
          { title: "Third", url: "https://third.example" },
          { title: "Fourth", url: "https://fourth.example" },
          { title: "Fifth", url: "https://fifth.example" },
        ],
        usedSearch: "yes",
      }),
    );

    const answers = [{ question: "Which brand?", answer: "Tesco" }];
    const result = await requestRefinedMeal(makeDraft(), answers);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/meals/search");
    expect(init.method).toBe("POST");
    expect(init.headers).toEqual({ "Content-Type": "application/json" });
    expect(init.signal).toBeInstanceOf(AbortSignal);
    expect(JSON.parse(init.body)).toEqual({
      draft: expectedDraftPayload,
      answers,
    });

    expect(result.draft).toEqual({
      title: "Refined bowl",
      ingredients: [{ name: "Chicken", amount: 150, unit: "g" }],
      macros: { calories: 420, protein: 35, carbs: 40, fat: 12 },
      assumptions: [],
    });
    expect(result.sources).toEqual([
      { title: "USDA", url: "https://fdc.nal.usda.gov/food" },
      { title: "fallback.example", url: "https://fallback.example/calories" },
      { title: "Third", url: "https://third.example/" },
      { title: "Fourth", url: "https://fourth.example/" },
    ]);
    expect(result.usedSearch).toBe(true);
  });

  it("coerces usedSearch and tolerates missing sources", async () => {
    const draft = {
      title: "T",
      ingredients: [],
      macros: { calories: 0, protein: 0, carbs: 0, fat: 0 },
      assumptions: [],
    };
    fetchMock.mockResolvedValueOnce(jsonResponse(200, { draft }));
    const result = await requestRefinedMeal(makeDraft(), []);
    expect(result.usedSearch).toBe(false);
    expect(result.sources).toEqual([]);

    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, { draft, usedSearch: 0, sources: "nope" }),
    );
    const second = await requestRefinedMeal(makeDraft(), []);
    expect(second.usedSearch).toBe(false);
    expect(second.sources).toEqual([]);

    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, { draft, usedSearch: 1 }),
    );
    const third = await requestRefinedMeal(makeDraft(), []);
    expect(third.usedSearch).toBe(true);
  });

  it("maps 429, 504, 401/500, and 400 like the refine client", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(429, { error: "slow down" }));
    await expect(requestRefinedMeal(makeDraft(), [])).rejects.toThrow(
      "Too many requests. Try again in a moment.",
    );

    fetchMock.mockResolvedValueOnce(jsonResponse(504, { error: "gateway" }));
    await expect(requestRefinedMeal(makeDraft(), [])).rejects.toThrow(
      "Request timed out. Try again.",
    );

    fetchMock.mockResolvedValueOnce(
      jsonResponse(500, { error: "RAW_SERVER_DETAIL" }),
    );
    await expect(requestRefinedMeal(makeDraft(), [])).rejects.toThrow(
      "Could not search nutrition data",
    );

    fetchMock.mockResolvedValueOnce(jsonResponse(401, { error: "unauthorized" }));
    await expect(requestRefinedMeal(makeDraft(), [])).rejects.toThrow(
      "Could not search nutrition data",
    );

    fetchMock.mockResolvedValueOnce(
      jsonResponse(400, { error: "answers must be an array" }),
    );
    await expect(requestRefinedMeal(makeDraft(), [])).rejects.toThrow(
      "answers must be an array",
    );
  });

  it("aborts in-flight requests via the external signal", async () => {
    const controller = new AbortController();
    fetchMock.mockImplementationOnce(
      (_url: string, init: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          const signal = init.signal as AbortSignal;
          signal.addEventListener("abort", () => reject(makeAbortError()), {
            once: true,
          });
        }),
    );

    const promise = requestRefinedMeal(makeDraft(), [], controller.signal);
    const assertion = expect(promise).rejects.toMatchObject({
      name: "AbortError",
      message: "Could not search nutrition data",
    });
    controller.abort();
    await assertion;
  });

  it("times out and aborts the request after 35s", async () => {
    jest.useFakeTimers();
    try {
      fetchMock.mockImplementationOnce(
        (_url: string, init: RequestInit) =>
          new Promise<Response>((_resolve, reject) => {
            const signal = init.signal as AbortSignal;
            signal.addEventListener("abort", () => reject(makeAbortError()), {
              once: true,
            });
          }),
      );

      const promise = requestRefinedMeal(makeDraft(), []);
      const assertion = expect(promise).rejects.toMatchObject({
        name: "AbortError",
        message: "Request timed out. Try again.",
      });

      await jest.advanceTimersByTimeAsync(34_999);
      expect(fetchMock.mock.calls[0][1].signal.aborted).toBe(false);
      await jest.advanceTimersByTimeAsync(1);

      await assertion;
    } finally {
      jest.useRealTimers();
    }
  });
});
