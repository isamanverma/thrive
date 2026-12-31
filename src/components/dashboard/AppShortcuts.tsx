"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import {
  DASHBOARD_SHORTCUT_GROUPS,
  EXERCISE_PLAN_SHORTCUT_GROUPS,
  GENERAL_SHORTCUT_GROUPS,
  KeyboardShortcutsDialog,
  MEAL_PLAN_SHORTCUT_GROUPS,
  MIU_SHORTCUT_GROUPS,
  ONBOARDING_SHORTCUT_GROUPS,
  type KeyboardShortcutGroup,
} from "@/components/dashboard/KeyboardShortcutsDialog";
import { useShortcutsMenuShortcut } from "@/hooks/useShortcutsMenuShortcut";
import { OPEN_SHORTCUTS_EVENT } from "@/lib/miu/constants";

interface ShortcutsPageConfig {
  description: string;
  groups: KeyboardShortcutGroup[];
}

function resolveShortcutsPage(pathname: string | null): ShortcutsPageConfig {
  const path = pathname ?? "";

  if (path.startsWith("/dashboard/meal-plans")) {
    return {
      description: "Switch views and manage meals without lifting your hands.",
      groups: MEAL_PLAN_SHORTCUT_GROUPS,
    };
  }
  if (path.startsWith("/dashboard/exercise-plans")) {
    return {
      description:
        "Switch views and move around your plan without lifting your hands.",
      groups: EXERCISE_PLAN_SHORTCUT_GROUPS,
    };
  }
  if (path === "/dashboard" || path === "/dashboard/") {
    return {
      description: "Jump around today's dashboard without lifting your hands.",
      groups: DASHBOARD_SHORTCUT_GROUPS,
    };
  }
  if (path.startsWith("/dashboard/progress-tracker")) {
    return {
      description: "Keyboard shortcuts that work on the progress page.",
      groups: GENERAL_SHORTCUT_GROUPS,
    };
  }
  if (path.startsWith("/dashboard/settings")) {
    return {
      description: "Keyboard shortcuts that work in settings.",
      groups: GENERAL_SHORTCUT_GROUPS,
    };
  }
  if (path.startsWith("/onboarding")) {
    return {
      description: "Move through onboarding without lifting your hands.",
      groups: ONBOARDING_SHORTCUT_GROUPS,
    };
  }
  if (path.startsWith("/admin")) {
    return {
      description: "Keyboard shortcuts that work across the admin console.",
      groups: GENERAL_SHORTCUT_GROUPS,
    };
  }
  return {
    description: "Keyboard shortcuts available on this page.",
    groups: GENERAL_SHORTCUT_GROUPS,
  };
}

/** Global `?` keyboard-shortcuts menu mounted once in the root layout. */
export function AppShortcuts() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const openMenu = useCallback(() => setOpen(true), []);

  useShortcutsMenuShortcut({ onOpen: openMenu });

  useEffect(() => {
    const onOpenShortcuts = () => setOpen(true);
    window.addEventListener(OPEN_SHORTCUTS_EVENT, onOpenShortcuts);
    return () =>
      window.removeEventListener(OPEN_SHORTCUTS_EVENT, onOpenShortcuts);
  }, []);

  const path = pathname ?? "";
  const { description, groups } = resolveShortcutsPage(pathname);
  const showMiu =
    path.startsWith("/dashboard") || path.startsWith("/admin");
  const allGroups = showMiu ? [...groups, ...MIU_SHORTCUT_GROUPS] : groups;

  return (
    <KeyboardShortcutsDialog
      open={open}
      onOpenChange={setOpen}
      description={description}
      groups={allGroups}
    />
  );
}
