"use client";

import { Fragment, useEffect, useRef } from "react";

import { MIU_GROUP_LABELS } from "@/lib/miu/commands";
import type { MiuRow } from "@/lib/miu/types";
import { cn } from "@/lib/utils";

import { useRowPointerHover } from "./hooks/useRowPointerHover";
import { MiuIcon } from "./MiuIcon";

function sectionOf(row: MiuRow): string {
  return row.section ?? MIU_GROUP_LABELS[row.group];
}

export function MiuCommandList({
  rows,
  activeIndex,
  onActiveIndex,
  onRun,
  emptyMessage,
  listId = "miu-result-list",
}: {
  rows: MiuRow[];
  activeIndex: number;
  onActiveIndex: (index: number) => void;
  onRun: (row: MiuRow) => void;
  emptyMessage?: string;
  listId?: string;
}) {
  const activeRef = useRef<HTMLButtonElement | null>(null);
  const handleRowPointerMove = useRowPointerHover(onActiveIndex);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, rows]);

  if (rows.length === 0) {
    return (
      <div className="px-4 py-10 text-center text-sm text-muted-foreground">
        {emptyMessage ?? "No matches. Try another word or ask miu."}
      </div>
    );
  }

  return (
    <div
      id={listId}
      role="listbox"
      aria-label="miu results"
      className="p-1.5"
    >
      {rows.map((row, index) => {
        const showHeader = index === 0 || sectionOf(row) !== sectionOf(rows[index - 1]);
        const active = index === activeIndex;
        return (
          <Fragment key={`${row.id}-${index}`}>
            {showHeader && (
              <div className="px-3 pb-1 pt-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground first:pt-2">
                {sectionOf(row)}
              </div>
            )}
            <button
              type="button"
              id={`miu-row-${index}`}
              ref={active ? activeRef : undefined}
              role="option"
              aria-selected={active}
              onPointerMove={(event) => handleRowPointerMove(index, event)}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => onRun(row)}
              className={cn(
                "flex w-full items-start gap-3 rounded-[1.25rem] px-3 py-2.5 text-left transition-colors focus-visible:outline-none",
                active
                  ? "bg-accent text-accent-foreground"
                  : "text-foreground hover:bg-muted/60",
              )}
            >
              <MiuIcon
                name={row.icon}
                className={cn(
                  "mt-0.5 size-[18px] shrink-0",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">
                  {row.title}
                </span>
                {row.subtitle && (
                  <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                    {row.subtitle}
                  </span>
                )}
              </span>
              {active && (
                <span
                  aria-hidden="true"
                  className="hidden shrink-0 self-center text-[10px] text-muted-foreground sm:inline"
                >
                  ↵
                </span>
              )}
            </button>
          </Fragment>
        );
      })}
    </div>
  );
}
