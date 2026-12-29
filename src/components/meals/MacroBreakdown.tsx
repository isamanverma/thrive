"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { MACRO_COLORS } from "@/lib/macroColors";
import {
  getMacroContributors,
  type MacroKey,
} from "@/lib/macroContributors";
import type { Ingredient } from "@/lib/mealEntry";
import { cn } from "@/lib/utils";

interface MacroBreakdownProps {
  protein: number;
  carbs: number;
  fat: number;
  /** Meal ingredients enable per-macro contributor tooltips. */
  ingredients?: Ingredient[];
  className?: string;
}

const MACRO_META: ReadonlyArray<{
  key: MacroKey;
  label: string;
  prefix: string;
}> = [
  { key: "protein", label: "Protein", prefix: "P" },
  { key: "carbs", label: "Carbs", prefix: "C" },
  { key: "fat", label: "Fat", prefix: "F" },
];

const TOOLTIP_WIDTH = 248;
const TOOLTIP_GAP = 8;

interface ActiveTooltip {
  key: MacroKey;
  rect: DOMRect;
}

export function MacroBreakdown({
  protein,
  carbs,
  fat,
  ingredients,
  className,
}: MacroBreakdownProps) {
  const values: Record<MacroKey, number> = { protein, carbs, fat };
  const total = protein + carbs + fat;
  const pct = (value: number) =>
    total > 0 && value > 0 ? Math.max(8, Math.round((value / total) * 100)) : 0;

  const [active, setActive] = useState<ActiveTooltip | null>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const lastPointerTypeRef = useRef<string>("mouse");
  const tooltipId = `macro-tooltip-${useId().replace(/:/g, "")}`;

  const openTooltip = useCallback((key: MacroKey, element: HTMLElement) => {
    setActive({ key, rect: element.getBoundingClientRect() });
  }, []);

  useEffect(() => {
    if (!active) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Node && barRef.current?.contains(target)) return;
      setActive(null);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
    };
    const handleViewportChange = () => setActive(null);

    document.addEventListener("pointerdown", handlePointerDown, true);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleViewportChange);
    window.addEventListener("scroll", handleViewportChange, true);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleViewportChange);
      window.removeEventListener("scroll", handleViewportChange, true);
    };
  }, [active]);

  if (total <= 0) {
    return (
      <div
        className={cn(
          "flex h-7 w-full items-center justify-center rounded-full bg-muted text-[11px] font-medium text-muted-foreground",
          className,
        )}
      >
        No macros yet
      </div>
    );
  }

  const activeMeta = active
    ? MACRO_META.find((macro) => macro.key === active.key) ?? null
    : null;
  const activeSummary =
    active && ingredients !== undefined
      ? getMacroContributors(ingredients, active.key, 3)
      : null;

  let tooltipPosition: {
    left: number;
    top?: number;
    bottom?: number;
    width: number;
  } | null = null;
  if (active && typeof window !== "undefined") {
    const width = Math.min(
      TOOLTIP_WIDTH,
      Math.max(200, window.innerWidth - 16),
    );
    const idealLeft = active.rect.left + active.rect.width / 2 - width / 2;
    const left = Math.max(
      8,
      Math.min(idealLeft, window.innerWidth - width - 8),
    );
    tooltipPosition =
      active.rect.top >= 220
        ? {
            left,
            bottom: window.innerHeight - active.rect.top + TOOLTIP_GAP,
            width,
          }
        : { left, top: active.rect.bottom + TOOLTIP_GAP, width };
  }

  return (
    <>
      <div
        ref={barRef}
        role="group"
        aria-label={`Macro split: protein ${protein} grams, carbs ${carbs} grams, fat ${fat} grams`}
        className={cn(
          "flex h-7 w-full overflow-hidden rounded-full bg-muted/60 text-[11px] font-semibold text-white",
          className,
        )}
      >
        {MACRO_META.filter((macro) => values[macro.key] > 0).map((macro) => {
          const value = values[macro.key];
          const summary =
            ingredients !== undefined
              ? getMacroContributors(ingredients, macro.key, 1)
              : null;
          const top = summary?.available ? summary.top[0] : undefined;
          const ariaLabel = top
            ? `${macro.label}: ${Math.round(value)} grams. Top contributor ${top.name}, ${Math.round(top.grams)} grams.`
            : summary?.available
              ? `${macro.label}: ${Math.round(value)} grams. No ingredient contributes.`
              : ingredients !== undefined
                ? `${macro.label}: ${Math.round(value)} grams. Ingredient breakdown unavailable.`
                : `${macro.label}: ${Math.round(value)} grams daily target.`;

          return (
            <button
              key={macro.key}
              type="button"
              aria-label={ariaLabel}
              aria-describedby={active?.key === macro.key ? tooltipId : undefined}
              className={cn(
                "flex min-w-0 cursor-help appearance-none items-center justify-center overflow-hidden border-0 p-0 text-white outline-none transition-[flex-grow,filter] duration-500 ease-out hover:brightness-110 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/85 motion-reduce:transition-none",
                MACRO_COLORS[macro.key].bg,
              )}
              style={{ flexGrow: pct(value), flexBasis: 0 }}
              onPointerDown={(event) => {
                lastPointerTypeRef.current = event.pointerType;
              }}
              onPointerEnter={(event) => {
                if (event.pointerType !== "touch") {
                  openTooltip(macro.key, event.currentTarget);
                }
              }}
              onPointerLeave={(event) => {
                if (event.pointerType !== "touch") {
                  setActive((current) =>
                    current?.key === macro.key ? null : current,
                  );
                }
              }}
              onFocus={(event) => {
                if (event.currentTarget.matches(":focus-visible")) {
                  openTooltip(macro.key, event.currentTarget);
                }
              }}
              onBlur={() =>
                setActive((current) =>
                  current?.key === macro.key ? null : current,
                )
              }
              onClick={(event) => {
                if (
                  lastPointerTypeRef.current !== "touch" &&
                  lastPointerTypeRef.current !== "pen"
                ) {
                  return;
                }
                if (active?.key === macro.key) {
                  setActive(null);
                  return;
                }
                openTooltip(macro.key, event.currentTarget);
              }}
            >
              <span className="truncate px-1" aria-hidden="true">
                {macro.prefix} {Math.round(value)}g
              </span>
            </button>
          );
        })}
      </div>

      {active &&
        activeMeta &&
        tooltipPosition &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            id={tooltipId}
            role="tooltip"
            style={tooltipPosition}
            className="pointer-events-none fixed z-[130] rounded-xl border border-border/70 bg-popover/95 p-3 text-popover-foreground shadow-[0_14px_36px_-16px_rgba(0,0,0,0.4)] backdrop-blur-md"
          >
            <div className="flex items-center justify-between gap-3 border-b border-border/50 pb-2">
              <span className="flex items-center gap-1.5 text-xs font-semibold">
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-2 rounded-full",
                    MACRO_COLORS[active.key].bg,
                  )}
                />
                {activeMeta.label}
              </span>
              <span className="text-xs font-semibold tabular-nums">
                {Math.round(values[active.key])}g
              </span>
            </div>

            {ingredients === undefined ? (
              <p className="mt-2 text-[11px] leading-snug text-muted-foreground">
                Daily target
              </p>
            ) : activeSummary?.available && activeSummary.top.length > 0 ? (
              <>
                <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  Top contributors
                </p>
                <ol className="mt-1.5 space-y-1.5">
                  {activeSummary.top.map((contributor, rank) => (
                    <li
                      key={`${contributor.index}-${contributor.name}`}
                      className="flex items-baseline justify-between gap-3 text-[11px] leading-snug"
                    >
                      <span className="flex min-w-0 items-baseline gap-1.5">
                        <span className="w-3 shrink-0 text-[10px] font-semibold tabular-nums text-muted-foreground">
                          {rank + 1}
                        </span>
                        <span
                          className={cn(
                            "truncate",
                            rank === 0
                              ? "font-semibold text-foreground"
                              : "font-medium text-foreground/85",
                          )}
                        >
                          {contributor.name}
                        </span>
                      </span>
                      <span className="shrink-0 whitespace-nowrap font-semibold tabular-nums">
                        <span className={MACRO_COLORS[active.key].text}>
                          {Math.round(contributor.grams)}g
                        </span>
                        <span className="ml-1 text-[10px] font-medium text-muted-foreground">
                          {contributor.sharePercent}%
                        </span>
                      </span>
                    </li>
                  ))}
                </ol>
                {activeSummary.totalContributors > activeSummary.top.length && (
                  <p className="mt-1.5 text-[10px] text-muted-foreground">
                    +{activeSummary.totalContributors - activeSummary.top.length}{" "}
                    more ingredient
                    {activeSummary.totalContributors - activeSummary.top.length >
                    1
                      ? "s"
                      : ""}
                  </p>
                )}
                <p className="mt-2 border-t border-border/50 pt-1.5 text-[10px] text-muted-foreground">
                  Estimated from ingredients
                </p>
              </>
            ) : activeSummary?.available ? (
              <p className="mt-2 text-[11px] leading-snug text-muted-foreground">
                No ingredient contributes {activeMeta.label.toLowerCase()}.
              </p>
            ) : (
              <p className="mt-2 text-[11px] leading-snug text-muted-foreground">
                Ingredient-level macros weren&apos;t saved for this meal.
              </p>
            )}
          </div>,
          document.body,
        )}
    </>
  );
}
