jest.mock("../src/lib/redis", () => ({
  cacheGet: jest.fn(async () => null),
  cacheSet: jest.fn(async () => undefined),
}));

import {
  buildMealVisualQueries,
  resolveMealVisualUrl,
} from "../src/lib/mealVisual";

const fetchMock = jest.fn();
const originalFetch = global.fetch;

function wikiResponse(pages: Record<string, unknown>) {
  return Promise.resolve({
    ok: true,
    status: 200,
    json: async () => ({ query: { pages } }),
  } as Response);
}

beforeEach(() => {
  fetchMock.mockReset();
  global.fetch = fetchMock as unknown as typeof fetch;
});

afterAll(() => {
  global.fetch = originalFetch;
});

describe("buildMealVisualQueries", () => {
  it("uses the dish name before 'with' and strips quantities", () => {
    const queries = buildMealVisualQueries(
      "Masala Dosa with 3 Large Mendu Vada",
    );
    expect(queries[0]).toBe("masala dosa");
    expect(queries).not.toContain("with 3 large mendu vada");
  });

  it("strips preparation descriptors and tries the head ingredient", () => {
    const queries = buildMealVisualQueries(
      "Overnight High-Protein Coffee Oats Bowl",
    );
    expect(queries).toContain("coffee oats");
    expect(queries).toContain("oats");
    expect(queries.some((query) => query.includes("overnight"))).toBe(false);
    expect(queries.some((query) => query.includes("bowl"))).toBe(false);
  });

  it("extracts a simple search phrase for egg sandwiches", () => {
    const queries = buildMealVisualQueries(
      "2 Egg Sandwich with Roasted Garlic Mayo & Ketchup",
    );
    expect(queries[0]).toBe("egg sandwich");
  });
});

describe("resolveMealVisualUrl", () => {
  it("resolves a food image from the top food result and caches it", async () => {
    const image =
      "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dosa.jpg/640px-dosa.jpg";
    fetchMock.mockImplementation(() =>
      wikiResponse({
        "1": {
          index: 1,
          title: "Masala dosa",
          description: "South Indian dosa dish",
          thumbnail: { source: image },
        },
      }),
    );

    const first = await resolveMealVisualUrl(
      "Masala Dosa with 7 Large Vada",
    );
    expect(first).toBe(image);

    const second = await resolveMealVisualUrl(
      "Masala Dosa with 7 Large Vada",
    );
    expect(second).toBe(image);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const requestedUrl = String(fetchMock.mock.calls[0][0]);
    expect(requestedUrl).toContain("en.wikipedia.org/w/api.php");
    expect(requestedUrl).toContain("gsrsearch=masala+dosa");
  });

  it("skips non-food pages such as films and accepts a relevant food page", async () => {
    const foodImage =
      "https://upload.wikimedia.org/wikipedia/commons/thumb/r/rajma.jpg/640px-rajma.jpg";
    fetchMock.mockImplementation(() =>
      wikiResponse({
        "1": {
          index: 1,
          title: "Rajma Chawal",
          description: "2018 film directed by Leena Yadav",
          thumbnail: {
            source:
              "https://upload.wikimedia.org/wikipedia/commons/thumb/f/film.jpg/640px-film.jpg",
          },
        },
        "2": {
          index: 2,
          title: "Rajma",
          description: "Red kidney beans dish from the Indian subcontinent",
          thumbnail: { source: foodImage },
        },
      }),
    );

    await expect(resolveMealVisualUrl("Rajma Chawal")).resolves.toBe(
      foodImage,
    );
  });

  it("returns null when results are unrelated or non-food", async () => {
    fetchMock.mockImplementation(() =>
      wikiResponse({
        "1": {
          index: 1,
          title: "Charles Fleischer",
          description: "American actor and comedian",
          thumbnail: {
            source:
              "https://upload.wikimedia.org/wikipedia/commons/thumb/a/actor.jpg/640px-actor.jpg",
          },
        },
      }),
    );

    await expect(
      resolveMealVisualUrl("Zzz Weird Homemade Mix"),
    ).resolves.toBeNull();
    expect(fetchMock).toHaveBeenCalled();
  });

  it("rejects lookalike image hosts that only end with wikimedia.org", async () => {
    fetchMock.mockImplementation(() =>
      wikiResponse({
        "1": {
          index: 1,
          title: "Masala dosa",
          description: "South Indian dosa dish",
          thumbnail: { source: "https://evilwikimedia.org/thumb/dosa.jpg" },
        },
      }),
    );

    await expect(resolveMealVisualUrl("Masala Dosa")).resolves.toBeNull();
  });

  it("returns a different image when excluded URLs are provided", async () => {
    const first =
      "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dosa-a.jpg/640px-dosa-a.jpg";
    const second =
      "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dosa-b.jpg/640px-dosa-b.jpg";
    fetchMock.mockImplementation(() =>
      wikiResponse({
        "1": {
          index: 1,
          title: "Masala dosa",
          description: "South Indian dosa dish",
          thumbnail: { source: first },
        },
        "2": {
          index: 2,
          title: "Dosa",
          description: "South Indian thin pancake dish",
          thumbnail: { source: second },
        },
      }),
    );

    await expect(
      resolveMealVisualUrl("Masala Dosa Alternative Choice"),
    ).resolves.toBe(first);
    await expect(
      resolveMealVisualUrl("Masala Dosa Alternative Choice", {
        excludeUrls: [first],
      }),
    ).resolves.toBe(second);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("keeps the cached image when no alternative is found", async () => {
    const image =
      "https://upload.wikimedia.org/wikipedia/commons/thumb/a/aloo.jpg/640px-aloo.jpg";
    fetchMock.mockImplementation(() =>
      wikiResponse({
        "1": {
          index: 1,
          title: "Aloo paratha",
          description: "Indian flatbread dish",
          thumbnail: { source: image },
        },
      }),
    );

    await expect(
      resolveMealVisualUrl("Aloo Paratha Alternative Cache"),
    ).resolves.toBe(image);
    const callsAfterFirst = fetchMock.mock.calls.length;
    await expect(
      resolveMealVisualUrl("Aloo Paratha Alternative Cache", {
        excludeUrls: [image],
      }),
    ).resolves.toBeNull();
    const callsAfterAlternative = fetchMock.mock.calls.length;
    expect(callsAfterAlternative).toBeGreaterThan(callsAfterFirst);

    await expect(
      resolveMealVisualUrl("Aloo Paratha Alternative Cache"),
    ).resolves.toBe(image);
    // The cached image survived the failed alternative lookup.
    expect(fetchMock.mock.calls.length).toBe(callsAfterAlternative);
  });

  it("returns null quietly when the lookup fails", async () => {
    fetchMock.mockRejectedValue(new Error("network down"));
    await expect(
      resolveMealVisualUrl("Zzz Totally Unique Meal Name"),
    ).resolves.toBeNull();
  });
});
