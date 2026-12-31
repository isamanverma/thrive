import type { ClarifyOption, ClarifyQuestion } from "@/lib/llm";
import type {
  Assumption,
  ChatTurn,
  Ingredient,
  MacroSnapshot,
  MealDraft,
  MealEntryView,
  Slot,
} from "@/lib/mealEntry";

export type {
  Assumption,
  ChatTurn,
  ClarifyOption,
  ClarifyQuestion,
  Ingredient,
  MacroSnapshot,
  MealDraft,
  MealEntryView,
  Slot,
};

export const SLOTS: Slot[] = ["breakfast", "lunch", "snack", "dinner"];

export const SLOT_LABELS: Record<Slot, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  snack: "Snack",
  dinner: "Dinner",
};

export interface ComposerSource {
  title: string;
  url: string;
}

export interface ComposerMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  displayContent?: string;
  questions?: ClarifyQuestion[];
  sources?: ComposerSource[];
}

export type RefineReason = "assumption" | "brand" | "portion";

export interface RefineQuestion {
  id: string;
  question: string;
  reason: RefineReason;
  ingredientName?: string;
  options: { label: string }[];
  allowCustom: boolean;
}

export interface RefineAnswer {
  question: string;
  answer: string;
}

export interface RefineResponse {
  questions: RefineQuestion[];
}

export interface SearchResponse {
  draft: {
    title: string;
    ingredients: Ingredient[];
    macros: MacroSnapshot;
    assumptions: Assumption[];
  };
  sources: ComposerSource[];
  usedSearch: boolean;
}

export interface ParseResponse {
  draft: MealDraft;
  clarifyingQuestions: ClarifyQuestion[];
  readyToCommit: boolean;
  turnCount: number;
}

export type ComposerDraft = MealDraft & { visualUrl?: string | null };

export type ComposerInitialDraft = Partial<
  Omit<MealDraft, "chatNote" | "transcript" | "sourceEntryId">
> & {
  visualUrl?: string | null;
  chatNote?: string | null;
  transcript?: ChatTurn[] | null;
  sourceEntryId?: string | null;
};

export interface MealComposerModalProps {
  open: boolean;
  onClose: () => void;
  date: string;
  slot?: Slot;
  allowedSlots?: Slot[];
  initialDraft?: ComposerInitialDraft | null;
  editingId?: string | null;
  onCommitted?: (entry: MealEntryView) => void;
}
