import type { ClarifyOption } from "@/lib/llm";
import type {
  ChatTurn,
  Ingredient,
  MacroSnapshot,
  MealDraft,
  MealEntryView,
  Slot,
} from "@/lib/mealEntry";

export type {
  ChatTurn,
  ClarifyOption,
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

export interface ComposerMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  options?: ClarifyOption[];
}

export interface ParseResponse {
  draft: MealDraft;
  clarifyingQuestion: string | null;
  clarifyingOptions: ClarifyOption[];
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
  initialDraft?: ComposerInitialDraft | null;
  editingId?: string | null;
  onCommitted?: (entry: MealEntryView) => void;
}
