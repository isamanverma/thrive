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

import { streamOpenCodeChat, LlmError } from "../src/lib/llm";

async function* chunkStream(items: unknown[]) {
  for (const item of items) yield item;
}

async function collect(gen: AsyncGenerator<string>): Promise<string> {
  let result = "";
  for await (const chunk of gen) result += chunk;
  return result;
}

describe("streamOpenCodeChat", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    mockCreate.mockReset();
    mockOpenAIConstructor.mockReset();
    process.env.OPENCODE_API_KEY = "test-key";
    process.env.OPENCODE_MODEL = "test-model";
    delete process.env.OPENCODE_BASE_URL;
    delete process.env.OPENAI_BASE_URL;
    delete process.env.OPENAI_MODEL;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it("streams text deltas from the OpenCode chat completion", async () => {
    mockCreate.mockResolvedValueOnce(
      chunkStream([
        { choices: [{ delta: { content: "Hel" } }] },
        { choices: [{ delta: {} }] },
        { choices: [{ delta: { content: "" } }] },
        { choices: [{ delta: { content: "lo" } }] },
      ]),
    );

    const text = await collect(
      streamOpenCodeChat([{ role: "user", content: "hi" }]),
    );
    expect(text).toBe("Hello");
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        model: "test-model",
        stream: true,
        temperature: 0.3,
        max_tokens: 600,
        reasoning_effort: "none",
        messages: [{ role: "user", content: "hi" }],
      }),
    );
  });

  it("maps creation errors to LlmError statuses", async () => {
    mockCreate.mockRejectedValueOnce({
      status: 429,
      error: { message: "slow down" },
    });
    await expect(
      collect(streamOpenCodeChat([{ role: "user", content: "hi" }])),
    ).rejects.toMatchObject({ name: "LlmError", status: 429 });
  });

  it("throws 500 when the API key is missing", async () => {
    delete process.env.OPENCODE_API_KEY;
    const gen = streamOpenCodeChat([{ role: "user", content: "hi" }]);
    await expect(gen.next()).rejects.toEqual(
      new LlmError("OPENCODE_API_KEY is not configured", 500),
    );
  });

  it("maps stream iteration errors to LlmError", async () => {
    async function* failing() {
      yield { choices: [{ delta: { content: "Hi" } }] };
      throw { name: "APIConnectionTimeoutError", message: "timeout" };
    }
    mockCreate.mockResolvedValueOnce(failing());
    const gen = streamOpenCodeChat([{ role: "user", content: "hi" }]);
    expect((await gen.next()).value).toBe("Hi");
    await expect(gen.next()).rejects.toMatchObject({ status: 504 });
  });
});
