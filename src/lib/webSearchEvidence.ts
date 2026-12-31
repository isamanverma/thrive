import { logger } from "./logger";
import {
  cleanText,
  extractNutritionFacts,
  extractTitle,
  hasNutritionKeyword,
  sanitizeFact,
  stripHtml,
} from "./webSearchFacts";
import {
  isSafeFetchUrl,
  resolveSafeFetchUrl,
} from "./webSearchUrl";

export interface PageEvidence {
  url: string;
  title: string;
  facts: string[];
}

export interface TextFetchResult {
  status: number;
  ok: boolean;
  headers: { get(name: string): string | null };
  text: string;
}

export {
  cleanText,
  extractNutritionFacts,
  hasNutritionKeyword,
  sanitizeFact,
  stripHtml,
};

const DEFAULT_PAGE_TIMEOUT_MS = 4000;
const DEFAULT_PAGE_MAX_BYTES = 150_000;
const USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.floor(value)));
}

export async function readResponseTextCapped(
  response: Response,
  maxBytes: number,
): Promise<string> {
  const body = response.body;
  if (body && typeof body.getReader === "function") {
    const reader = body.getReader();
    const decoder = new TextDecoder();
    let total = 0;
    let text = "";
    try {
      while (total < maxBytes) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!value) continue;
        const chunk = value instanceof Uint8Array ? value : new Uint8Array(value);
        const remaining = maxBytes - total;
        const slice =
          chunk.byteLength > remaining ? chunk.slice(0, remaining) : chunk;
        total += slice.byteLength;
        text += decoder.decode(slice, { stream: total < maxBytes });
        if (chunk.byteLength > remaining) break;
      }
    } catch {
      // Return whatever was decoded.
    } finally {
      // Do not await cancel: a stalled reader must not hang deadline cleanup.
      try {
        void reader.cancel().catch(() => undefined);
      } catch {
        // Ignore cancellation errors.
      }
    }
    return text;
  }
  try {
    const textFn = (response as Response).text;
    if (typeof textFn === "function") {
      const text = await textFn.call(response);
      return String(text ?? "").slice(0, maxBytes);
    }
    const jsonFn = (response as unknown as { json?: () => Promise<unknown> }).json;
    if (typeof jsonFn === "function") {
      const data = await jsonFn.call(response);
      return JSON.stringify(data ?? "").slice(0, maxBytes);
    }
    return "";
  } catch {
    return "";
  }
}

/**
 * Fetch with a single shared deadline covering headers AND body consumption.
 * A stalled body is raced against the deadline and the request is aborted.
 */
export async function fetchTextWithDeadline(
  url: string,
  init: RequestInit,
  deadlineAt: number,
  maxBytes: number,
): Promise<TextFetchResult | null> {
  const remaining = deadlineAt - Date.now();
  if (remaining <= 0) return null;
  const controller = new AbortController();
  let abortTimer: ReturnType<typeof setTimeout> | undefined;
  const abortPromise = new Promise<never>((_resolve, reject) => {
    abortTimer = setTimeout(() => {
      try {
        controller.abort();
      } catch {
        // Ignore abort errors.
      }
      reject(new Error("Request deadline exceeded"));
    }, remaining);
  });
  try {
    const response = await Promise.race([
      fetch(url, { ...init, signal: controller.signal }),
      abortPromise,
    ]);
    const status =
      typeof response.status === "number" ? response.status : 200;
    const ok =
      typeof response.ok === "boolean"
        ? response.ok
        : status >= 200 && status < 300;
    const headers =
      response.headers ??
      ({ get: () => null } as { get(name: string): string | null });
    if (status >= 300 && status < 400) {
      return { status, ok, headers, text: "" };
    }
    if (!ok) {
      return { status, ok, headers, text: "" };
    }
    const text = await Promise.race([
      readResponseTextCapped(response, maxBytes),
      abortPromise,
    ]);
    return { status, ok, headers, text };
  } catch {
    return null;
  } finally {
    if (abortTimer) clearTimeout(abortTimer);
  }
}

export function getBrowserUserAgent(): string {
  return USER_AGENT;
}

/**
 * Fetch a single result page with SSRF protection (literal + DNS checks on
 * every hop), timeout, and response size cap. Never throws; returns empty
 * evidence on rejection/errors.
 */
export async function fetchPageEvidence(
  url: string,
  options?: { timeoutMs?: number; maxBytes?: number },
): Promise<PageEvidence> {
  const timeoutMs = clamp(
    options?.timeoutMs ?? DEFAULT_PAGE_TIMEOUT_MS,
    1,
    15_000,
  );
  const maxBytes = clamp(
    options?.maxBytes ?? DEFAULT_PAGE_MAX_BYTES,
    1_000,
    1_000_000,
  );
  let currentUrl = typeof url === "string" ? url.trim() : "";
  const empty = (value: string): PageEvidence => ({
    url: value,
    title: "",
    facts: [],
  });
  if (!currentUrl || !isSafeFetchUrl(currentUrl)) return empty(currentUrl);

  const deadline = Date.now() + timeoutMs;
  try {
    for (let hop = 0; hop <= 2; hop += 1) {
      if (Date.now() >= deadline) break;
      const safeUrl = await resolveSafeFetchUrl(currentUrl);
      if (!safeUrl) return empty(currentUrl);
      currentUrl = safeUrl;
      const response = await fetchTextWithDeadline(
        currentUrl,
        {
          method: "GET",
          redirect: "manual",
          headers: {
            "User-Agent": USER_AGENT,
            Accept:
              "text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.5",
            "Accept-Language": "en-US,en;q=0.9",
          },
        },
        deadline,
        maxBytes,
      );
      if (!response) break;
      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get("location");
        if (!location || hop === 2) break;
        let nextUrl: string;
        try {
          nextUrl = new URL(location, currentUrl).toString();
        } catch {
          break;
        }
        if (!isSafeFetchUrl(nextUrl)) break;
        currentUrl = nextUrl;
        continue;
      }
      if (!response.ok) break;
      const contentType = response.headers.get("content-type") ?? "";
      if (
        contentType &&
        !/(?:text\/html|application\/xhtml\+xml|text\/plain)/i.test(
          contentType,
        )
      ) {
        return empty(currentUrl);
      }
      const text = response.text;
      if (!text) return empty(currentUrl);
      const title =
        extractTitle(text) || new URL(currentUrl).hostname.toLowerCase();
      const facts = extractNutritionFacts(text, currentUrl);
      return { url: currentUrl, title, facts };
    }
    return empty(currentUrl);
  } catch {
    logger.warn("web-search", "page fetch failed");
    return empty(currentUrl);
  }
}
