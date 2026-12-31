const mockFetch = jest.fn();
const originalFetch = global.fetch;

function mockResponse(
  body: string,
  options: {
    status?: number;
    ok?: boolean;
    headers?: Record<string, string>;
    json?: unknown;
  } = {},
): Response {
  const status = options.status ?? 200;
  const headers = options.headers ?? {};
  return {
    ok: options.ok ?? (status >= 200 && status < 300),
    status,
    headers: {
      get: (name: string) => headers[name.toLowerCase()] ?? null,
    },
    text: async () =>
      body || (options.json !== undefined ? JSON.stringify(options.json) : ""),
    json: async () =>
      options.json !== undefined ? options.json : JSON.parse(body),
  } as unknown as Response;
}

import {
  clearWebSearchCache,
  extractNutritionFacts,
  fetchPageEvidence,
  isSafeFetchUrl,
  resolveResultUrl,
  searchNutritionEvidence,
  searchWeb,
  setWebSearchDnsResolver,
} from "../src/lib/webSearch";

beforeEach(() => {
  setWebSearchDnsResolver(async () => ["93.184.216.34"]);
});

afterAll(() => {
  setWebSearchDnsResolver(null);
});

const googleHtmlFixture = (items: Array<{ href: string; title: string; snippet?: string }>) =>
  `<html><body>${items
    .map(
      (item) =>
        `<div><a href="${item.href}">${item.title}</a>${
          item.snippet ? `<div class="VwiC3b">${item.snippet}</div>` : ""
        }</div>`,
    )
    .join("")}</body></html>`;

const ddgHtmlFixture =
  '<html><body><div class="result">' +
  '<a rel="nofollow" class="result__a" href="//duckduckgo.com/l/?uddg=https%3A%2F%2Fexample.com%2Fnutrition">Example Yogurt</a>' +
  '<a class="result__snippet" href="https://duckduckgo.com/y.js?ad=1">120 calories per serving, 15g protein.</a>' +
  "</div></body></html>";

describe("searchWeb", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    mockFetch.mockReset();
    clearWebSearchCache();
    global.fetch = mockFetch as unknown as typeof fetch;
    delete process.env.GOOGLE_SEARCH_API_KEY;
    delete process.env.GOOGLE_CSE_ID;
  });

  afterAll(() => {
    global.fetch = originalFetch;
    process.env = originalEnv;
  });

  it("uses the Google Custom Search JSON API when configured", async () => {
    process.env.GOOGLE_SEARCH_API_KEY = "test-google-key";
    process.env.GOOGLE_CSE_ID = "test-cx";
    mockFetch.mockResolvedValueOnce(
      mockResponse("", {
        json: {
          items: [
            {
              title: "Fage 2% nutrition",
              link: "https://fage.com/products/2-percent",
              snippet: "150 calories, 20g protein per 170g cup.",
            },
            {
              title: "Duplicate",
              link: "https://fage.com/products/2-percent",
              snippet: "dupe",
            },
            { title: "Bad link", link: "javascript:alert(1)", snippet: "x" },
          ],
        },
      }),
    );

    const results = await searchWeb("Fage 2% yogurt calories", {
      limit: 3,
    });
    expect(mockFetch).toHaveBeenCalledTimes(1);
    const calledUrl = String(mockFetch.mock.calls[0][0]);
    expect(calledUrl).toContain("https://www.googleapis.com/customsearch/v1");
    expect(calledUrl).toContain("q=Fage+2%25+yogurt+calories");
    expect(calledUrl).toContain("num=3");
    expect(calledUrl).toContain("key=test-google-key");
    expect(calledUrl).toContain("cx=test-cx");
    expect(results).toEqual([
      {
        title: "Fage 2% nutrition",
        url: "https://fage.com/products/2-percent",
        snippet: "150 calories, 20g protein per 170g cup.",
      },
    ]);
  });

  it("parses Google HTML results and decodes /url?q= redirects", async () => {
    mockFetch.mockResolvedValueOnce(
      mockResponse(
        googleHtmlFixture([
          {
            href: "/url?q=https%3A%2F%2Ffage.com%2Fproducts%2F2&sa=U&ved=abc",
            title: "Fage 2% Plain",
            snippet: "Fage 2% Greek yogurt: 150 calories, 20g protein.",
          },
          {
            href: "/search?q=more",
            title: "Internal search",
          },
          {
            href: "https://www.google.com/preferences",
            title: "Google prefs",
          },
          {
            href: "https://brand.test/a",
            title: "Brand A",
            snippet: "Brand A yogurt 120 kcal.",
          },
          {
            href: "https://brand.test/a",
            title: "Brand A duplicate",
          },
        ]),
      ),
    );

    const results = await searchWeb("greek yogurt calories", { limit: 5 });
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(results).toEqual([
      {
        title: "Fage 2% Plain",
        url: "https://fage.com/products/2",
        snippet: "Fage 2% Greek yogurt: 150 calories, 20g protein.",
      },
      {
        title: "Brand A",
        url: "https://brand.test/a",
        snippet: "Brand A yogurt 120 kcal.",
      },
    ]);
  });

  it("falls back to DuckDuckGo HTML when Google HTML is empty/blocked", async () => {
    mockFetch
      .mockResolvedValueOnce(mockResponse("<html>unusual traffic</html>"))
      .mockResolvedValueOnce(mockResponse(ddgHtmlFixture));

    const results = await searchWeb("ddg yogurt");
    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(String(mockFetch.mock.calls[0][0])).toContain("google.com/search");
    expect(String(mockFetch.mock.calls[1][0])).toContain(
      "html.duckduckgo.com/html/",
    );
    expect(results).toEqual([
      {
        title: "Example Yogurt",
        url: "https://example.com/nutrition",
        snippet: "120 calories per serving, 15g protein.",
      },
    ]);
  });

  it("cleans redirect URLs, rejects non-http(s)/internal links, dedupes, and caps", async () => {
    expect(resolveResultUrl("/url?q=https%3A%2F%2Fexample.org%2Fp&amp;sa=U")).toBe(
      "https://example.org/p",
    );
    expect(
      resolveResultUrl(
        "//duckduckgo.com/l/?uddg=https%3A%2F%2Fexample.org%2Fq",
      ),
    ).toBe("https://example.org/q");
    expect(resolveResultUrl("javascript:alert(1)")).toBeNull();
    expect(resolveResultUrl("ftp://example.org/file")).toBeNull();
    expect(resolveResultUrl("https://www.google.com/search?q=x")).toBeNull();
    expect(resolveResultUrl("https://user:pass@example.org/x")).toBeNull();
    expect(resolveResultUrl("http://example.org:8080/x")).toBeNull();
    expect(
      resolveResultUrl("https://www.google.com:8080/url?q=https://example.org/x"),
    ).toBeNull();
    expect(resolveResultUrl("http://localhost/x")).toBeNull();
    expect(resolveResultUrl("http://127.0.0.1/x")).toBeNull();
    expect(
      resolveResultUrl(`https://example.org/${"a".repeat(2100)}`),
    ).toBeNull();

    let chain = "https://example.org/final";
    for (let i = 0; i < 4; i += 1) {
      chain = `https://www.google.com/url?q=${encodeURIComponent(chain)}`;
    }
    expect(resolveResultUrl(chain)).toBe("https://example.org/final");
    for (let i = 0; i < 5; i += 1) {
      chain = `https://www.google.com/url?q=${encodeURIComponent(chain)}`;
    }
    expect(resolveResultUrl(chain)).toBeNull();

    mockFetch.mockResolvedValueOnce(
      mockResponse(
        googleHtmlFixture([
          { href: "https://one.test/a", title: "One" },
          { href: "https://two.test/b", title: "Two" },
          { href: "https://three.test/c", title: "Three" },
        ]),
      ),
    );
    const results = await searchWeb("cap test", { limit: 2 });
    expect(results).toHaveLength(2);
    expect(results.map((item) => item.url)).toEqual([
      "https://one.test/a",
      "https://two.test/b",
    ]);
  });

  it("returns [] on timeout without throwing", async () => {
    mockFetch.mockImplementation(
      (_url: string, init?: RequestInit) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () =>
            reject(new Error("aborted")),
          );
        }),
    );
    const started = Date.now();
    const results = await searchWeb("slow query", { timeoutMs: 40 });
    expect(results).toEqual([]);
    expect(Date.now() - started).toBeLessThan(400);
    // Google HTML consumed the shared deadline, so DDG fallback is skipped.
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it("bounds a stalled response body within the search deadline", async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      headers: { get: () => "text/html" },
      text: () => new Promise(() => undefined),
    } as unknown as Response);
    const started = Date.now();
    const results = await searchWeb("stalled body query", { timeoutMs: 60 });
    expect(results).toEqual([]);
    expect(Date.now() - started).toBeLessThan(500);
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it("bounds a stalled Google CSE JSON body within the deadline", async () => {
    process.env.GOOGLE_SEARCH_API_KEY = "test-google-key";
    process.env.GOOGLE_CSE_ID = "test-cx";
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      headers: { get: () => "application/json" },
      text: () => new Promise(() => undefined),
    } as unknown as Response);
    const started = Date.now();
    const results = await searchWeb("stalled api query", { timeoutMs: 60 });
    expect(results).toEqual([]);
    expect(Date.now() - started).toBeLessThan(500);
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it("falls through Google CSE empty results to Google HTML then DDG", async () => {
    process.env.GOOGLE_SEARCH_API_KEY = "test-google-key";
    process.env.GOOGLE_CSE_ID = "test-cx";
    mockFetch
      .mockResolvedValueOnce(mockResponse("", { json: { items: [] } }))
      .mockResolvedValueOnce(
        mockResponse(
          googleHtmlFixture([
            {
              href: "https://html-fallback.test/a",
              title: "HTML fallback result",
              snippet: "120 calories per serving.",
            },
          ]),
        ),
      );
    const results = await searchWeb("api empty fallback");
    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(String(mockFetch.mock.calls[0][0])).toContain(
      "googleapis.com/customsearch",
    );
    expect(String(mockFetch.mock.calls[1][0])).toContain("google.com/search");
    expect(results).toEqual([
      {
        title: "HTML fallback result",
        url: "https://html-fallback.test/a",
        snippet: "120 calories per serving.",
      },
    ]);

    clearWebSearchCache();
    mockFetch.mockReset();
    mockFetch
      .mockRejectedValueOnce(new Error("api down"))
      .mockResolvedValueOnce(mockResponse("<html></html>"))
      .mockResolvedValueOnce(mockResponse(ddgHtmlFixture));
    const ddgResults = await searchWeb("api failed fallback");
    expect(mockFetch).toHaveBeenCalledTimes(3);
    expect(String(mockFetch.mock.calls[2][0])).toContain(
      "html.duckduckgo.com/html/",
    );
    expect(ddgResults[0].url).toBe("https://example.com/nutrition");
  });

  it("returns [] on network errors without throwing", async () => {
    mockFetch.mockRejectedValue(new Error("network down"));
    await expect(searchWeb("failing query")).resolves.toEqual([]);
  });

  it("does not cache empty results", async () => {
    mockFetch
      .mockResolvedValueOnce(mockResponse("<html></html>"))
      .mockResolvedValueOnce(mockResponse("<html></html>"));
    expect(await searchWeb("empty query")).toEqual([]);
    expect(mockFetch).toHaveBeenCalledTimes(2);

    mockFetch.mockResolvedValueOnce(
      mockResponse(
        googleHtmlFixture([
          { href: "https://nonempty.test/a", title: "Now found" },
        ]),
      ),
    );
    const results = await searchWeb("empty query");
    expect(mockFetch).toHaveBeenCalledTimes(3);
    expect(results[0].url).toBe("https://nonempty.test/a");
  });

  it("caches repeated queries and clears via clearWebSearchCache", async () => {
    mockFetch.mockReturnValue(
      Promise.resolve(
        mockResponse(
          googleHtmlFixture([
            { href: "https://cache.test/a", title: "Cached" },
          ]),
        ),
      ),
    );
    const first = await searchWeb("same query");
    const second = await searchWeb("same query");
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(second).toEqual(first);

    clearWebSearchCache();
    await searchWeb("same query");
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });
});

describe("extractNutritionFacts", () => {
  it("extracts JSON-LD nutrition, meta descriptions, and keyword text safely", () => {
    const html = `<!doctype html><html><head>
      <title>Fage 2% Yogurt</title>
      <meta name="description" content="Fage 2% cup has 150 calories and 20g protein." />
      <script type="application/ld+json">${JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Recipe",
        name: "Yogurt bowl",
        nutrition: {
          "@type": "NutritionInformation",
          calories: "150 calories",
          proteinContent: "20 g",
          carbohydrateContent: "8 g",
          fatContent: "4 g",
          servingSize: "170 g",
        },
      })}</script>
      <script>window.__secret = "calorie calorie calorie <b>hack</b>";</script>
    </head><body>
      <p>Per serving this yogurt has 150 calories, 20g protein, 8g carbs and 4g fat.</p>
      <p>${"Lots of filler text. ".repeat(30)}</p>
      <p>More talk about calories and fat in a long paragraph that should be trimmed to a bounded fact length.</p>
    </body></html>`;

    const facts = extractNutritionFacts(html, "https://fage.com/p");
    expect(facts.length).toBeGreaterThan(0);
    expect(facts.length).toBeLessThanOrEqual(6);
    expect(facts.join(" ")).toContain("150");
    expect(facts.join(" ")).toContain("protein 20 g");
    expect(facts.some((fact) => fact.includes("Fage 2% cup has 150 calories"))).toBe(
      true,
    );
    for (const fact of facts) {
      expect(fact.length).toBeLessThanOrEqual(240);
      expect(fact).not.toContain("<script");
      expect(fact).not.toContain("hack");
      expect(fact).not.toContain("window.__secret");
    }
  });

  it("uses a nutrition-bearing snippet and caps fact count/length", () => {
    const html = `<body>${Array.from(
      { length: 20 },
      (_, i) => `<p>Item ${i}: 100 calories, 5g protein, 10g carbs, 3g fat per serving.</p>`,
    ).join("")}</body>`;
    const facts = extractNutritionFacts(
      html,
      "https://example.com",
      "Search snippet: 200 kcal per serving.",
    );
    expect(facts.length).toBeGreaterThan(0);
    expect(facts.length).toBeLessThanOrEqual(6);
    expect(facts.every((fact) => fact.length <= 240)).toBe(true);
    expect(
      extractNutritionFacts("", "https://example.com", "90 calories per cup"),
    ).toEqual(["90 calories per cup"]);
  });
});

describe("fetchPageEvidence", () => {
  beforeEach(() => {
    mockFetch.mockReset();
    global.fetch = mockFetch as unknown as typeof fetch;
    delete process.env.GOOGLE_SEARCH_API_KEY;
    delete process.env.GOOGLE_CSE_ID;
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  it("rejects unsafe URLs without fetching (SSRF guard)", async () => {
    const unsafe = [
      "http://localhost:3000/api",
      "http://localhost.:3000/api",
      "http://metadata.google.internal./computeMetadata",
      "http://127.0.0.1/admin",
      "http://10.0.0.5/",
      "http://172.16.0.1/",
      "http://192.168.1.20/",
      "http://169.254.169.254/latest/meta-data",
      "http://[::1]/",
      "http://[::ffff:7f00:1]/",
      "http://[::ffff:169.254.169.254]/",
      "http://[::ffff:127.0.0.1]/",
      "http://[fc00::1]/",
      "http://[fe80::1]/",
      "http://[ff02::1]/",
      "http://[::]/",
      "http://printer.local/",
      "http://printer.local./",
      "http://0.0.0.0/",
      "http://user:pass@example.com/",
      "http://example.com:8080/",
      "file:///etc/passwd",
      "ftp://example.com/file",
      "javascript:alert(1)",
    ];
    for (const url of unsafe) {
      expect(isSafeFetchUrl(url)).toBe(false);
      const evidence = await fetchPageEvidence(url);
      expect(evidence.facts).toEqual([]);
    }
    expect(mockFetch).not.toHaveBeenCalled();
    expect(isSafeFetchUrl("https://example.com:443/path")).toBe(true);
    expect(isSafeFetchUrl("http://example.com:80/path")).toBe(true);
  });

  it("rejects hostnames resolving to private/loopback/link-local/metadata addresses", async () => {
    const privateAddresses = [
      "127.0.0.1",
      "10.0.0.5",
      "172.16.0.1",
      "192.168.1.20",
      "169.254.169.254",
      "::1",
      "fc00::1",
      "fe80::1",
      "::ffff:7f00:1",
      "::ffff:169.254.169.254",
    ];
    for (const address of privateAddresses) {
      setWebSearchDnsResolver(async () => [address]);
      const evidence = await fetchPageEvidence("https://evil.example.com/page");
      expect(evidence.facts).toEqual([]);
    }
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("rejects hostnames when DNS resolution fails or returns no records", async () => {
    setWebSearchDnsResolver(async () => {
      throw new Error("ENOTFOUND");
    });
    expect(
      (await fetchPageEvidence("https://missing.example.com/page")).facts,
    ).toEqual([]);
    setWebSearchDnsResolver(async () => []);
    expect(
      (await fetchPageEvidence("https://empty.example.com/page")).facts,
    ).toEqual([]);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("re-validates DNS on redirect hops", async () => {
    setWebSearchDnsResolver(async (host) =>
      host === "public.example.com" ? ["93.184.216.34"] : ["127.0.0.1"],
    );
    mockFetch.mockResolvedValueOnce(
      mockResponse("", {
        status: 302,
        headers: { location: "https://private-hop.example.com/secret" },
      }),
    );
    const evidence = await fetchPageEvidence(
      "https://public.example.com/start",
    );
    expect(evidence.facts).toEqual([]);
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it("returns empty evidence when a safe page body stalls past the deadline", async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      headers: { get: () => "text/html" },
      text: () => new Promise(() => undefined),
    } as unknown as Response);
    const started = Date.now();
    const evidence = await fetchPageEvidence("https://stall.example.com/page", {
      timeoutMs: 60,
    });
    expect(evidence.facts).toEqual([]);
    expect(Date.now() - started).toBeLessThan(500);
  });

  it("fetches a safe page, caps content size, and extracts title/facts", async () => {
    const html = `<html><head><title>Fage 2% Cup</title></head><body><p>150 calories, 20g protein, 8g carbs, 4g fat per 170g cup.</p></body></html>`;
    mockFetch.mockResolvedValueOnce(
      mockResponse(html, { headers: { "content-type": "text/html" } }),
    );
    const evidence = await fetchPageEvidence("https://fage.com/products/2");
    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [, init] = mockFetch.mock.calls[0];
    expect(init).toMatchObject({ method: "GET", redirect: "manual" });
    expect(evidence.url).toBe("https://fage.com/products/2");
    expect(evidence.title).toBe("Fage 2% Cup");
    expect(evidence.facts.length).toBeGreaterThan(0);
    expect(evidence.facts.join(" ")).toContain("150");
  });

  it("returns empty evidence on errors/timeouts/non-http responses", async () => {
    mockFetch.mockRejectedValueOnce(new Error("boom"));
    expect(
      (await fetchPageEvidence("https://ok.test/page")).facts,
    ).toEqual([]);

    mockFetch.mockResolvedValueOnce(
      mockResponse("", { status: 404, ok: false }),
    );
    expect(
      (await fetchPageEvidence("https://ok.test/missing")).facts,
    ).toEqual([]);
  });

  it("does not follow redirects to private hosts", async () => {
    mockFetch.mockResolvedValueOnce(
      mockResponse("", {
        status: 302,
        headers: { location: "http://127.0.0.1/internal" },
      }),
    );
    const evidence = await fetchPageEvidence("https://ok.test/redirect");
    expect(evidence.facts).toEqual([]);
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });
});

describe("searchNutritionEvidence", () => {
  beforeEach(() => {
    mockFetch.mockReset();
    clearWebSearchCache();
    global.fetch = mockFetch as unknown as typeof fetch;
    delete process.env.GOOGLE_SEARCH_API_KEY;
    delete process.env.GOOGLE_CSE_ID;
    mockFetch.mockImplementation(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("google.com/search")) {
        const q = new URL(url).searchParams.get("q") ?? "q";
        const key = encodeURIComponent(q);
        return mockResponse(
          googleHtmlFixture([
            {
              href: `https://site.test/${key}/a`,
              title: `${q} result A`,
              snippet: `${q} 120 calories per serving.`,
            },
            {
              href: `https://site.test/${key}/b`,
              title: `${q} result B`,
              snippet: `${q} 130 calories per serving.`,
            },
            {
              href: `https://site.test/${key}/c`,
              title: `${q} result C`,
              snippet: `${q} 140 calories per serving.`,
            },
          ]),
        );
      }
      if (url.startsWith("https://site.test/")) {
        return mockResponse(
          `<html><head><title>Page ${url}</title></head><body><p>Nutrition facts: 150 calories, 10g protein, 20g carbs, 5g fat per serving.</p></body></html>`,
        );
      }
      return mockResponse("");
    });
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  it("runs at most 4 queries and fetches at most 5 result pages", async () => {
    const queries = Array.from({ length: 6 }, (_, i) => ({
      query: `query ${i} yogurt calories`,
      ingredient: `ingredient ${i}`,
    }));
    const evidence = await searchNutritionEvidence(queries, {
      resultsPerQuery: 2,
    });

    expect(evidence.length).toBeLessThanOrEqual(4);
    expect(evidence).toHaveLength(4);
    expect(evidence[0].ingredient).toBe("ingredient 0");
    expect(evidence[0].results.length).toBeLessThanOrEqual(2);

    const urls = mockFetch.mock.calls.map((call) => String(call[0]));
    const searchCalls = urls.filter((url) => url.includes("google.com/search"));
    const pageCalls = urls.filter((url) => url.startsWith("https://site.test/"));
    expect(searchCalls).toHaveLength(4);
    expect(pageCalls.length).toBeLessThanOrEqual(5);
    expect(pageCalls.length).toBeGreaterThan(0);

    for (const entry of evidence) {
      expect(entry.results.length).toBeLessThanOrEqual(2);
      expect(entry.facts.length).toBeGreaterThan(0);
      expect(entry.facts.every((fact) => fact.facts.length > 0)).toBe(true);
    }
    expect(evidence[0].facts[0].facts.join(" ")).toContain("150");
  });

  it("skips page fetches when fetchPages is false", async () => {
    const evidence = await searchNutritionEvidence(
      [{ query: "no pages yogurt calories" }],
      { fetchPages: false },
    );
    expect(evidence).toHaveLength(1);
    const urls = mockFetch.mock.calls.map((call) => String(call[0]));
    expect(urls.some((url) => url.startsWith("https://site.test/"))).toBe(false);
    expect(urls.every((url) => url.includes("google.com/search"))).toBe(true);
  });

  it("returns [] for empty queries and filters queries with no results", async () => {
    expect(await searchNutritionEvidence([])).toEqual([]);
    clearWebSearchCache();
    mockFetch.mockResolvedValue(mockResponse("<html></html>"));
    const evidence = await searchNutritionEvidence([
      { query: "nothing matches this" },
    ]);
    expect(evidence).toEqual([]);
  });

  it("bounds work with an overall timeout and returns gracefully", async () => {
    mockFetch.mockImplementation(
      () =>
        new Promise(() => {
          // Never resolves: timeout/abort wrappers must keep this bounded.
        }),
    );
    const started = Date.now();
    const evidence = await searchNutritionEvidence(
      [{ query: "hanging query" }],
      { timeoutMs: 120 },
    );
    expect(evidence).toEqual([]);
    expect(Date.now() - started).toBeLessThan(600);
  });
});
