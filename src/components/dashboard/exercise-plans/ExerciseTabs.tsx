"use client";

import { useRef, type KeyboardEvent } from "react";
import { CalendarDays, CheckCircle2, LibraryBig } from "lucide-react";

import { cn } from "@/lib/utils";

export type ExerciseTabId = "today" | "plan" | "library";

const TABS: Array<{
  id: ExerciseTabId;
  label: string;
  icon: typeof CalendarDays;
}> = [
  { id: "today", label: "Today", icon: CheckCircle2 },
  { id: "plan", label: "Plan", icon: CalendarDays },
  { id: "library", label: "Library", icon: LibraryBig },
];

export function ExerciseTabs({
  activeTab,
  onChange,
  planCount,
}: {
  activeTab: ExerciseTabId;
  onChange: (tab: ExerciseTabId) => void;
  planCount: number;
}) {
  const tabRefs = useRef<Record<ExerciseTabId, HTMLButtonElement | null>>({
    today: null,
    plan: null,
    library: null,
  });

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    const nextIndex = (index + direction + TABS.length) % TABS.length;
    const nextTab = TABS[nextIndex];
    onChange(nextTab.id);
    tabRefs.current[nextTab.id]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label="Exercise sections"
      className="grid w-full grid-cols-3 gap-1 rounded-xl border border-border/70 bg-muted/40 p-1 sm:w-fit"
    >
      {TABS.map((tab, index) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            ref={(node) => {
              tabRefs.current[tab.id] = node;
            }}
            type="button"
            role="tab"
            id={`exercise-tab-${tab.id}`}
            aria-selected={isActive}
            aria-controls={`exercise-panel-${tab.id}`}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cn(
              "flex h-10 items-center justify-center gap-1.5 rounded-lg px-3 text-[13px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-9 sm:min-w-[108px]",
              isActive
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-background/70 hover:text-foreground",
            )}
          >
            <Icon className="size-3.5" aria-hidden="true" />
            {tab.label}
            {tab.id === "plan" && planCount > 0 && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
                  isActive
                    ? "bg-primary-foreground/20 text-primary-foreground"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {planCount}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
