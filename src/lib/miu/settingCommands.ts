import { WEEK_START_DAYS } from "../profileOptions";
import type { MiuCommand, MiuGroup, MiuPreferences } from "./types";

function weekStartLabel(value: number): string {
  return WEEK_START_DAYS.find((day) => day.value === value)?.label ?? "Monday";
}

export function buildSettingCommands(prefs: MiuPreferences): MiuCommand[] {
  const commands: MiuCommand[] = [
    {
      id: "theme-light",
      title: "Use light theme",
      subtitle: prefs.theme === "light" ? "Current theme" : "Switch appearance",
      keywords: ["theme", "light", "appearance", "day"],
      group: "settings",
      icon: "sun",
      action: { type: "setting", key: "theme", value: "light", label: "Light theme" },
    },
    {
      id: "theme-dark",
      title: "Use dark theme",
      subtitle: prefs.theme === "dark" ? "Current theme" : "Switch appearance",
      keywords: ["theme", "dark", "dark mode", "night", "appearance"],
      group: "settings",
      icon: "moon",
      action: { type: "setting", key: "theme", value: "dark", label: "Dark theme" },
    },
    {
      id: "theme-system",
      title: "Match system theme",
      subtitle:
        prefs.theme === "system" ? "Current theme" : "Follow your device",
      keywords: ["theme", "system", "auto", "appearance"],
      group: "settings",
      icon: "monitor",
      action: { type: "setting", key: "theme", value: "system", label: "System theme" },
    },
    ...(
      [
        { value: "default", title: "Text size: Default" },
        { value: "large", title: "Text size: Large" },
        { value: "xlarge", title: "Text size: Extra large" },
      ] as const
    ).map<MiuCommand>((option) => ({
      id: `text-size-${option.value}`,
      title: option.title,
      subtitle: prefs.textSize === option.value ? "Current text size" : "Reading",
      keywords: ["text size", "font", "reading", "accessibility", "bigger"],
      group: "settings",
      icon: "type",
      action: {
        type: "setting",
        key: "textSize",
        value: option.value,
        label: option.title,
      },
    })),
    {
      id: "toggle-high-contrast",
      title: "Toggle high contrast",
      subtitle: prefs.highContrast ? "Currently on" : "Currently off",
      keywords: ["contrast", "high contrast", "accessibility", "visibility"],
      group: "settings",
      icon: "contrast",
      action: {
        type: "setting",
        key: "highContrast",
        value: !prefs.highContrast,
        label: `High contrast ${!prefs.highContrast ? "on" : "off"}`,
      },
    },
    {
      id: "toggle-reduce-motion",
      title: "Toggle reduce motion",
      subtitle: prefs.reduceMotion ? "Currently on" : "Currently off",
      keywords: ["motion", "reduce motion", "animation", "accessibility"],
      group: "settings",
      icon: "wind",
      action: {
        type: "setting",
        key: "reduceMotion",
        value: !prefs.reduceMotion,
        label: `Reduce motion ${!prefs.reduceMotion ? "on" : "off"}`,
      },
    },
    {
      id: "toggle-underline-links",
      title: "Toggle underline links",
      subtitle: prefs.underlineLinks ? "Currently on" : "Currently off",
      keywords: ["links", "underline", "accessibility"],
      group: "settings",
      icon: "link",
      action: {
        type: "setting",
        key: "underlineLinks",
        value: !prefs.underlineLinks,
        label: `Underline links ${!prefs.underlineLinks ? "on" : "off"}`,
      },
    },
    {
      id: "toggle-strong-focus",
      title: "Toggle stronger focus outline",
      subtitle: prefs.strongFocus ? "Currently on" : "Currently off",
      keywords: ["focus", "outline", "keyboard", "accessibility"],
      group: "settings",
      icon: "focus",
      action: {
        type: "setting",
        key: "strongFocus",
        value: !prefs.strongFocus,
        label: `Stronger focus outline ${!prefs.strongFocus ? "on" : "off"}`,
      },
    },
    {
      id: "toggle-email-recap",
      title: "Toggle weekly recap email",
      subtitle: prefs.emailRecap ? "Currently on" : "Currently off",
      keywords: ["email", "recap", "weekly", "notifications"],
      group: "settings",
      icon: "mail",
      action: {
        type: "setting",
        key: "emailRecap",
        value: !prefs.emailRecap,
        label: `Weekly recap email ${!prefs.emailRecap ? "on" : "off"}`,
      },
    },
    {
      id: "toggle-email-reminders",
      title: "Toggle reminder emails",
      subtitle: prefs.emailReminders ? "Currently on" : "Currently off",
      keywords: ["email", "reminders", "notifications"],
      group: "settings",
      icon: "bell",
      action: {
        type: "setting",
        key: "emailReminders",
        value: !prefs.emailReminders,
        label: `Reminder emails ${!prefs.emailReminders ? "on" : "off"}`,
      },
    },
    {
      id: "week-start",
      title: "Change week start day",
      subtitle: `Currently ${weekStartLabel(prefs.weekStartDay)}`,
      keywords: ["week start", "week begins", "calendar", "sunday", "monday"],
      group: "settings",
      icon: "calendar",
      action: { type: "open-week-start" },
    },
  ];
  return commands;
}

export function buildWeekStartCommands(prefs: MiuPreferences): MiuCommand[] {
  return WEEK_START_DAYS.map((day) => ({
    id: `week-start-${day.value}`,
    title: `Week starts on ${day.label}`,
    subtitle: prefs.weekStartDay === day.value ? "Current" : undefined,
    keywords: ["week start", "week", "calendar", day.label.toLowerCase()],
    group: "settings" as MiuGroup,
    icon: "calendar" as const,
    action: {
      type: "setting" as const,
      key: "weekStartDay" as const,
      value: day.value,
      label: `Week starts on ${day.label}`,
    },
  }));
}

