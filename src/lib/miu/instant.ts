import { extractDatePhrase } from "./intent";

export type InstantMacro = "protein" | "carbs" | "fat";

export type InstantIntent =
  | { kind: "calories-left" }
  | { kind: "calories-today" }
  | { kind: "macros-today" }
  | { kind: "macro-today"; macro: InstantMacro }
  | { kind: "targets" }
  | { kind: "streak" }
  | { kind: "weight" }
  | { kind: "meals-on"; dateKey: string; slot?: "breakfast" | "lunch" | "snack" | "dinner" }
  | { kind: "planned-meals"; dateKey: string }
  | { kind: "exercise-today" };

function normalizeQuestion(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[?!.,;:]+/g, " ")
    .replace(/^(?:hey |hi )?(?:miu|ask miu)\b[\s,:-]*/i, "")
    .replace(/\s+/g, " ")
    .trim();
}

function mentionedSlot(text: string): "breakfast" | "lunch" | "snack" | "dinner" | undefined {
  const match = /\b(breakfast|lunch|snack|dinner)\b/.exec(text);
  return match ? (match[1] as "breakfast" | "lunch" | "snack" | "dinner") : undefined;
}

/**
 * Pure intent matcher for common stats/history questions answered by code
 * (no LLM round-trip). Returns null when the question needs the assistant.
 */
export function resolveInstantIntent(
  raw: string,
  todayKey: string,
): InstantIntent | null {
  const text = normalizeQuestion(raw);
  if (!text) return null;

  const dateMatch = extractDatePhrase(raw, todayKey);
  const askedDateKey = dateMatch?.dateKey ?? todayKey;

  // Planned meals (check before general "what did I eat" and meals patterns).
  if (
    /\b(whats planned|what is planned|what are the plans|what do i have planned|whats on the menu|planned meals?|meals? planned|what did i plan|what am i planning|plan for (today|tomorrow|tonight))\b/.test(
      text,
    )
  ) {
    return { kind: "planned-meals", dateKey: askedDateKey };
  }

  // Eaten meals for a date / slot.
  if (
    /\b(what did i eat|what have i eaten|what did i have|what have i had|what did i consume|what was for|what i ate)\b/.test(
      text,
    ) ||
    /\b(show|list)\b.*\b(meals|food|entries|log)\b/.test(text) ||
    /\bmy (meals|food|entries)\b/.test(text) ||
    /\b(meals|food)\b.*\b(today|yesterday)\b/.test(text)
  ) {
    const slot = mentionedSlot(text);
    return {
      kind: "meals-on",
      dateKey: askedDateKey,
      ...(slot ? { slot } : {}),
    };
  }

  // Remaining calories.
  if (
    (/\b(calories?|kcal)\b/.test(text) &&
      /\b(left|remaining|remain|unused)\b/.test(text)) ||
    (/\b(left|remaining)\b/.test(text) && /\b(calories?|kcal)\b/.test(text)) ||
    /\bwhats left( today)?\b/.test(text)
  ) {
    return { kind: "calories-left" };
  }

  // Targets.
  if (
    /\b(targets?|daily goals?)\b/.test(text) &&
    /\b(calorie|calories|kcal|macro|macros|protein|carbs|fat|daily|my)\b/.test(text)
  ) {
    return { kind: "targets" };
  }
  if (
    /\b(calorie|calories|kcal|macro|macros|protein|carbs|fat)\b/.test(text) &&
    /\b(target|targets|goal|goals|recommended|should i eat|should i have|do i need|need to eat)\b/.test(
      text,
    )
  ) {
    return { kind: "targets" };
  }
  if (/^(?:daily |my )?(?:targets?|goals?)$/.test(text)) {
    return { kind: "targets" };
  }

  // Macros today / a specific macro.
  const hasMacroWord = /\b(protein|carbs?|fat|macros?)\b/.test(text);
  if (/\b(?:burn|burned|burnt)\b/.test(text)) return null;
  const macroContext =
    /\b(today|todays|so far|left|remaining|eaten|ate|had|consumed|tracked|logged|hit|need)\b/.test(
      text,
    );
  if (hasMacroWord && (macroContext || /^(protein|carbs?|fat|macros?)\b/.test(text))) {
    const protein = /\bprotein\b/.test(text);
    const carbs = /\bcarbs?\b/.test(text);
    const fat = /\bfat\b/.test(text);
    const generic = /\bmacros?\b/.test(text);
    const count = [protein, carbs, fat].filter(Boolean).length;
    if (!generic && count === 1) {
      return {
        kind: "macro-today",
        macro: protein ? "protein" : carbs ? "carbs" : "fat",
      };
    }
    return { kind: "macros-today" };
  }

  // Calories eaten today.
  if (
    /\b(calories?|kcal)\b/.test(text) &&
    /\b(today|eaten|consumed|had|so far|logged)\b/.test(text)
  ) {
    return { kind: "calories-today" };
  }
  if (/^(?:calories?|kcal)( today)?$/.test(text)) {
    return { kind: "calories-today" };
  }

  if (/\bstreak\b/.test(text)) return { kind: "streak" };

  if (/\b(weight|weigh|weigh in|weighin)\b/.test(text)) {
    return { kind: "weight" };
  }

  if (
    /\b(workout|work out|worked out|exercise|exercised|activity|activities|trained|training)\b/.test(
      text,
    ) &&
    /\b(today|todays|so far|done|did|what|how long|this week|logged|have)\b/.test(
      text,
    )
  ) {
    return { kind: "exercise-today" };
  }

  return null;
}

export const INSTANT_INTENTS: readonly InstantIntent["kind"][] = [
  "calories-left",
  "calories-today",
  "macros-today",
  "macro-today",
  "targets",
  "streak",
  "weight",
  "meals-on",
  "planned-meals",
  "exercise-today",
];
