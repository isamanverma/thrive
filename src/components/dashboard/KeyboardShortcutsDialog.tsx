"use client";

import { Fragment, useId, type ReactNode } from "react";
import {
  CalendarDays,
  Compass,
  Eye,
  Keyboard,
  LayoutGrid,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { getModKey } from "@/lib/keyboardShortcuts";

export interface KeyboardShortcutItem {
  /** Tokens pressed together; use `"mod"` for ⌘ / Ctrl. */
  keys: string[];
  label: string;
  hint?: string;
}

export interface KeyboardShortcutGroup {
  title: string;
  description?: string;
  shortcuts: KeyboardShortcutItem[];
}

export const MEAL_PLAN_SHORTCUT_GROUPS: KeyboardShortcutGroup[] = [
  {
    title: "Views",
    shortcuts: [
      { keys: ["D"], label: "Day view" },
      { keys: ["W"], label: "Weekly view", hint: "Multi-Day board" },
    ],
  },
  {
    title: "Navigation",
    shortcuts: [{ keys: ["T"], label: "Jump to today" }],
  },
  {
    title: "Actions",
    shortcuts: [{ keys: ["mod", "Z"], label: "Undo last action" }],
  },
  {
    title: "Weekly board",
    description: "with a meal card selected",
    shortcuts: [
      { keys: ["mod", "C"], label: "Copy selected meals" },
      { keys: ["mod", "V"], label: "Paste copied meals into selected card" },
      { keys: ["mod", "D"], label: "Duplicate selected meals" },
      {
        keys: ["mod", "Delete"],
        label: "Delete selected meals",
        hint: "Backspace works too",
      },
      { keys: ["Escape"], label: "Clear card selection" },
    ],
  },
];

export const EXERCISE_PLAN_SHORTCUT_GROUPS: KeyboardShortcutGroup[] = [
  {
    title: "Views",
    shortcuts: [
      { keys: ["D"], label: "Day view" },
      { keys: ["W"], label: "Weekly view" },
    ],
  },
  {
    title: "Navigation",
    shortcuts: [{ keys: ["T"], label: "Jump to today" }],
  },
];

interface KeyboardShortcutsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  description: string;
  groups: KeyboardShortcutGroup[];
}

function detectPlatform(): string {
  if (typeof navigator === "undefined") return "";
  const nav = navigator as Navigator & {
    userAgentData?: { platform?: string };
  };
  return nav.userAgentData?.platform || nav.platform || nav.userAgent || "";
}

function groupIcon(title: string): LucideIcon {
  const normalized = title.toLowerCase();
  if (normalized.includes("view")) return LayoutGrid;
  if (normalized.includes("navigation")) return Compass;
  if (normalized.includes("action")) return Zap;
  if (normalized.includes("board") || normalized.includes("week")) {
    return CalendarDays;
  }
  return Eye;
}

function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-8 min-w-8 select-none items-center justify-center rounded-lg border border-border/80 bg-background px-2.5 font-sans text-xs font-semibold leading-none text-foreground shadow-[0_2px_0_0_var(--border)]">
      {children}
    </kbd>
  );
}

function KeyCombo({
  keys,
  modKey,
}: {
  keys: string[];
  modKey: { name: string; symbol: string };
}) {
  const labels = keys.map((key) => (key === "mod" ? modKey.name : key));
  return (
    <span
      className="inline-flex shrink-0 items-center gap-1"
      role="img"
      aria-label={labels.join(" plus ")}
    >
      {keys.map((key, index) => (
        <Fragment key={`${key}-${index}`}>
          {index > 0 && (
            <span
              aria-hidden="true"
              className="px-0.5 text-xs font-medium text-muted-foreground/60"
            >
              +
            </span>
          )}
          <span aria-hidden="true">
            <Kbd>{key === "mod" ? modKey.symbol : key}</Kbd>
          </span>
        </Fragment>
      ))}
    </span>
  );
}

export function KeyboardShortcutsDialog({
  open,
  onOpenChange,
  description,
  groups,
}: KeyboardShortcutsDialogProps) {
  const baseId = useId();
  const modKey = getModKey(
    typeof navigator === "undefined" ? "" : detectPlatform(),
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="fixed inset-0 left-0 top-0 z-50 flex h-dvh w-screen max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-none border-0 bg-background p-0 sm:max-w-none"
      >
        <header className="shrink-0 border-b border-border/60 bg-background">
          <div className="mx-auto flex w-full max-w-6xl items-start justify-between gap-4 px-5 py-5 sm:px-8 sm:py-6">
            <div className="flex min-w-0 items-start gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary sm:size-12">
                <Keyboard className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <DialogTitle className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
                  Keyboard shortcuts
                </DialogTitle>
                <DialogDescription className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  {description}
                </DialogDescription>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onOpenChange(false)}
              aria-label="Close keyboard shortcuts"
              className="size-10 shrink-0 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="size-5" aria-hidden="true" />
            </Button>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-background">
          <div className="mx-auto w-full max-w-6xl px-5 py-6 sm:px-8 sm:py-8">
            <div className="grid items-start gap-5 lg:grid-cols-2">
              {groups.map((group, groupIndex) => {
                const Icon = groupIcon(group.title);
                const headingId = `${baseId}-group-${groupIndex}`;
                return (
                  <section
                    key={group.title}
                    aria-labelledby={headingId}
                    className="overflow-hidden rounded-2xl border border-border/70 bg-card"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-border/60 bg-muted/[0.18] px-5 py-4">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"
                        >
                          <Icon className="size-4" />
                        </span>
                        <h3
                          id={headingId}
                          className="font-heading text-base font-semibold tracking-tight sm:text-lg"
                        >
                          {group.title}
                        </h3>
                      </div>
                      {group.description && (
                        <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                          {group.description}
                        </span>
                      )}
                    </div>
                    <ul className="divide-y divide-border/50">
                      {group.shortcuts.map((shortcut) => (
                        <li
                          key={`${shortcut.label}-${shortcut.keys.join("-")}`}
                          className="flex items-center justify-between gap-5 px-5 py-3.5"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium leading-snug text-foreground">
                              {shortcut.label}
                            </p>
                            {shortcut.hint && (
                              <p className="mt-1 text-xs leading-snug text-muted-foreground">
                                {shortcut.hint}
                              </p>
                            )}
                          </div>
                          <KeyCombo keys={shortcut.keys} modKey={modKey} />
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          </div>
        </div>

        <footer className="shrink-0 border-t border-border/60 bg-muted/20">
          <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-5 py-3.5 text-xs text-muted-foreground sm:px-8">
            <span>Shortcuts are paused while typing in a field.</span>
            <span className="inline-flex items-center gap-2">
              <Kbd>Esc</Kbd>
              <span>to close</span>
            </span>
          </div>
        </footer>
      </DialogContent>
    </Dialog>
  );
}
