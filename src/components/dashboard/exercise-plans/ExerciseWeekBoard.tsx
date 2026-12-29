"use client";

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { createPortal } from "react-dom";
import {
  LayoutGroup,
  motion,
  useReducedMotion,
} from "motion/react";

import type { ExercisePlanItemView } from "@/lib/exercisePlans";
import {
  EXERCISE_MEDIA_ATTRIBUTION,
  type ExerciseSummary,
} from "@/lib/exerciseTypes";
import { parseDateKey } from "@/lib/mealDate";
import { cn } from "@/lib/utils";

import type { ExerciseWeekStats } from "./exerciseWeekStats";
import { ExerciseItemCard } from "./ExerciseItemCard";

export interface ExerciseWeekBoardProps {
  stats: ExerciseWeekStats;
  planNames?: Record<string, string>;
  todayKey: string;
  selectedDateKey: string;
  busyItemId: string | null;
  onToggleItem: (
    planId: string,
    itemId: string,
    completed: boolean,
    dateKey: string,
  ) => void;
  onOpenExercise: (exercise: ExerciseSummary) => void;
  onOpenDay: (dateKey: string) => void;
  onMoveItem: (
    item: ExercisePlanItemView,
    targetDayOfWeek: number,
    targetIndex: number,
  ) => void;
}

interface DragState {
  item: ExercisePlanItemView;
  sourceDateKey: string;
  completed: boolean;
  planName?: string;
  step: number;
  width: number;
  height: number;
  offsetX: number;
  offsetY: number;
  x: number;
  y: number;
  targetDay: number | null;
  targetIndex: number | null;
}

interface PendingDrag {
  item: ExercisePlanItemView;
  sourceDateKey: string;
  completed: boolean;
  planName?: string;
  step: number;
  startX: number;
  startY: number;
  rect: DOMRect;
  pointerId: number;
}

const DRAG_THRESHOLD_PX = 6;

function findDropTarget(
  clientX: number,
  clientY: number,
  draggedItemId: string,
): { day: number | null; index: number | null } {
  if (typeof document === "undefined") return { day: null, index: null };
  const element = document.elementFromPoint(clientX, clientY);
  const column = element?.closest<HTMLElement>("[data-week-day]");
  if (!column) return { day: null, index: null };
  const day = Number(column.dataset.weekDay);
  if (!Number.isInteger(day) || day < 0 || day > 6) {
    return { day: null, index: null };
  }
  const cards = Array.from(
    column.querySelectorAll<HTMLElement>("[data-week-item-id]"),
  ).filter((card) => card.dataset.weekItemId !== draggedItemId);
  let index = 0;
  for (const card of cards) {
    const rect = card.getBoundingClientRect();
    if (clientY < rect.top + rect.height / 2) break;
    index += 1;
  }
  return { day, index };
}

function DropIndicator() {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scaleX: 0.85 }}
      animate={{ opacity: 1, scaleX: 1 }}
      transition={{ duration: 0.14, ease: [0.23, 1, 0.32, 1] }}
      className="my-0.5 h-1 rounded-full bg-primary shadow-[0_0_0_3px] shadow-primary/20"
      aria-hidden="true"
    />
  );
}

export function ExerciseWeekBoard({
  stats,
  planNames,
  todayKey,
  selectedDateKey,
  busyItemId,
  onToggleItem,
  onOpenExercise,
  onOpenDay,
  onMoveItem,
}: ExerciseWeekBoardProps) {
  const prefersReducedMotion = useReducedMotion();
  const [drag, setDrag] = useState<DragState | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const pendingRef = useRef<PendingDrag | null>(null);
  const suppressClickRef = useRef(false);
  const cleanupRef = useRef<(() => void) | null>(null);

  const isDone = (item: ExercisePlanItemView, dateKey: string) =>
    item.completedDates?.includes(dateKey) ?? false;

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
      document.body.style.userSelect = "";
    };
  }, []);

  const handleClickCapture = useCallback((event: React.MouseEvent) => {
    if (!suppressClickRef.current) return;
    event.preventDefault();
    event.stopPropagation();
    suppressClickRef.current = false;
  }, []);

  const handleCardPointerDown = (
    event: React.PointerEvent<HTMLDivElement>,
    item: ExercisePlanItemView,
    day: ExerciseWeekStats["days"][number],
    itemIndex: number,
  ) => {
    if (event.pointerType === "touch" || event.button !== 0) return;
    const target = event.target as Element | null;
    if (target?.closest("[data-no-drag]")) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const pending: PendingDrag = {
      item,
      sourceDateKey: day.dateKey,
      completed: isDone(item, day.dateKey),
      planName: planNames?.[item.planId],
      step: itemIndex + 1,
      startX: event.clientX,
      startY: event.clientY,
      rect,
      pointerId: event.pointerId,
    };
    pendingRef.current = pending;

    const cleanup = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      if (cleanupRef.current === cleanup) cleanupRef.current = null;
    };

    const onMove = (moveEvent: PointerEvent) => {
      if (moveEvent.pointerId !== pending.pointerId) return;
      const distance = Math.hypot(
        moveEvent.clientX - pending.startX,
        moveEvent.clientY - pending.startY,
      );
      if (!dragRef.current && distance < DRAG_THRESHOLD_PX) return;

      if (!dragRef.current) {
        suppressClickRef.current = true;
        document.body.style.userSelect = "none";
      }

      const targetInfo = findDropTarget(
        moveEvent.clientX,
        moveEvent.clientY,
        pending.item.id,
      );
      const next: DragState = {
        item: pending.item,
        sourceDateKey: pending.sourceDateKey,
        completed: pending.completed,
        planName: pending.planName,
        step: pending.step,
        width: pending.rect.width,
        height: pending.rect.height,
        offsetX: pending.startX - pending.rect.left,
        offsetY: pending.startY - pending.rect.top,
        x: moveEvent.clientX,
        y: moveEvent.clientY,
        targetDay: targetInfo.day,
        targetIndex: targetInfo.index,
      };
      dragRef.current = next;
      setDrag(next);
    };

    const onUp = (upEvent: PointerEvent) => {
      if (upEvent.pointerId !== pending.pointerId) return;
      cleanup();
      const current = dragRef.current;
      const pendingState = pendingRef.current;
      dragRef.current = null;
      pendingRef.current = null;
      setDrag(null);
      document.body.style.userSelect = "";
      if (current && pendingState) {
        const targetDay = current.targetDay;
        if (targetDay !== null) {
          onMoveItem(
            current.item,
            targetDay,
            current.targetIndex ?? 0,
          );
        }
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 140);
      }
    };

    const onCancel = () => {
      cleanup();
      dragRef.current = null;
      pendingRef.current = null;
      setDrag(null);
      document.body.style.userSelect = "";
      suppressClickRef.current = false;
    };

    cleanupRef.current?.();
    cleanupRef.current = cleanup;
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
  };

  const layoutTransition = prefersReducedMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 520, damping: 38, mass: 0.7 };
  const targetDay = drag?.targetDay ?? null;
  const targetIndex = drag?.targetIndex ?? 0;

  return (
    <LayoutGroup id="exercise-week-board">
      <div
        className="flex h-full min-h-0 w-full flex-col"
        onClickCapture={handleClickCapture}
      >
        <div className="min-h-0 flex-1 overflow-auto overscroll-contain pb-4 [scrollbar-width:thin]">
          <div
            className="grid items-start gap-3"
            style={{
              gridTemplateColumns: `repeat(${stats.days.length}, minmax(156px, 1fr))`,
              minWidth: `${stats.days.length * 156 + (stats.days.length - 1) * 12}px`,
            }}
          >
            {stats.days.map((day) => {
              const date = parseDateKey(day.dateKey);
              const isToday = day.dateKey === todayKey;
              const isSelected = day.dateKey === selectedDateKey;
              const weekday = date.toLocaleDateString("en-US", {
                weekday: "short",
                timeZone: "UTC",
              });
              const allDone = day.count > 0 && day.done === day.count;
              const isDropColumn = targetDay === day.dayOfWeek;
              return (
                <section
                  key={day.dateKey}
                  data-week-day={day.dayOfWeek}
                  className="min-h-[160px] min-w-0 rounded-2xl"
                >
                  <button
                    type="button"
                    onClick={() => onOpenDay(day.dateKey)}
                    title={`Open ${weekday} ${date.getUTCDate()} in day view`}
                    className={cn(
                      "mb-2 w-full rounded-xl px-2 py-2 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                      isToday
                        ? "bg-primary/10 text-primary"
                        : isSelected
                          ? "bg-muted/60 text-primary"
                          : "text-foreground hover:bg-muted/50",
                    )}
                  >
                    <div className="text-[11px] font-medium opacity-75">
                      {weekday}
                    </div>
                    <div className="mt-0.5 text-lg font-bold leading-none tabular-nums">
                      {date.getUTCDate()}
                    </div>
                    <div
                      className={cn(
                        "mt-1 flex items-center justify-center gap-1 text-[10px] tabular-nums text-muted-foreground",
                        isToday && "text-primary/80",
                        allDone &&
                          "font-medium text-emerald-600 dark:text-emerald-400",
                      )}
                    >
                      {allDone && (
                        <CheckCircle2 className="size-3" aria-hidden="true" />
                      )}
                      {day.count > 0
                        ? `${day.done} of ${day.count} done`
                        : "Rest day"}
                    </div>
                  </button>

                  <div className="flex flex-col gap-2">
                    {day.items.length === 0 ? (
                      <>
                        {isDropColumn && <DropIndicator />}
                        <div
                          className={cn(
                            "flex min-h-[96px] items-center justify-center rounded-2xl border border-dashed border-border/70 text-xs text-muted-foreground transition-colors",
                            isDropColumn &&
                              "border-primary/50 bg-primary/[0.03]",
                          )}
                        >
                          Rest day
                        </div>
                      </>
                    ) : (
                      day.items.map((item, itemIndex) => {
                        const completed = isDone(item, day.dateKey);
                        const isDragged = drag?.item.id === item.id;
                        return (
                          <Fragment key={item.id}>
                            {isDropColumn && targetIndex === itemIndex && (
                              <DropIndicator />
                            )}
                            <motion.div
                              layout={!prefersReducedMotion}
                              layoutId={item.id}
                              transition={layoutTransition}
                              data-week-item-id={item.id}
                              title="Drag to move to another day"
                              onPointerDown={(event) =>
                                handleCardPointerDown(
                                  event,
                                  item,
                                  day,
                                  itemIndex,
                                )
                              }
                              className={cn(
                                "relative min-w-0 cursor-grab active:cursor-grabbing",
                                isDragged && "opacity-25",
                              )}
                            >
                              <ExerciseItemCard
                                variant="week"
                                item={item}
                                dateKey={day.dateKey}
                                completed={completed}
                                planName={planNames?.[item.planId]}
                                step={itemIndex + 1}
                                busy={busyItemId === item.id}
                                onToggle={() =>
                                  onToggleItem(
                                    item.planId,
                                    item.id,
                                    !completed,
                                    day.dateKey,
                                  )
                                }
                                onOpen={onOpenExercise}
                              />
                            </motion.div>
                          </Fragment>
                        );
                      })
                    )}
                    {isDropColumn &&
                      day.items.length > 0 &&
                      targetIndex === day.items.length && <DropIndicator />}
                  </div>
                </section>
              );
            })}
          </div>
        </div>

        <p className="shrink-0 pt-2 text-[10px] leading-relaxed text-muted-foreground">
          Drag cards between days to reschedule. Click a date to open its day.
          Exercise media {EXERCISE_MEDIA_ATTRIBUTION}.
        </p>
      </div>

      {drag &&
        typeof document !== "undefined" &&
        createPortal(
          <motion.div
            className="pointer-events-none fixed z-[80] origin-top-left"
            style={{
              left: drag.x - drag.offsetX,
              top: drag.y - drag.offsetY,
              width: drag.width,
            }}
            initial={{ scale: 1, rotate: 0 }}
            animate={{
              scale: prefersReducedMotion ? 1 : 1.035,
              rotate: prefersReducedMotion ? 0 : 1.2,
            }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 420, damping: 28 }
            }
          >
            <div className="overflow-hidden rounded-2xl shadow-2xl shadow-black/25 ring-1 ring-black/5">
              <ExerciseItemCard
                variant="week"
                item={drag.item}
                dateKey={drag.sourceDateKey}
                completed={drag.completed}
                planName={drag.planName}
                step={drag.step}
                onToggle={() => {}}
                onOpen={() => {}}
              />
            </div>
          </motion.div>,
          document.body,
        )}
    </LayoutGroup>
  );
}
