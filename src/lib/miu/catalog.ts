import { buildSettingCommands } from "./settingCommands";
import type { MiuCommand, MiuPreferences, MiuRow, MiuRowGroup } from "./types";

export const MIU_GROUP_LABELS: Record<MiuRowGroup, string> = {
  suggested: "Suggested",
  recent: "Recent",
  navigate: "Navigate",
  log: "Log & track",
  settings: "Settings",
  help: "Help",
};

export function commandToRow(command: MiuCommand, section?: string): MiuRow {
  return {
    id: command.id,
    title: command.title,
    subtitle: command.subtitle,
    group: command.group,
    section: section ?? MIU_GROUP_LABELS[command.group],
    icon: command.icon,
    action: command.action,
    shortcut: command.shortcut,
    recentId: command.id,
  };
}

export function buildMiuCommands(
  prefs: MiuPreferences,
  options?: { isAdmin?: boolean },
): MiuCommand[] {
  const commands: MiuCommand[] = [
    {
      id: "nav-dashboard",
      title: "Open Dashboard",
      subtitle: "Today's meals, macros and exercise",
      keywords: ["home", "today", "dashboard", "overview"],
      group: "navigate",
      icon: "home",
      action: { type: "navigate", href: "/dashboard" },
    },
    {
      id: "nav-meal-plans",
      title: "Open Meal Plans",
      subtitle: "Day and multi-day meal board",
      keywords: ["meal plans", "board", "week", "planning", "calendar"],
      group: "navigate",
      icon: "utensils",
      action: { type: "navigate", href: "/dashboard/meal-plans" },
    },
    {
      id: "nav-exercise-plans",
      title: "Open Exercise Plans",
      subtitle: "Workout plans, templates and schedule",
      keywords: ["exercise", "workout", "training", "gym plans"],
      group: "navigate",
      icon: "dumbbell",
      action: { type: "navigate", href: "/dashboard/exercise-plans" },
    },
    {
      id: "nav-progress",
      title: "Open Progress Tracker",
      subtitle: "Weight trend, consistency and milestones",
      keywords: ["progress", "weight", "trend", "charts", "tracker"],
      group: "navigate",
      icon: "trending-up",
      action: { type: "navigate", href: "/dashboard/progress-tracker" },
    },
    {
      id: "nav-settings",
      title: "Open Settings",
      subtitle: "Profile, targets, appearance and data",
      keywords: ["settings", "preferences", "account", "profile"],
      group: "navigate",
      icon: "settings",
      action: { type: "navigate", href: "/dashboard/settings/profile" },
    },
    {
      id: "nav-accessibility",
      title: "Open Accessibility Settings",
      subtitle: "Text size, contrast, motion and focus",
      keywords: ["accessibility", "text size", "contrast", "reading"],
      group: "navigate",
      icon: "accessibility",
      action: { type: "navigate", href: "/dashboard/settings/accessibility" },
    },
    {
      id: "nav-miu-settings",
      title: "Open miu Settings",
      subtitle: "Pill, phone opt-in and local history",
      keywords: ["miu", "palette", "pill", "command palette", "settings"],
      group: "navigate",
      icon: "sparkles",
      action: { type: "navigate", href: "/dashboard/settings/miu" },
    },
    {
      id: "log-meal",
      title: "Log meal",
      subtitle: "Describe a meal — confirm before saving",
      keywords: ["log meal", "add meal", "ate", "food", "eat"],
      group: "log",
      icon: "utensils",
      action: { type: "open-meal", mode: "log" },
    },
    {
      id: "plan-meal",
      title: "Plan a meal",
      subtitle: "Plan today or a future date",
      keywords: ["plan meal", "meal prep", "schedule meal", "tomorrow"],
      group: "log",
      icon: "calendar",
      action: { type: "open-meal", mode: "plan" },
    },
    {
      id: "search-past-meals",
      title: "Search past meals",
      subtitle: "Find and re-log a meal from the last 90 days",
      keywords: ["search meals", "past meals", "history", "re-log", "again"],
      group: "log",
      icon: "search",
      action: { type: "open-search-meals" },
    },
    {
      id: "log-activity",
      title: "Log activity",
      subtitle: "Run, walk, gym — add to today or yesterday",
      keywords: ["activity", "workout", "run", "walk", "exercise log"],
      group: "log",
      icon: "activity",
      action: { type: "open-activity" },
    },
    {
      id: "complete-workout",
      title: "Check off today's workout",
      subtitle: "Mark scheduled exercise items done",
      keywords: ["workout done", "complete workout", "exercise", "check off"],
      group: "log",
      icon: "check",
      action: { type: "open-workout" },
    },
    {
      id: "log-weight",
      title: "Log weight",
      subtitle: "Save a weigh-in for today or yesterday",
      keywords: ["weight", "weigh in", "scale", "kg"],
      group: "log",
      icon: "scale",
      action: { type: "open-weight" },
    },
    ...buildSettingCommands(prefs),
    {
      id: "ask-miu",
      title: "Ask miu about your last 30 days",
      subtitle: "Meals, macros, weight, exercise and streak",
      keywords: ["ask", "chat", "question", "history", "miu"],
      group: "help",
      icon: "message",
      action: { type: "ask" },
    },
    {
      id: "keyboard-shortcuts",
      title: "Keyboard shortcuts",
      subtitle: "Every shortcut on this page",
      keywords: ["keys", "shortcuts", "help", "miu keys"],
      group: "help",
      icon: "keyboard",
      action: { type: "open-shortcuts" },
    },
  ];

  if (options?.isAdmin) {
    commands.splice(7, 0, {
      id: "nav-admin",
      title: "Open Admin console",
      subtitle: "Users, logs, emails and system",
      keywords: ["admin", "console", "users", "logs", "system"],
      group: "navigate",
      icon: "shield",
      action: { type: "navigate", href: "/admin" },
    });
  }

  return commands;
}


export function resolveRecentRows(
  commands: MiuCommand[],
  recentIds: string[],
): MiuRow[] {
  const byId = new Map(commands.map((command) => [command.id, command]));
  const rows: MiuRow[] = [];
  for (const id of recentIds) {
    const command = byId.get(id);
    if (!command) continue;
    rows.push({
      ...commandToRow(command, MIU_GROUP_LABELS.recent),
      id: `recent-${command.id}`,
      group: "recent",
    });
  }
  return rows;
}
