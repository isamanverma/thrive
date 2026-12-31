import { toLocalSlotTimestamp } from "../mealDate";
import type {
  Assumption,
  ChatTurn,
  Ingredient,
  MacroSnapshot,
  MealDraft,
  MealEntryView,
  Slot,
  VisualMode,
} from "../mealEntry";

export interface MiuMealDraft {
  date: string;
  slot: Slot;
  title: string;
  ingredients: Ingredient[];
  macros: MacroSnapshot;
  assumptions: Assumption[];
  visualMode: VisualMode;
  visualUrl?: string | null;
  chatNote?: string;
  transcript?: ChatTurn[];
  sourceEntryId?: string;
  completed: boolean;
}

export function draftFromEntry(
  entry: MealEntryView,
  options: {
    dateKey: string;
    completed: boolean;
    slot?: Slot;
    sourceEntryId?: string | null;
  },
): MiuMealDraft {
  return {
    date: options.dateKey,
    slot: options.slot ?? entry.slot,
    title: entry.title,
    ingredients: entry.ingredients,
    macros: entry.macros,
    assumptions: entry.assumptions,
    visualMode: entry.visualMode ?? "none",
    visualUrl: entry.visualUrl ?? null,
    chatNote: entry.chatNote ?? entry.title,
    transcript: [
      {
        role: "user",
        content: `Same as ${entry.date} ${entry.slot}: ${entry.title}`,
      },
    ],
    sourceEntryId: options.sourceEntryId ?? entry.id,
    completed: options.completed,
  };
}

/**
 * Build the POST /api/meals payload for a miu draft.
 * Planned meals anchor to the slot time; eaten today stamps now; eaten on
 * other dates keeps the slot anchor. Miu confirmations mark reviewedAt.
 */
export function buildMealCreatePayload(
  draft: MiuMealDraft,
  options: { todayKey: string; completed?: boolean; now?: Date },
): MealDraft {
  const completed = options.completed ?? draft.completed;
  const now = options.now ?? new Date();
  const timestamp =
    completed && draft.date === options.todayKey
      ? now.toISOString()
      : toLocalSlotTimestamp(draft.date, draft.slot);
  return {
    date: draft.date,
    timestamp,
    slot: draft.slot,
    title: draft.title.trim(),
    ingredients: draft.ingredients,
    macros: draft.macros,
    assumptions: draft.assumptions,
    visualMode: draft.visualMode ?? "none",
    ...(draft.chatNote ? { chatNote: draft.chatNote } : {}),
    ...(draft.transcript && draft.transcript.length > 0
      ? { transcript: draft.transcript }
      : {}),
    ...(draft.sourceEntryId ? { sourceEntryId: draft.sourceEntryId } : {}),
    completed,
    reviewedAt: now.toISOString(),
  };
}

export interface MiuComposerInitialDraft {
  date: string;
  timestamp: string;
  slot: Slot;
  title: string;
  ingredients: Ingredient[];
  macros: MacroSnapshot;
  assumptions: Assumption[];
  visualMode: VisualMode;
  visualUrl: string | null;
  chatNote: string | null;
  transcript: ChatTurn[] | null;
  sourceEntryId: string | null;
  completed: boolean;
  reviewedAt: null;
}

/** Seed the full meal composer from a miu draft. */
export function toComposerInitialDraft(
  draft: MiuMealDraft,
  todayKey: string,
): MiuComposerInitialDraft {
  const now = new Date();
  const timestamp =
    draft.completed && draft.date === todayKey
      ? now.toISOString()
      : toLocalSlotTimestamp(draft.date, draft.slot);
  return {
    date: draft.date,
    timestamp,
    slot: draft.slot,
    title: draft.title,
    ingredients: draft.ingredients,
    macros: draft.macros,
    assumptions: draft.assumptions,
    visualMode: draft.visualMode,
    visualUrl: draft.visualUrl ?? null,
    chatNote: draft.chatNote ?? null,
    transcript: draft.transcript ?? null,
    sourceEntryId: draft.sourceEntryId ?? null,
    completed: draft.completed,
    reviewedAt: null,
  };
}
