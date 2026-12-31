import { decodeHtmlEntities } from "./webSearchUrl";

const MAX_FACTS = 6;
const MAX_FACT_LENGTH = 240;

const NUTRITION_KEYWORD_RE =
  /\b(?:calories?|kcal|protein|carb(?:s|ohydrates?)?|fat|sugars?|fiber|fibre|serving)\b/i;
const NUTRITION_KEYWORD_RE_GLOBAL =
  /\b(?:calories?|kcal|protein|carb(?:s|ohydrates?)?|fat)\b/gi;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function stripHtml(input: string): string {
  return decodeHtmlEntities(
    String(input)
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return stripHtml(value)
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

export function hasNutritionKeyword(value: string): boolean {
  return NUTRITION_KEYWORD_RE.test(value);
}

export function sanitizeFact(value: string): string {
  const clean = stripHtml(String(value ?? ""))
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return clean.slice(0, MAX_FACT_LENGTH);
}

function extractMetaContent(tag: string, attr: string): string {
  const attrRe = new RegExp(
    `${attr}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`,
    "i",
  );
  const match = tag.match(attrRe);
  return match ? (match[1] ?? match[2] ?? match[3] ?? "").trim() : "";
}

function nutritionValueText(value: unknown, unit?: string): string | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    const rounded = Math.round(value * 10) / 10;
    return unit ? `${rounded} ${unit}` : String(rounded);
  }
  if (typeof value === "string") {
    const text = cleanText(value, 60);
    if (!text) return null;
    if (unit && /^\d+(?:\.\d+)?$/.test(text)) return `${text} ${unit}`;
    return text;
  }
  return null;
}

function formatNutritionObject(
  nutrition: Record<string, unknown>,
): string | null {
  const calories = nutritionValueText(
    nutrition.calories ?? nutrition.energyContent,
    "kcal",
  );
  const protein = nutritionValueText(
    nutrition.proteinContent ?? nutrition.protein,
    "g",
  );
  const carbs = nutritionValueText(
    nutrition.carbohydrateContent ??
      nutrition.carbohydrates ??
      nutrition.carbs,
    "g",
  );
  const fat = nutritionValueText(nutrition.fatContent ?? nutrition.fat, "g");
  const serving = nutritionValueText(nutrition.servingSize);
  const parts: string[] = [];
  if (calories) parts.push(calories);
  if (protein) parts.push(`protein ${protein}`);
  if (carbs) parts.push(`carbs ${carbs}`);
  if (fat) parts.push(`fat ${fat}`);
  if (parts.length === 0) return null;
  const servingPrefix = serving ? `per ${serving}: ` : "";
  return sanitizeFact(`Nutrition ${servingPrefix}${parts.join(", ")}`);
}

function collectJsonLdFacts(
  value: unknown,
  push: (fact: string) => void,
  depth = 0,
): void {
  if (depth > 6 || value === null || value === undefined) return;
  if (Array.isArray(value)) {
    for (const item of value) collectJsonLdFacts(item, push, depth + 1);
    return;
  }
  if (!isRecord(value)) return;
  if (isRecord(value.nutrition)) {
    const fact = formatNutritionObject(value.nutrition);
    if (fact) push(fact);
  }
  if (
    value.calories !== undefined ||
    value.proteinContent !== undefined ||
    value.carbohydrateContent !== undefined ||
    value.fatContent !== undefined
  ) {
    const fact = formatNutritionObject(value);
    if (fact) push(fact);
  }
  for (const nested of Object.values(value)) {
    if (isRecord(nested) || Array.isArray(nested)) {
      collectJsonLdFacts(nested, push, depth + 1);
    }
  }
}

/**
 * Extract compact nutrition evidence facts from page HTML: JSON-LD
 * NutritionInformation / Recipe nutrition, meta/og descriptions, and text
 * snippets around calorie/macro keywords.
 */
export function extractNutritionFacts(
  html: string,
  _url: string,
  snippet?: string,
): string[] {
  const source = String(html ?? "").slice(0, 400_000);
  const facts: string[] = [];
  const seen = new Set<string>();

  const push = (candidate: string): void => {
    if (facts.length >= MAX_FACTS) return;
    const fact = sanitizeFact(candidate);
    if (!fact || fact.length < 4) return;
    const key = fact.toLowerCase();
    if (seen.has(key)) return;
    for (const existing of seen) {
      if (existing.includes(key) || key.includes(existing)) return;
    }
    seen.add(key);
    facts.push(fact);
  };

  const scriptRe =
    /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let scriptMatch: RegExpExecArray | null;
  while ((scriptMatch = scriptRe.exec(source)) !== null) {
    if (facts.length >= MAX_FACTS) break;
    const rawJson = scriptMatch[1].trim();
    if (!rawJson) continue;
    try {
      collectJsonLdFacts(JSON.parse(rawJson), push);
    } catch {
      // Ignore malformed JSON-LD.
    }
  }

  const metaRe = /<meta\b[^>]*>/gi;
  let metaMatch: RegExpExecArray | null;
  let metaCount = 0;
  while ((metaMatch = metaRe.exec(source)) !== null) {
    if (facts.length >= MAX_FACTS || metaCount >= 2) break;
    const tag = metaMatch[0];
    const name = (
      extractMetaContent(tag, "name") || extractMetaContent(tag, "property")
    ).toLowerCase();
    if (
      name !== "description" &&
      name !== "og:description" &&
      name !== "twitter:description"
    ) {
      continue;
    }
    const content = decodeHtmlEntities(extractMetaContent(tag, "content"));
    if (!content || !hasNutritionKeyword(content)) continue;
    push(content);
    metaCount += 1;
  }

  if (snippet && hasNutritionKeyword(snippet)) {
    push(snippet);
  }

  const text = stripHtml(
    source
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " "),
  );
  if (text && facts.length < MAX_FACTS) {
    let match: RegExpExecArray | null;
    let textCount = 0;
    NUTRITION_KEYWORD_RE_GLOBAL.lastIndex = 0;
    while (
      (match = NUTRITION_KEYWORD_RE_GLOBAL.exec(text)) !== null &&
      facts.length < MAX_FACTS &&
      textCount < 8
    ) {
      const start = Math.max(0, match.index - 120);
      const end = Math.min(text.length, match.index + match[0].length + 140);
      let window = text.slice(start, end);
      window = window.replace(/^\S*\s/, "").replace(/\s\S*$/, "");
      push(window);
      textCount += 1;
      if (match[0].length === 0) NUTRITION_KEYWORD_RE_GLOBAL.lastIndex += 1;
    }
  }

  return facts.slice(0, MAX_FACTS);
}

export function extractTitle(html: string): string {
  const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  if (titleMatch) {
    const title = stripHtml(titleMatch[1]).slice(0, 200);
    if (title) return title;
  }
  const metaRe = /<meta\b[^>]*>/gi;
  let match: RegExpExecArray | null;
  while ((match = metaRe.exec(html)) !== null) {
    const tag = match[0];
    const name = (
      extractMetaContent(tag, "property") || extractMetaContent(tag, "name")
    ).toLowerCase();
    if (name !== "og:title" && name !== "twitter:title") continue;
    const title = cleanText(extractMetaContent(tag, "content"), 200);
    if (title) return title;
  }
  return "";
}
