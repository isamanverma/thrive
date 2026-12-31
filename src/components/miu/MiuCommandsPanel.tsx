"use client";

import { useMemo, useRef, useState } from "react";

import {
  buildMiuCommands,
  resolveMiuQuery,
  resolveRecentRows,
} from "@/lib/miu/commands";
import { readMiuRecents } from "@/lib/miu/settings";
import type { MiuPreferences, MiuRow } from "@/lib/miu/types";

import { MiuCommandList } from "./MiuCommandList";
import { MiuInputHeader } from "./MiuInputHeader";

export function MiuCommandsPanel({
  isAdmin,
  prefs,
  query,
  onQueryChange,
  initialNav = "first",
  onRun,
}: {
  isAdmin: boolean;
  prefs: MiuPreferences;
  query: string;
  onQueryChange: (value: string) => void;
  initialNav?: "first" | "last";
  onRun: (row: MiuRow) => void;
}) {
  const [activeIndex, setActiveIndex] = useState(() =>
    initialNav === "last" ? Number.MAX_SAFE_INTEGER : 0,
  );
  const [recentIds] = useState(() => readMiuRecents());
  const inputRef = useRef<HTMLInputElement>(null);

  const commands = useMemo(
    () => buildMiuCommands(prefs, { isAdmin }),
    [prefs, isAdmin],
  );
  const recentRows = useMemo(
    () => resolveRecentRows(commands, recentIds),
    [commands, recentIds],
  );
  const rows = useMemo(
    () =>
      resolveMiuQuery({
        rawQuery: query,
        commands,
        recents: recentRows,
      }),
    [query, commands, recentRows],
  );

  const activeRowIndex =
    rows.length === 0 ? 0 : Math.min(activeIndex, rows.length - 1);
  const activeRow = rows[activeRowIndex];

  const handleChange = (value: string) => {
    onQueryChange(value);
    setActiveIndex(0);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (rows.length === 0) return;
      setActiveIndex((activeRowIndex + 1) % rows.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (rows.length === 0) return;
      setActiveIndex((activeRowIndex - 1 + rows.length) % rows.length);
    } else if (event.key === "Home") {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      if (rows.length > 0) setActiveIndex(rows.length - 1);
    }
  };

  const runActive = () => {
    if (activeRow) onRun(activeRow);
  };

  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <MiuCommandList
          rows={rows}
          activeIndex={activeRowIndex}
          onActiveIndex={setActiveIndex}
          onRun={onRun}
          emptyMessage="No commands match. Try another name, or clear the search."
        />
      </div>
      <MiuInputHeader
        inputRef={inputRef}
        value={query}
        onChange={handleChange}
        onSubmit={runActive}
        onKeyDown={handleKeyDown}
        placeholder="Search navigation, actions and settings…"
        ariaLabel="miu command search"
        ariaControls="miu-result-list"
        ariaActiveDescendant={
          activeRow ? `miu-row-${activeRowIndex}` : undefined
        }
        ariaExpanded
      />
    </>
  );
}
