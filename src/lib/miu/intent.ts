import { addDays, dayOfWeek } from "../mealDate";
import type {
  MiuActivityIntent,
  MiuMealIntent,
  MiuWeightIntent,
} from "./types";

export type MiuSlot = MiuMealIntent["slot"];

const SLOT_WORDS: Record<string, MiuSlot> = {
  breakfast: "breakfast",
  lunch: "lunch",
  snack: "snack",
  dinner: "dinner",
};

const WEEKDAYS: Record<string, number> = {
  sunday: 0,
  sun: 0,
  monday: 1,
  mon: 1,
  tuesday: 2,
  tue: 2,
  tues: 2,
  wednesday: 3,
  wed: 3,
  thursday: 4,
  thu: 4,
  thur: 4,
  thurs: 4,
  friday: 5,
  fri: 5,
  saturday: 6,
  sat: 6,
};

const FULL_WEEKDAY =
  "sunday|monday|tuesday|wednesday|thursday|friday|saturday";
const ABBR_WEEKDAY = "sun|mon|tue|tues|wed|thu|thur|thurs|fri|sat";

export function inferSlotFromHour(hour: number): MiuSlot {
  if (hour < 11) return "breakfast";
  if (hour < 15) return "lunch";
  if (hour < 18) return "snack";
  return "dinner";
}

function weekdayKey(
  todayKey: string,
  targetDay: number,
  direction: "past" | "next",
): string {
  const todayDay = dayOfWeek(todayKey);
  if (direction === "past") {
    const diff = (todayDay - targetDay + 7) % 7;
    return addDays(todayKey, -diff);
  }
  let diff = (targetDay - todayDay + 7) % 7;
  if (diff === 0) diff = 7;
  return addDays(todayKey, diff);
}

export interface DatePhraseMatch {
  dateKey: string;
  rest: string;
}

/**
 * Extract and remove a natural-language date phrase from text.
 * Supports today/yesterday/tomorrow, "on/last/next <weekday>", and a bare
 * weekday at the very end ("2 eggs Monday") or start followed by a colon.
 */
export function extractDatePhrase(
  text: string,
  todayKey: string,
): DatePhraseMatch | null {
  const relative = /\b(today|yesterday|tomorrow)\b/i.exec(text);
  if (relative) {
    const word = relative[1].toLowerCase();
    const offset = word === "yesterday" ? -1 : word === "tomorrow" ? 1 : 0;
    return {
      dateKey: addDays(todayKey, offset),
      rest: `${text.slice(0, relative.index)} ${text.slice(relative.index + relative[0].length)}`,
    };
  }

  const modified = new RegExp(
    `\\b(on|last|next)\\s+(${FULL_WEEKDAY}|${ABBR_WEEKDAY})\\b`,
    "i",
  ).exec(text);
  if (modified) {
    const modifier = modified[1].toLowerCase();
    const target = WEEKDAYS[modified[2].toLowerCase()];
    const direction = modifier === "next" ? "next" : "past";
    return {
      dateKey: weekdayKey(todayKey, target, direction),
      rest: `${text.slice(0, modified.index)} ${text.slice(modified.index + modified[0].length)}`,
    };
  }

  const trailing = new RegExp(`\\b(${FULL_WEEKDAY})\\s*$`, "i").exec(text);
  if (trailing) {
    const target = WEEKDAYS[trailing[1].toLowerCase()];
    return {
      dateKey: weekdayKey(todayKey, target, "past"),
      rest: text.slice(0, trailing.index),
    };
  }

  const leading = new RegExp(`^\\s*(${FULL_WEEKDAY})\\s*[:,]\\s*`, "i").exec(
    text,
  );
  if (leading) {
    const target = WEEKDAYS[leading[1].toLowerCase()];
    return {
      dateKey: weekdayKey(todayKey, target, "past"),
      rest: text.slice(leading[0].length),
    };
  }

  return null;
}

interface SlotMatch {
  slot: MiuSlot;
  rest: string;
}

function extractSlotPhrase(text: string): SlotMatch | null {
  const patterns: RegExp[] = [
    /\b(?:for|at)\s+(breakfast|lunch|snack|dinner)\b/i,
    /^\s*(breakfast|lunch|snack|dinner)\b[\s,:-]*/i,
    /\b(breakfast|lunch|snack|dinner)\s*[:,]/i,
    /\b(breakfast|lunch|snack|dinner)\s+(?=(?:today|yesterday|tomorrow)\b)/i,
    /\b(?<=(?:today|yesterday|tomorrow)\s)(breakfast|lunch|snack|dinner)\b/i,
  ];
  for (const pattern of patterns) {
    const match = pattern.exec(text);
    if (!match) continue;
    const word = match[1].toLowerCase();
    return {
      slot: SLOT_WORDS[word] ?? "snack",
      rest: `${text.slice(0, match.index)} ${text.slice(match.index + match[0].length)}`,
    };
  }
  return null;
}

function cleanFoodText(text: string): string {
  return text
    .replace(/\s+/g, " ")
    .replace(/^[\s,;:–—-]+/, "")
    .replace(/[\s,;:–—-]+$/, "")
    .trim();
}

/**
 * Parse a meal description into meal text + date + slot + log/plan mode.
 * Examples: "log lunch yesterday: dal and rice", "2 eggs for breakfast",
 * "plan dinner tomorrow: paneer bowl".
 */
export function parseMealIntent(
  raw: string,
  todayKey: string,
  nowHour = new Date().getHours(),
): MiuMealIntent | null {
  let working = raw.trim();
  if (!working) return null;

  let completed: boolean | null = null;
  let modeExplicit = false;
  const planPrefix = /^(?:i\s+)?(?:plan|planned|schedule|scheduled)\b[\s:,;-]*/i;
  const logPrefix =
    /^(?:i\s+)?(?:log|logged|ate|had|record|add|tracked)\b[\s:,;-]*/i;
  if (planPrefix.test(working)) {
    working = working.replace(planPrefix, "");
    completed = false;
    modeExplicit = true;
  } else if (logPrefix.test(working)) {
    working = working.replace(logPrefix, "");
    completed = true;
    modeExplicit = true;
  }

  let dateKey = todayKey;
  let dateExplicit = false;
  const dateMatch = extractDatePhrase(working, todayKey);
  if (dateMatch) {
    dateKey = dateMatch.dateKey;
    working = dateMatch.rest;
    dateExplicit = true;
  }

  let slot = inferSlotFromHour(nowHour);
  let slotExplicit = false;
  const slotMatch = extractSlotPhrase(working);
  if (slotMatch) {
    slot = slotMatch.slot;
    working = slotMatch.rest;
    slotExplicit = true;
  }

  const text = cleanFoodText(working);
  if (!text) return null;

  const resolvedCompleted =
    completed !== null ? completed : dateKey > todayKey ? false : true;

  return {
    text,
    dateKey,
    slot,
    completed: resolvedCompleted,
    modeExplicit,
    dateExplicit,
    slotExplicit,
  };
}

/**
 * Parse a weight expression like "weigh 82.4", "82.4 kg yesterday", or a bare
 * number when `allowBareNumber` is true (inside the weight panel).
 */
export function parseWeightIntent(
  raw: string,
  todayKey: string,
  options?: { allowBareNumber?: boolean },
): MiuWeightIntent | null {
  const original = raw.trim();
  if (!original) return null;

  let working = original;
  let dateKey = todayKey;
  const dateMatch = extractDatePhrase(working, todayKey);
  if (dateMatch) {
    if (dateMatch.dateKey > todayKey) return null;
    dateKey = dateMatch.dateKey;
    working = dateMatch.rest;
  }

  const hasCue = /\b(?:weigh|weighed|weight|kg|kgs|kilo|kilos)\b/i.test(
    original,
  );
  if (!hasCue && !options?.allowBareNumber) return null;

  const stripped = working
    .replace(
      /\b(?:i|my|im|weigh|weighed|weight|log|logged|is|was|now|kg|kgs|kilo|kilos)\b/gi,
      " ",
    )
    .replace(/['’]/g, "")
    .replace(/[,:]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const match = /^(\d{1,3}(?:\.\d{1,2})?)$/.exec(stripped);
  if (!match) return null;
  const weight = Number(match[1]);
  if (!Number.isFinite(weight) || weight < 1 || weight > 500) return null;
  return { weight: Math.round(weight * 100) / 100, dateKey };
}

const DURATION_PATTERN =
  /\b(\d{1,3}(?:\.\d{1,2})?)\s*(hours?|hrs?|h|minutes?|mins?|min)\b/i;
const LEADING_ACTIVITY_FILLER =
  /^(?:(?:went\s+for\s+a|went\s+for|went\s+on\s+a|went\s+on|did\s+a|went|did|we|i|just|log|logged|add|record|tracked)\b[\s:,;-]*)+/i;

function capitalize(value: string): string {
  if (!value) return value;
  return value[0].toUpperCase() + value.slice(1);
}

/**
 * Parse an exercise activity description into title/duration/intensity/date.
 * Examples: "30 min run", "45 min walk yesterday", "log 1 hour yoga".
 */
export function parseActivityIntent(
  raw: string,
  todayKey: string,
): MiuActivityIntent | null {
  const original = raw.trim();
  if (!original) return null;

  let working = original;
  let dateKey = todayKey;
  const dateMatch = extractDatePhrase(working, todayKey);
  if (dateMatch) {
    if (dateMatch.dateKey > todayKey) return null;
    dateKey = dateMatch.dateKey;
    working = dateMatch.rest;
  }

  let durationMinutes = 30;
  const durationMatch = DURATION_PATTERN.exec(working);
  if (durationMatch) {
    const amount = Number(durationMatch[1]);
    const unit = durationMatch[2].toLowerCase();
    const minutes = /^h/.test(unit) ? amount * 60 : amount;
    durationMinutes = Math.min(600, Math.max(1, Math.round(minutes)));
    working = `${working.slice(0, durationMatch.index)} ${working.slice(
      durationMatch.index + durationMatch[0].length,
    )}`;
  }

  let intensity: MiuActivityIntent["intensity"] = "moderate";
  if (/\b(?:light|easy|gentle|stroll)\b/i.test(original)) intensity = "light";
  else if (/\b(?:vigorous|intense|intensive|hard|sprint|sprints)\b/i.test(original)) {
    intensity = "vigorous";
  }

  let title = working
    .replace(LEADING_ACTIVITY_FILLER, "")
    .replace(/\b(?:light|easy|gentle|vigorous|intense|intensive|hard)\b/gi, " ")
    .replace(/\b(?:for|in|at|on|of)\s*$/i, "")
    .replace(/\s+/g, " ")
    .replace(/^[\s,;:–—-]+/, "")
    .replace(/[\s,;:–—-]+$/, "")
    .trim();
  if (!title) title = "Workout";
  title = capitalize(title).slice(0, 80);

  return { title, durationMinutes, intensity, dateKey };
}
