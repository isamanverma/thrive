import { promises as dnsPromises } from "node:dns";
import { isIP } from "node:net";

const MAX_URL_LENGTH = 2048;
const MAX_REDIRECT_UNWRAPS = 4;

export type DnsResolver = (hostname: string) => Promise<string[]>;

async function defaultDnsResolver(hostname: string): Promise<string[]> {
  const records = await dnsPromises.lookup(hostname, { all: true });
  return records.map((record) => record.address);
}

let dnsResolver: DnsResolver = defaultDnsResolver;

/**
 * Injectable DNS resolver hook for tests so page evidence tests never hit real
 * DNS. Pass null to restore the default `dns.promises.lookup` resolver.
 */
export function setWebSearchDnsResolver(resolver: DnsResolver | null): void {
  dnsResolver = resolver ?? defaultDnsResolver;
}

function stripTrailingDots(host: string): string {
  return host.replace(/\.+$/g, "");
}

function normalizeHostname(hostname: string): string {
  let host = stripTrailingDots(String(hostname ?? "").trim().toLowerCase());
  if (host.startsWith("[") && host.endsWith("]")) {
    host = host.slice(1, -1);
  }
  if (host.includes("%")) {
    host = host.split("%")[0];
  }
  return stripTrailingDots(host);
}

function parseIPv4(host: string): number[] | null {
  const match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (!match) return null;
  const parts = match.slice(1).map((part) => Number(part));
  if (parts.some((part) => part > 255)) return null;
  return parts;
}

function isPrivateIPv4(host: string): boolean {
  const parts = parseIPv4(host);
  if (!parts) return false;
  const [a, b, c] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true; // link-local (includes cloud metadata)
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true; // carrier-grade NAT
  if (a === 192 && b === 0 && c === 0) return true; // IETF protocol assignments
  if (a === 192 && b === 0 && c === 2) return true; // TEST-NET-1
  if (a === 198 && (b === 18 || b === 19)) return true; // benchmarking
  if (a === 198 && b === 51 && c === 100) return true; // TEST-NET-2
  if (a === 203 && b === 0 && c === 113) return true; // TEST-NET-3
  if (a >= 224) return true; // multicast/reserved/broadcast
  return false;
}

function parseIPv6(host: string): number[] | null {
  let address = normalizeHostname(host);
  if (!address) return null;
  if (isIP(address) !== 6) return null;

  // Convert an embedded dotted IPv4 tail (e.g. ::ffff:192.168.1.1).
  const lastColon = address.lastIndexOf(":");
  const tail = address.slice(lastColon + 1);
  if (tail.includes(".")) {
    const v4 = parseIPv4(tail);
    if (!v4) return null;
    const high = ((v4[0] << 8) | v4[1]).toString(16);
    const low = ((v4[2] << 8) | v4[3]).toString(16);
    address = `${address.slice(0, lastColon + 1)}${high}:${low}`;
  }

  const doubleColon = address.indexOf("::");
  if (doubleColon !== -1 && address.indexOf("::", doubleColon + 2) !== -1) {
    return null;
  }
  let groups: string[];
  if (doubleColon !== -1) {
    const left = address
      .slice(0, doubleColon)
      .split(":")
      .filter((group) => group.length > 0);
    const right = address
      .slice(doubleColon + 2)
      .split(":")
      .filter((group) => group.length > 0);
    const missing = 8 - (left.length + right.length);
    if (missing < 0) return null;
    groups = [...left, ...Array<string>(missing).fill("0"), ...right];
  } else {
    groups = address.split(":");
  }
  if (groups.length !== 8) return null;
  const nums: number[] = [];
  for (const group of groups) {
    if (!/^[0-9a-f]{1,4}$/.test(group)) return null;
    nums.push(Number.parseInt(group, 16));
  }
  return nums;
}

function ipv4FromGroups(high: number, low: number): string {
  return `${(high >> 8) & 255}.${high & 255}.${(low >> 8) & 255}.${low & 255}`;
}

function isPrivateIPv6(host: string): boolean {
  const groups = parseIPv6(host);
  if (!groups) return false;
  const [g0, g1, g2, g3, g4, g5, g6, g7] = groups;

  const firstFiveZero =
    g0 === 0 && g1 === 0 && g2 === 0 && g3 === 0 && g4 === 0;
  if (firstFiveZero && g5 === 0 && (g6 === 0 || (g6 === 0 && g7 === 1))) {
    // :: and ::1 (also handles 0:0:0:0:0:0:0:1)
    return true;
  }
  if (firstFiveZero && g5 === 0) {
    // Deprecated IPv4-compatible ::/96 addresses.
    if (isPrivateIPv4(ipv4FromGroups(g6, g7))) return true;
    return true; // Reject all IPv4-compatible forms.
  }
  if (firstFiveZero && g5 === 0xffff) {
    // IPv4-mapped ::ffff:0:0/96 — reject private/reserved and be conservative.
    return true;
  }
  if ((g0 & 0xfe00) === 0xfc00) return true; // fc00::/7 unique local
  if ((g0 & 0xffc0) === 0xfe80) return true; // fe80::/10 link-local
  if ((g0 & 0xff00) === 0xff00) return true; // ff00::/8 multicast
  if (g0 === 0x2001 && g1 === 0x0db8) return true; // documentation
  if (g0 === 0x0100 && g1 === 0 && g2 === 0 && g3 === 0) return true; // discard
  return false;
}

/** True when an IPv4/IPv6 literal (or DNS result) is non-public/reserved. */
export function isPrivateAddress(address: string): boolean {
  const host = normalizeHostname(address);
  if (!host) return true;
  const version = isIP(host);
  if (version === 4) return isPrivateIPv4(host);
  if (version === 6) return isPrivateIPv6(host);
  return true;
}

/**
 * Literal SSRF guard: http/https only, no credentials, only default ports
 * 80/443, no localhost/private/link-local/metadata hosts, no `.local`/
 * `.internal` hostnames. Does not perform DNS resolution.
 */
export function isSafeFetchUrl(raw: string): boolean {
  const value = String(raw ?? "").trim();
  if (!value || value.length > MAX_URL_LENGTH) return false;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return false;
  if (url.username || url.password) return false;
  if (url.port && url.port !== "80" && url.port !== "443") return false;

  const host = normalizeHostname(url.hostname);
  if (!host) return false;
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".home.arpa") ||
    host === "metadata" ||
    host === "metadata.google.internal"
  ) {
    return false;
  }

  const version = isIP(host);
  if (version === 4) return !isPrivateIPv4(host);
  if (version === 6) return !isPrivateIPv6(host);
  // A host that looks like a malformed/partial IP literal should not pass as a name.
  if (/^[0-9.]+$/.test(host) || host.includes(":")) return false;
  return true;
}

function unwrapResultUrl(rawHref: string): string | null {
  const initial = decodeHtmlEntities(String(rawHref ?? "")).trim();
  if (!initial || initial.length > MAX_URL_LENGTH) return null;
  if (initial.startsWith("#") || /^javascript:/i.test(initial)) return null;

  let current = initial;
  for (let hop = 0; hop <= MAX_REDIRECT_UNWRAPS; hop += 1) {
    if (current.length > MAX_URL_LENGTH) return null;
    if (current.startsWith("//")) current = `https:${current}`;
    let url: URL;
    try {
      url = new URL(current, "https://www.google.com");
    } catch {
      return null;
    }
    if (url.username || url.password) return null;
    if (url.port && url.port !== "80" && url.port !== "443") return null;
    const host = normalizeHostname(url.hostname);
    const isGoogle = isGoogleHost(host);
    const isDuckDuckGo =
      host === "duckduckgo.com" || host.endsWith(".duckduckgo.com");

    let target: string | null = null;
    if (isGoogle && url.pathname === "/url") {
      target = url.searchParams.get("q") ?? url.searchParams.get("url");
    } else if (isDuckDuckGo && url.pathname.startsWith("/l/")) {
      target = url.searchParams.get("uddg");
    } else if (isGoogle || isDuckDuckGo) {
      return null;
    }

    if (target === null) {
      const finalUrl = url.toString();
      if (!isSafeFetchUrl(finalUrl)) return null;
      return finalUrl;
    }
    if (hop === MAX_REDIRECT_UNWRAPS) return null;
    current = decodeHtmlEntities(target).trim();
    if (!current || current.length > MAX_URL_LENGTH) return null;
    if (current.startsWith("#") || /^javascript:/i.test(current)) return null;
  }
  return null;
}

function isGoogleHost(hostname: string): boolean {
  const host = normalizeHostname(hostname);
  return (
    /(^|\.)google\.[a-z]{2,}(\.[a-z]{2,})?$/.test(host) ||
    host.endsWith(".googleusercontent.com") ||
    host.endsWith(".gstatic.com") ||
    host.endsWith(".googleadservices.com") ||
    host.endsWith(".doubleclick.net")
  );
}

/**
 * Unwrap Google `/url?q=` and DuckDuckGo `/l/?uddg=` redirect links (max 4
 * hops) and return only safe external http/https result URLs.
 */
export function resolveResultUrl(rawHref: string): string | null {
  return unwrapResultUrl(rawHref);
}

/**
 * Synchronous URL check + DNS resolution check. Rejects when any resolved
 * address is private/reserved or resolution fails.
 */
export async function resolveSafeFetchUrl(
  raw: string,
): Promise<string | null> {
  if (!isSafeFetchUrl(raw)) return null;
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  const host = normalizeHostname(url.hostname);
  if (!host) return null;
  if (isIP(host) !== 0) return url.toString();
  let addresses: string[];
  try {
    addresses = await dnsResolver(host);
  } catch {
    return null;
  }
  if (!Array.isArray(addresses) || addresses.length === 0) return null;
  for (const address of addresses) {
    if (isPrivateAddress(address)) return null;
  }
  return url.toString();
}

function safeFromCodePoint(code: number): string {
  if (!Number.isFinite(code) || code <= 0 || code > 0x10ffff) return "";
  try {
    return String.fromCodePoint(code);
  } catch {
    return "";
  }
}

export function decodeHtmlEntities(input: string): string {
  return String(input)
    .replace(/&#x([0-9a-f]+);/gi, (_m, hex: string) =>
      safeFromCodePoint(Number.parseInt(hex, 16)),
    )
    .replace(/&#(\d+);/g, (_m, dec: string) =>
      safeFromCodePoint(Number.parseInt(dec, 10)),
    )
    .replace(/&nbsp;/gi, " ")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&amp;/gi, "&");
}
