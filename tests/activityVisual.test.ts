export {};

const mockCacheGet = jest.fn();
const mockCacheSet = jest.fn();

jest.mock("../src/lib/redis", () => ({
  cacheGet: (...args: unknown[]) => mockCacheGet(...args),
  cacheSet: (...args: unknown[]) => mockCacheSet(...args),
}));

type ActivityVisualModule = typeof import("../src/lib/activityVisual");

const loadModule = (): ActivityVisualModule =>
  require("../src/lib/activityVisual") as ActivityVisualModule;

const fetchMock = jest.fn();
const originalFetch = global.fetch;

const wikiResponse = (pages: Record<string, unknown>) =>
  Promise.resolve({
    ok: true,
    status: 200,
    json: async () => ({ query: { pages } }),
  });

const imageResponse = (
  bytes: number[],
  contentType = "image/jpeg",
  contentLength?: string,
) =>
  Promise.resolve({
    ok: true,
    status: 200,
    headers: new Headers({
      "content-type": contentType,
      ...(contentLength ? { "content-length": contentLength } : {}),
    }),
    arrayBuffer: async () => Uint8Array.from(bytes).buffer,
  });

beforeEach(() => {
  jest.resetModules();
  fetchMock.mockReset();
  mockCacheGet.mockReset();
  mockCacheSet.mockReset();
  mockCacheGet.mockResolvedValue(null);
  mockCacheSet.mockResolvedValue(undefined);
  global.fetch = fetchMock as unknown as typeof fetch;
});

afterAll(() => {
  global.fetch = originalFetch;
});

describe("buildActivityVisualQueries", () => {
  it("maps activity titles to concise lookup phrases", () => {
    const { buildActivityVisualQueries } = loadModule();

    expect(buildActivityVisualQueries("Morning run")).toEqual([
      "running",
      "run",
    ]);
    expect(buildActivityVisualQueries("Evening walk")).toEqual([
      "walking",
      "walk",
    ]);
    expect(buildActivityVisualQueries("Badminton match")).toEqual([
      "badminton",
    ]);
    expect(buildActivityVisualQueries("   ")).toEqual([]);
  });
});

describe("resolveActivityVisualDataUrl", () => {
  it("resolves an activity image to a base64 data URL and caches it", async () => {
    const imageUrl =
      "https://upload.wikimedia.org/wikipedia/commons/thumb/r/running.jpg/640px-running.jpg";
    fetchMock.mockImplementation((input: unknown) => {
      const url = String(input);
      if (url.includes("en.wikipedia.org/w/api.php")) {
        return wikiResponse({
          "1": {
            index: 1,
            title: "Running",
            description: "Method of locomotion",
            thumbnail: { source: imageUrl },
          },
        });
      }
      if (url === imageUrl) {
        return imageResponse([1, 2, 3, 4], "image/jpeg", "4");
      }
      return Promise.resolve({ ok: false, status: 404 });
    });

    const { resolveActivityVisualDataUrl } = loadModule();
    const expected = `data:image/jpeg;base64,${Buffer.from([1, 2, 3, 4]).toString("base64")}`;

    const first = await resolveActivityVisualDataUrl("Morning run");
    expect(first).toBe(expected);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(String(fetchMock.mock.calls[0][0])).toContain(
      "en.wikipedia.org/w/api.php",
    );
    expect(String(fetchMock.mock.calls[0][0])).toContain("gsrsearch=running");
    expect(mockCacheSet).toHaveBeenCalledWith(
      "activity-visual:v1:morning run",
      { dataUrl: expected },
      { ex: 30 * 24 * 60 * 60 },
    );

    const second = await resolveActivityVisualDataUrl("Morning run");
    expect(second).toBe(expected);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(mockCacheGet).toHaveBeenCalledTimes(1);
    expect(mockCacheSet).toHaveBeenCalledTimes(1);
  });

  it("uses a cached Redis result without fetching", async () => {
    mockCacheGet.mockResolvedValueOnce({
      dataUrl: "data:image/png;base64,AAAA",
    });
    const { resolveActivityVisualDataUrl } = loadModule();

    const result = await resolveActivityVisualDataUrl("Evening walk");
    expect(result).toBe("data:image/png;base64,AAAA");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(mockCacheSet).not.toHaveBeenCalled();

    // The Redis hit is promoted to the in-memory cache.
    await resolveActivityVisualDataUrl("Evening walk");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(mockCacheGet).toHaveBeenCalledTimes(1);
  });

  it("caches and returns null when no matching activity image is found", async () => {
    fetchMock.mockImplementation(() => wikiResponse({}));
    const { resolveActivityVisualDataUrl } = loadModule();

    const first = await resolveActivityVisualDataUrl("Morning run");
    expect(first).toBeNull();
    // Queries: "running", then "run".
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(mockCacheSet).toHaveBeenCalledWith(
      "activity-visual:v1:morning run",
      { dataUrl: null },
      { ex: 6 * 60 * 60 },
    );

    const second = await resolveActivityVisualDataUrl("Morning run");
    expect(second).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(mockCacheGet).toHaveBeenCalledTimes(1);
  });
});
