const mockGet = jest.fn();
const mockSet = jest.fn();
const mockIncr = jest.fn();
const mockCtor = jest.fn();

jest.mock("@upstash/redis", () => ({
  __esModule: true,
  Redis: class MockRedis {
    get = mockGet;
    set = mockSet;
    incr = mockIncr;
    constructor(options: unknown) {
      mockCtor(options);
    }
  },
}));

function loadRedisModule() {
  jest.resetModules();
  return require("../src/lib/redis") as typeof import("../src/lib/redis");
}

describe("redis cache safety", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.UPSTASH_REDIS_REST_URL = "https://example.upstash.io";
    process.env.UPSTASH_REDIS_REST_TOKEN = "test-token";
    delete process.env.REDIS_DISABLED;
    delete process.env.REDIS_TIMEOUT_MS;
    delete process.env.REDIS_RETRY_COOLDOWN_MS;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it("skips client creation when REDIS_DISABLED=true", async () => {
    process.env.REDIS_DISABLED = "true";
    const mod = loadRedisModule();
    expect(mod.redis).toBeNull();
    expect(await mod.cacheGet("key")).toBeNull();
    await mod.cacheSet("key", { a: 1 }, { ex: 60 });
    expect(await mod.getUserCacheVersion("user-1")).toBe(0);
    await mod.invalidateUserCache("user-1");
    expect(mockCtor).not.toHaveBeenCalled();
    expect(mockGet).not.toHaveBeenCalled();
    expect(mockSet).not.toHaveBeenCalled();
    expect(mockIncr).not.toHaveBeenCalled();
  });

  it("skips client creation for placeholder/invalid URLs", () => {
    process.env.UPSTASH_REDIS_REST_URL = "Redis API Key";
    const mod = loadRedisModule();
    expect(mod.redis).toBeNull();
    expect(mockCtor).not.toHaveBeenCalled();
  });

  it("creates Upstash client with retry disabled and an abort signal timeout", () => {
    const mod = loadRedisModule();
    expect(mod.redis).not.toBeNull();
    expect(mockCtor).toHaveBeenCalledWith(
      expect.objectContaining({
        url: "https://example.upstash.io",
        token: "test-token",
        retry: false,
        signal: expect.any(Function),
      }),
    );
  });

  it("fails fast and opens the circuit breaker after one failure", async () => {
    const mod = loadRedisModule();
    mockGet.mockRejectedValueOnce(new Error("getaddrinfo ENOTFOUND"));
    expect(await mod.cacheGet("first")).toBeNull();
    expect(mockGet).toHaveBeenCalledTimes(1);

    // Circuit is now open: subsequent reads/writes skip Redis entirely.
    expect(await mod.cacheGet("second")).toBeNull();
    await mod.cacheSet("key", { a: 1 }, { ex: 60 });
    expect(await mod.getUserCacheVersion("user-1")).toBe(0);
    await mod.invalidateUserCache("user-1");
    expect(mockGet).toHaveBeenCalledTimes(1);
    expect(mockSet).not.toHaveBeenCalled();
    expect(mockIncr).not.toHaveBeenCalled();
  });

  it("returns cached values and stores with ex when Upstash works", async () => {
    const mod = loadRedisModule();
    mockGet.mockResolvedValueOnce({ entries: [] });
    expect(await mod.cacheGet("key")).toEqual({ entries: [] });

    mockSet.mockResolvedValueOnce("OK");
    await mod.cacheSet("key", { entries: [] }, { ex: 60 });
    expect(mockSet).toHaveBeenCalledWith(
      "key",
      { entries: [] },
      { ex: 60 },
    );
  });

  it("increments the user cache version on invalidation and swallows failures", async () => {
    const mod = loadRedisModule();
    mockIncr.mockResolvedValueOnce(1);
    await mod.invalidateUserCache("user-1");
    expect(mockIncr).toHaveBeenCalledWith("cache_version:user-1");

    mockIncr.mockRejectedValueOnce(new Error("redis down"));
    await expect(mod.invalidateUserCache("user-1")).resolves.toBeUndefined();

    // Circuit is now open; subsequent invalidations skip Redis without throwing.
    await expect(mod.invalidateUserCache("user-1")).resolves.toBeUndefined();
    expect(mockIncr).toHaveBeenCalledTimes(2);
  });

  it("times out slow Redis calls instead of hanging the request", async () => {
    process.env.REDIS_TIMEOUT_MS = "100";
    const mod = loadRedisModule();
    mockGet.mockImplementationOnce(() => new Promise(() => {}));

    const started = Date.now();
    expect(await mod.cacheGet("slow")).toBeNull();
    const elapsed = Date.now() - started;
    expect(elapsed).toBeLessThan(800);
  });
});
