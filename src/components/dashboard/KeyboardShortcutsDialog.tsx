"use client";

import { Fragment, useId, type ReactNode } from "react";
import {
  CalendarDays,
  Compass,
  Eye,
  Keyboard,
  LayoutGrid,
  Sparkles,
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
import { cn } from "@/lib/utils";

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
    shortcuts: [
      { keys: ["T"], label: "Jump to today" },
      { keys: ["mod", "ArrowLeft"], label: "Previous day or range" },
      { keys: ["mod", "ArrowRight"], label: "Next day or range" },
    ],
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
    shortcuts: [
      { keys: ["T"], label: "Jump to today" },
      { keys: ["mod", "ArrowLeft"], label: "Previous day or week" },
      { keys: ["mod", "ArrowRight"], label: "Next day or week" },
    ],
  },
  {
    title: "Weekly board",
    description: "with an exercise card selected",
    shortcuts: [
      { keys: ["mod", "C"], label: "Copy selected exercise" },
      { keys: ["mod", "V"], label: "Paste copied exercise" },
      { keys: ["mod", "D"], label: "Duplicate selected exercise" },
      { keys: ["mod", "X"], label: "Cut selected exercise" },
      {
        keys: ["mod", "Delete"],
        label: "Delete selected exercise",
        hint: "Backspace works too",
      },
      { keys: ["mod", "Z"], label: "Undo last action" },
      { keys: ["Escape"], label: "Clear card selection" },
    ],
  },
];

const GENERAL_SHORTCUT_ITEMS: KeyboardShortcutItem[] = [
  { keys: ["?"], label: "Open keyboard shortcuts" },
  { keys: ["Escape"], label: "Close dialogs and menus" },
];

export const GENERAL_SHORTCUT_GROUPS: KeyboardShortcutGroup[] = [
  { title: "General", shortcuts: GENERAL_SHORTCUT_ITEMS },
];

export const MIU_SHORTCUT_GROUPS: KeyboardShortcutGroup[] = [
  {
    title: "miu",
    shortcuts: [
      { keys: ["mod", "K"], label: "Open or close miu" },
      { keys: ["↑", "↓"], label: "Move through results" },
      { keys: ["Enter"], label: "Run a command or confirm" },
      {
        keys: ["Backspace"],
        label: "Back to commands",
        hint: "when input is empty",
      },
      { keys: ["Esc"], label: "Close miu" },
      { keys: [">"], label: "Commands only", hint: "prefix" },
      {
        keys: ["?"],
        label: "Ask miu",
        hint: "prefix, e.g. ?what did I eat yesterday",
      },
    ],
  },
];

export const DASHBOARD_SHORTCUT_GROUPS: KeyboardShortcutGroup[] = [
  {
    title: "Navigation",
    shortcuts: [
      { keys: ["T"], label: "Jump to today" },
      { keys: ["mod", "ArrowLeft"], label: "Previous day" },
      { keys: ["mod", "ArrowRight"], label: "Next day" },
    ],
  },
  { title: "General", shortcuts: GENERAL_SHORTCUT_ITEMS },
];

export const ONBOARDING_SHORTCUT_GROUPS: KeyboardShortcutGroup[] = [
  {
    title: "Navigation",
    shortcuts: [
      { keys: ["mod", "ArrowRight"], label: "Continue to the next step" },
      { keys: ["mod", "ArrowLeft"], label: "Go back a step" },
      { keys: ["Enter"], label: "Continue when this step is answered" },
    ],
  },
  {
    title: "Selection",
    shortcuts: [
      { keys: ["1–N"], label: "Pick an option for choice questions" },
    ],
  },
  { title: "General", shortcuts: GENERAL_SHORTCUT_ITEMS },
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
  if (normalized.includes("miu")) return Sparkles;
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
        className="flex flex-col gap-0 overflow-hidden p-0"
        style={{
          width: "min(1440px, calc(100vw - 4rem))",
          maxWidth: "calc(100vw - 4rem)",
          height: "min(800px, calc(100dvh - 4rem))",
          maxHeight: "calc(100dvh - 4rem)",
        }}
      >
        <header className="flex shrink-0 items-start gap-4 border-b border-border/60 px-6 py-5 pr-5">
          <span className="mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Keyboard className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1 space-y-1">
            <DialogTitle className="font-heading text-xl font-semibold leading-tight tracking-tight sm:text-2xl">
              Keyboard shortcuts
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
              {description}
            </DialogDescription>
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
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-5 lg:px-8 lg:py-6">
          <div
            className={cn(
              "grid items-start gap-4",
              groups.length === 1
                ? "mx-auto max-w-3xl grid-cols-1"
                : groups.length > 2
                  ? "md:grid-cols-2 2xl:grid-cols-4"
                  : "md:grid-cols-2",
            )}
          >
            {groups.map((group, groupIndex) => {
              const Icon = groupIcon(group.title);
              const headingId = `${baseId}-group-${groupIndex}`;
              return (
                <section
                  key={group.title}
                  aria-labelledby={headingId}
                  className="overflow-hidden rounded-2xl border border-border/70 bg-card"
                >
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-border/60 bg-muted/[0.18] px-4 py-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"
                      >
                        <Icon className="size-4" />
                      </span>
                      <h3
                        id={headingId}
                        className="font-heading text-base font-semibold tracking-tight"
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
                        className="flex items-center justify-between gap-5 px-4 py-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium leading-snug text-foreground">
                            {shortcut.label}
                          </p>
                          {shortcut.hint && (
                            <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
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

        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-border/60 bg-muted/20 px-6 py-3.5 text-xs text-muted-foreground">
          <span>Paused while typing in a field.</span>
          <span className="inline-flex items-center gap-2">
            <Kbd>Esc</Kbd>
            <span>to close</span>
          </span>
        </footer>
      </DialogContent>
    </Dialog>
  );
}
