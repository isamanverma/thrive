import {
  formatLogError,
  logger,
  sanitizeLogText,
} from "../src/lib/logger";

const originalEnv = { ...process.env };

afterEach(() => {
  process.env = { ...originalEnv };
  jest.restoreAllMocks();
});

describe("logger sanitization", () => {
  it("scrubs emails, bearer tokens, API keys and query secrets", () => {
    const text = sanitizeLogText(
      "Failed for person@example.com with Bearer abc.def re_1234567890 sk-abcdef123456?token=secretvalue",
    );
    expect(text).not.toContain("person@example.com");
    expect(text).not.toContain("abc.def");
    expect(text).not.toContain("re_1234567890");
    expect(text).not.toContain("sk-abcdef123456");
    expect(text).not.toContain("secretvalue");
    expect(text).toContain("[email]");
    expect(text).toContain("[redacted]");
  });

  it("truncates long messages to a single bounded line", () => {
    const text = sanitizeLogText(`first\nsecond ${"x".repeat(700)}`, 100);
    expect(text).not.toContain("\n");
    expect(text.length).toBeLessThanOrEqual(100);
  });

  it("formats errors with safe codes and messages", () => {
    const error = Object.assign(new Error("person@example.com failed"), {
      code: "P2002",
    });
    const text = formatLogError(error);
    expect(text).toContain("P2002");
    expect(text).toContain("[email]");
    expect(text).not.toContain("person@example.com");
  });

  it("drops Prisma validation argument dumps containing user data", () => {
    const error = Object.assign(
      new Error(
        'Invalid `prisma.mealEntry.create()` invocation:\n\n{\n  data: {\n    title: "Private dinner",\n    chatNote: "I ate at a secret place"\n  }\n}',
      ),
      { name: "PrismaClientValidationError" },
    );
    const text = formatLogError(error);
    expect(text).toContain("prisma.mealEntry.create()");
    expect(text).not.toContain("Private dinner");
    expect(text).not.toContain("secret place");
  });

  it("ignores invalid log level names instead of trusting prototype keys", () => {
    process.env.LOG_LEVEL = "constructor";
    const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    logger.error("api/test", "still silent in tests");
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it("emits a sanitized readable line and honors LOG_LEVEL", () => {
    process.env.LOG_LEVEL = "info";
    const infoSpy = jest.spyOn(console, "info").mockImplementation(() => {});
    logger.info("api/test", "Saved for person@example.com", undefined, {
      event: "test.saved",
      count: 2,
    });
    expect(infoSpy).toHaveBeenCalledTimes(1);
    const line = String(infoSpy.mock.calls[0][0]);
    expect(line).toContain("[info] [api/test]");
    expect(line).toContain("Saved for [email]");
    expect(line).toContain("event=test.saved");
  });

  it("stays silent in tests unless a level is configured", () => {
    delete process.env.LOG_LEVEL;
    delete process.env.NEXT_PUBLIC_LOG_LEVEL;
    const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    logger.error("api/test", "should be silent in tests");
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it("keeps reserved JSON envelope keys when fields collide", () => {
    process.env.LOG_LEVEL = "info";
    process.env.LOG_FORMAT = "json";
    const infoSpy = jest.spyOn(console, "info").mockImplementation(() => {});
    logger.info("api/test", "Real message", undefined, {
      ts: "fake",
      level: "fatal",
      scope: "fake",
      msg: "fake",
      error: "fake",
      event: "test.saved",
      count: 2,
    });
    expect(infoSpy).toHaveBeenCalledTimes(1);
    const parsed = JSON.parse(String(infoSpy.mock.calls[0][0]));
    expect(parsed.level).toBe("info");
    expect(parsed.scope).toBe("api/test");
    expect(parsed.msg).toBe("Real message");
    expect(parsed.ts).not.toBe("fake");
    expect(parsed.error).toBeUndefined();
    expect(parsed.event).toBe("test.saved");
    expect(parsed.count).toBe(2);
  });
});
