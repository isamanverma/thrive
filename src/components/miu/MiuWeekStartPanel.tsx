"use client";

import { useMemo, useRef, useState } from "react";

import {
  buildWeekStartCommands,
  MIU_GROUP_LABELS,
} from "@/lib/miu/commands";
import { filterAndRankCommands } from "@/lib/miu/fuzzy";
import type { MiuAction, MiuPreferences, MiuRow } from "@/lib/miu/types";

import { MiuCommandList } from "./MiuCommandList";
import { MiuInputHeader } from "./MiuInputHeader";

export function MiuWeekStartPanel({
  prefs,
  onBack,
  onPick,
}: {
  prefs: MiuPreferences;
  onBack: () => void;
  onPick: (action: MiuAction, recentId?: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const commands = useMemo(() => buildWeekStartCommands(prefs), [prefs]);
  const rows = useMemo<MiuRow[]>(() => {
    const ranked = filterAndRankCommands(commands, query);
    return ranked.map(({ command }) => ({
      id: command.id,
      title: command.title,
      subtitle: command.subtitle,
      group: command.group,
      section: MIU_GROUP_LABELS[command.group],
      icon: command.icon,
      action: command.action,
    }));
  }, [commands, query]);

  const activeRowIndex =
    rows.length === 0 ? 0 : Math.min(activeIndex, rows.length - 1);

  const handleChange = (value: string) => {
    setQuery(value);
    setActiveIndex(0);
  };

  const runActive = () => {
    const row = rows[activeRowIndex];
    if (row) onPick(row.action, row.recentId);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (rows.length > 0) {
        setActiveIndex((activeRowIndex + 1) % rows.length);
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (rows.length > 0) {
        setActiveIndex((activeRowIndex - 1 + rows.length) % rows.length);
      }
    } else if (event.key === "Backspace" && query === "") {
      event.preventDefault();
      onBack();
    }
  };

  return (
    <>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <MiuCommandList
          rows={rows}
          activeIndex={activeRowIndex}
          onActiveIndex={setActiveIndex}
          onRun={(row) => onPick(row.action, row.recentId)}
          listId="miu-week-start-list"
          emptyMessage="No matching day."
        />
      </div>
      <MiuInputHeader
        inputRef={inputRef}
        value={query}
        onChange={handleChange}
        onSubmit={runActive}
        onKeyDown={handleKeyDown}
        placeholder="Choose a week start day…"
        ariaLabel="Choose week start day"
        icon="calendar"
        onBack={onBack}
        backLabel="Back to commands"
        ariaControls="miu-week-start-list"
        ariaActiveDescendant={
          rows[activeRowIndex] ? `miu-row-${activeRowIndex}` : undefined
        }
        ariaExpanded
        showSubmit
        submitLabel="Set week start"
      />

    </>
  );
}
