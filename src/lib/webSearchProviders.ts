import {
  cleanText,
  fetchTextWithDeadline,
  getBrowserUserAgent,
  stripHtml,
} from "./webSearchEvidence";
import { decodeHtmlEntities, resolveResultUrl } from "./webSearchUrl";

export interface ProviderSearchResult {
  title: string;
  url: string;
  snippet: string;
}

const MAX_SNIPPET_LENGTH = 320;
const SEARCH_JSON_MAX_BYTES = 256_000;
const SEARCH_HTML_MAX_BYTES = 500_000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function extractSnippetNear(html: string, index: number): string {
  const window = html.slice(index, index + 1800);
  const tagMatch = window.match(
    /<(div|span|p)[^>]*class=["'][^"']*(?:VwiC3b|IsZvec|aCOpRe|lEBKkf|result__snippet|snippet|description)[^"']*["'][^>]*>([\s\S]*?)<\/\1>/i,
  );
  if (tagMatch) {
    const text = stripHtml(tagMatch[2]);
    if (text) return text.slice(0, MAX_SNIPPET_LENGTH);
  }
  return "";
}

export function parseGoogleHtmlResults(
  html: string,
  limit: number,
): ProviderSearchResult[] {
  const results: ProviderSearchResult[] = [];
  const seen = new Set<string>();
  const anchorRe = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null;
  while ((match = anchorRe.exec(html)) !== null) {
    if (results.length >= limit) break;
    const url = resolveResultUrl(decodeHtmlEntities(match[1]));
    if (!url || seen.has(url)) continue;
    const title = stripHtml(match[2]);
    if (!title || title.length < 2) continue;
    const snippet = extractSnippetNear(html, match.index + match[0].length);
    seen.add(url);
    results.push({ title: title.slice(0, 200), url, snippet });
  }
  return results;
}

export function parseDuckDuckGoHtmlResults(
  html: string,
  limit: number,
): ProviderSearchResult[] {
  const results: ProviderSearchResult[] = [];
  const seen = new Set<string>();
  const snippetRe =
    /<(?:a|div)\b[^>]*class=["'][^"']*result__snippet[^"']*["'][^>]*>([\s\S]*?)<\/(?:a|div)>/gi;
  const snippets: string[] = [];
  let snippetMatch: RegExpExecArray | null;
  while ((snippetMatch = snippetRe.exec(html)) !== null) {
    snippets.push(stripHtml(snippetMatch[1]).slice(0, MAX_SNIPPET_LENGTH));
  }

  const anchorRe = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null;
  while ((match = anchorRe.exec(html)) !== null) {
    if (results.length >= limit) break;
    const url = resolveResultUrl(decodeHtmlEntities(match[1]));
    if (!url || seen.has(url)) continue;
    const title = stripHtml(match[2]);
    if (!title || title.length < 2) continue;
    const snippet =
      snippets[results.length] ??
      extractSnippetNear(html, match.index + match[0].length);
    seen.add(url);
    results.push({ title: title.slice(0, 200), url, snippet });
  }
  return results;
}

export async function searchGoogleApi(
  query: string,
  limit: number,
  deadlineAt: number,
): Promise<ProviderSearchResult[]> {
  const key = process.env.GOOGLE_SEARCH_API_KEY?.trim();
  const cx = process.env.GOOGLE_CSE_ID?.trim();
  if (!key || !cx) return [];
  const params = new URLSearchParams({
    key,
    cx,
    q: query,
    num: String(limit),
  });
  const response = await fetchTextWithDeadline(
    `https://www.googleapis.com/customsearch/v1?${params.toString()}`,
    { method: "GET", headers: { Accept: "application/json" } },
    deadlineAt,
    SEARCH_JSON_MAX_BYTES,
  );
  if (!response || !response.ok || !response.text) return [];
  let payload: unknown;
  try {
    payload = JSON.parse(response.text);
  } catch {
    return [];
  }
  if (!isRecord(payload) || !Array.isArray(payload.items)) return [];
  const results: ProviderSearchResult[] = [];
  const seen = new Set<string>();
  for (const item of payload.items) {
    if (results.length >= limit) break;
    if (!isRecord(item)) continue;
    const url = resolveResultUrl(
      typeof item.link === "string" ? item.link : "",
    );
    if (!url || seen.has(url)) continue;
    const title = cleanText(item.title, 200);
    if (!title) continue;
    seen.add(url);
    results.push({
      title,
      url,
      snippet: cleanText(item.snippet, MAX_SNIPPET_LENGTH),
    });
  }
  return results;
}

export async function searchGoogleHtml(
  query: string,
  limit: number,
  deadlineAt: number,
): Promise<ProviderSearchResult[]> {
  const params = new URLSearchParams({
    q: query,
    num: String(limit),
    hl: "en",
  });
  const response = await fetchTextWithDeadline(
    `https://www.google.com/search?${params.toString()}`,
    {
      method: "GET",
      headers: {
        "User-Agent": getBrowserUserAgent(),
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "en-US,en;q=0.9",
      },
    },
    deadlineAt,
    SEARCH_HTML_MAX_BYTES,
  );
  if (!response || !response.ok || !response.text) return [];
  return parseGoogleHtmlResults(response.text, limit);
}

export async function searchDuckDuckGoHtml(
  query: string,
  limit: number,
  deadlineAt: number,
): Promise<ProviderSearchResult[]> {
  const params = new URLSearchParams({ q: query });
  const response = await fetchTextWithDeadline(
    `https://html.duckduckgo.com/html/?${params.toString()}`,
    {
      method: "GET",
      headers: {
        "User-Agent": getBrowserUserAgent(),
        Accept: "text/html,application/xhtml+xml",
      },
    },
    deadlineAt,
    SEARCH_HTML_MAX_BYTES,
  );
  if (!response || !response.ok || !response.text) return [];
  return parseDuckDuckGoHtmlResults(response.text, limit);
}
