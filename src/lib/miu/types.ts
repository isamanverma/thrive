import type { TextSizeOption } from "../accessibilityPreferences";

export type MiuIconName =
  | "sparkles"
  | "home"
  | "utensils"
  | "calendar"
  | "dumbbell"
  | "trending-up"
  | "settings"
  | "accessibility"
  | "sun"
  | "moon"
  | "monitor"
  | "type"
  | "contrast"
  | "wind"
  | "link"
  | "focus"
  | "mail"
  | "bell"
  | "search"
  | "plus"
  | "scale"
  | "check"
  | "keyboard"
  | "command"
  | "activity"
  | "message"
  | "shield";

export type MiuSettingKey =
  | "theme"
  | "textSize"
  | "highContrast"
  | "reduceMotion"
  | "underlineLinks"
  | "strongFocus"
  | "emailRecap"
  | "emailReminders"
  | "weekStartDay";

export type MiuSettingValue = string | boolean | number;

export type MiuAction =
  | { type: "navigate"; href: string }
  | { type: "open-meal"; mode: "log" | "plan" }
  | { type: "open-search-meals" }
  | { type: "open-activity" }
  | { type: "open-workout" }
  | { type: "open-weight" }
  | { type: "ask" }
  | {
      type: "setting";
      key: MiuSettingKey;
      value: MiuSettingValue;
      label: string;
    }
  | { type: "open-week-start" }
  | { type: "open-shortcuts" };

export type MiuGroup = "navigate" | "log" | "settings" | "help";
export type MiuRowGroup = MiuGroup | "suggested" | "recent";

export interface MiuCommand {
  id: string;
  title: string;
  subtitle?: string;
  keywords: string[];
  group: MiuGroup;
  icon: MiuIconName;
  action: MiuAction;
  shortcut?: string;
}

export interface MiuRow {
  id: string;
  title: string;
  subtitle?: string;
  group: MiuRowGroup;
  /** Overrides the section header derived from `group`. */
  section?: string;
  icon: MiuIconName;
  action: MiuAction;
  shortcut?: string;
  /** Command id to store in recent-command history when executed. */
  recentId?: string;
}

export interface MiuPreferences {
  theme: string;
  textSize: TextSizeOption;
  highContrast: boolean;
  reduceMotion: boolean;
  underlineLinks: boolean;
  strongFocus: boolean;
  emailRecap: boolean;
  emailReminders: boolean;
  weekStartDay: number;
}

export interface MiuDeviceSettings {
  enabledOnMobile: boolean;
  showPill: boolean;
}

export interface MiuMealIntent {
  /** The food description with mode/date/slot phrases stripped. */
  text: string;
  dateKey: string;
  slot: "breakfast" | "lunch" | "snack" | "dinner";
  completed: boolean;
  modeExplicit: boolean;
  dateExplicit: boolean;
  slotExplicit: boolean;
}

export interface MiuWeightIntent {
  weight: number;
  dateKey: string;
}

export interface MiuActivityIntent {
  title: string;
  durationMinutes: number;
  intensity: "light" | "moderate" | "vigorous";
  dateKey: string;
}

export interface MiuChatTurn {
  role: "user" | "assistant";
  content: string;
  status?: "streaming" | "error";
}
