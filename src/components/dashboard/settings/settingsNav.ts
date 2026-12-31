import {
  Accessibility,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Target,
  UserRound,
  type LucideIcon,
} from "lucide-react";

export type SettingsSection =
  | "profile"
  | "targets"
  | "accessibility"
  | "preferences"
  | "miu"
  | "account";

export interface SettingsSectionMeta {
  id: SettingsSection;
  label: string;
  title: string;
  subtitle: string;
  href: string;
  icon: LucideIcon;
  group: "Personal" | "App";
}

export const SETTINGS_SECTIONS: SettingsSectionMeta[] = [
  {
    id: "profile",
    label: "Profile",
    title: "Profile",
    subtitle: "Your details, body metrics and goals.",
    href: "/dashboard/settings/profile",
    icon: UserRound,
    group: "Personal",
  },
  {
    id: "targets",
    label: "Daily targets",
    title: "Daily targets",
    subtitle: "Calories, protein, carbs and fat — recommended or your own.",
    href: "/dashboard/settings/targets",
    icon: Target,
    group: "Personal",
  },
  {
    id: "accessibility",
    label: "Accessibility",
    title: "Accessibility",
    subtitle: "Reading comfort, contrast, motion and focus.",
    href: "/dashboard/settings/accessibility",
    icon: Accessibility,
    group: "App",
  },
  {
    id: "preferences",
    label: "Preferences",
    title: "Preferences",
    subtitle: "Appearance, planner and email reminders.",
    href: "/dashboard/settings/preferences",
    icon: SlidersHorizontal,
    group: "App",
  },
  {
    id: "miu",
    label: "miu",
    title: "miu",
    subtitle: "Command palette, pill and device settings.",
    href: "/dashboard/settings/miu",
    icon: Sparkles,
    group: "App",
  },
  {
    id: "account",
    label: "Account & data",
    title: "Account & data",
    subtitle: "Manage your account and export your Thrive data.",
    href: "/dashboard/settings/account",
    icon: ShieldCheck,
    group: "App",
  },
];

export function getSettingsSectionMeta(section: SettingsSection) {
  return SETTINGS_SECTIONS.find((item) => item.id === section)!;
}

export function getSettingsSectionFromPath(pathname: string): SettingsSection {
  const match = /^\/dashboard\/settings\/([^/]+)/.exec(pathname);
  const candidate = match?.[1];
  return SETTINGS_SECTIONS.some((item) => item.id === candidate)
    ? (candidate as SettingsSection)
    : "profile";
}

export function isSettingsPath(pathname: string): boolean {
  return (
    pathname === "/dashboard/settings" ||
    pathname.startsWith("/dashboard/settings/")
  );
}
