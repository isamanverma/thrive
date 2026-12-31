import type { MiuCommand } from "./types";

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(value: string): string[] {
  const normalized = normalizeText(value);
  return normalized ? normalized.split(" ") : [];
}

function scoreTokenMatch(token: string, candidate: string): number {
  if (!candidate) return 0;
  if (candidate === token) return 10;
  if (candidate.startsWith(token)) return 8;
  if (candidate.includes(token)) return 5;
  // Subsequence match ("mlpl" -> "meal plans"): cheap, forgiving fallback.
  let cursor = 0;
  for (const char of candidate) {
    if (char === token[cursor]) cursor += 1;
    if (cursor === token.length) return 2;
  }
  return 0;
}

function scoreQueryToken(
  token: string,
  titleTokens: string[],
  keywordTokens: string[],
  subtitleTokens: string[],
): number {
  let best = 0;
  for (const candidate of titleTokens) {
    const score = scoreTokenMatch(token, candidate);
    if (score > 0) best = Math.max(best, score * 10);
  }
  for (const candidate of keywordTokens) {
    const score = scoreTokenMatch(token, candidate);
    if (score > 0) best = Math.max(best, score * 8);
  }
  for (const candidate of subtitleTokens) {
    const score = scoreTokenMatch(token, candidate);
    if (score > 0) best = Math.max(best, score * 4);
  }
  return best;
}

/**
 * Score how well a command matches a query. Every query token must match at
 * least one title/keyword/subtitle token, so "log 2 eggs" does not surface
 * "Log meal" as a strong command match.
 */
export function scoreCommandMatch(query: string, command: MiuCommand): number {
  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) return 0;

  const titleTokens = tokenize(command.title);
  const keywordTokens = command.keywords.flatMap((keyword) => tokenize(keyword));
  const subtitleTokens = tokenize(command.subtitle ?? "");

  let total = 0;
  for (const token of queryTokens) {
    const score = scoreQueryToken(token, titleTokens, keywordTokens, subtitleTokens);
    if (score === 0) return 0;
    total += score;
  }

  const normalizedQuery = normalizeText(query);
  const normalizedTitle = normalizeText(command.title);
  if (normalizedTitle === normalizedQuery) total += 400;
  else if (normalizedTitle.startsWith(normalizedQuery)) total += 220;

  const normalizedKeywords = command.keywords.map((keyword) =>
    normalizeText(keyword),
  );
  if (normalizedKeywords.some((keyword) => keyword === normalizedQuery)) {
    total += 300;
  } else if (
    normalizedKeywords.some((keyword) => keyword.startsWith(normalizedQuery))
  ) {
    total += 150;
  }

  return total;
}

export const STRONG_COMMAND_SCORE = 300;

export function filterAndRankCommands(
  commands: MiuCommand[],
  query: string,
): Array<{ command: MiuCommand; score: number }> {
  if (!query.trim()) return commands.map((command) => ({ command, score: 0 }));
  return commands
    .map((command) => ({ command, score: scoreCommandMatch(query, command) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);
}
