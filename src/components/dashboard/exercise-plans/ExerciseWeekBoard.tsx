"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  CheckCircle2,
  Copy,
  CopyPlus,
  Pencil,
  Trash2,
} from "lucide-react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import type { ExercisePlanItemView } from "@/lib/exercisePlans";
import type { ExerciseActivityView } from "@/lib/exerciseActivities";
import { parseDateKey } from "@/lib/mealDate";
import { cn } from "@/lib/utils";

import { ExerciseActivityCard } from "@/components/dashboard/ExerciseActivityCard";
import type { ExerciseWeekStats } from "./exerciseWeekStats";
import { ExerciseItemCard } from "./ExerciseItemCard";

export interface ExerciseWeekBoardProps {
  stats: ExerciseWeekStats;
  activitiesByDate?: Record<string, ExerciseActivityView[]>;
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
  onOpenExercise: (item: ExercisePlanItemView) => void;
  onOpenDay: (dateKey: string) => void;
  onMoveItem: (
    item: ExercisePlanItemView,
    targetDayOfWeek: number,
    targetIndex: number,
  ) => void;
  selectedItemId?: string | null;
  onSelectItem?: (item: ExercisePlanItemView) => void;
  onDeleteItem?: (item: ExercisePlanItemView) => void;
  onDuplicateItem?: (item: ExercisePlanItemView) => void;
  onCopyItem?: (item: ExercisePlanItemView) => void;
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
      className="my-0.5 h-1.5 rounded-full bg-primary shadow-[0_0_0_4px] shadow-primary/20"
      aria-hidden="true"
    />
  );
}

export function ExerciseWeekBoard({
  stats,
  activitiesByDate = {},
  planNames,
  todayKey,
  selectedDateKey,
  busyItemId,
  onToggleItem,
  onOpenExercise,
  onOpenDay,
  onMoveItem,
  selectedItemId = null,
  onSelectItem,
  onDeleteItem,
  onDuplicateItem,
  onCopyItem,
}: ExerciseWeekBoardProps) {
  const prefersReducedMotion = useReducedMotion();
  const [drag, setDrag] = useState<DragState | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);

  const isDone = (item: ExercisePlanItemView, dateKey: string) =>
    item.completedDates?.includes(dateKey) ?? false;

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
    };
  }, []);

  const handleDragHandlePointerDown = (
    event: React.PointerEvent<HTMLButtonElement>,
    item: ExercisePlanItemView,
    day: ExerciseWeekStats["days"][number],
    itemIndex: number,
  ) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();

    const handleElement = event.currentTarget;
    const cardElement = handleElement.closest<HTMLElement>(
      "[data-week-item-id]",
    );
    if (!cardElement) return;
    const rect = cardElement.getBoundingClientRect();
    const pointerId = event.pointerId;
    try {
      handleElement.setPointerCapture(pointerId);
    } catch {
      // Pointer capture is best-effort.
    }

    const initial: DragState = {
      item,
      sourceDateKey: day.dateKey,
      completed: isDone(item, day.dateKey),
      planName: planNames?.[item.planId],
      step: itemIndex + 1,
      width: rect.width,
      height: rect.height,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
      x: event.clientX,
      y: event.clientY,
      targetDay: null,
      targetIndex: null,
    };
    dragRef.current = initial;
    setDrag(initial);

    const cleanup = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      if (cleanupRef.current === cleanup) cleanupRef.current = null;
      try {
        handleElement.releasePointerCapture(pointerId);
      } catch {
        // Ignore if capture was already released.
      }
    };

    const onMove = (moveEvent: PointerEvent) => {
      if (moveEvent.pointerId !== pointerId) return;
      const targetInfo = findDropTarget(
        moveEvent.clientX,
        moveEvent.clientY,
        item.id,
      );
      const next: DragState = {
        ...initial,
        x: moveEvent.clientX,
        y: moveEvent.clientY,
        targetDay: targetInfo.day,
        targetIndex: targetInfo.index,
      };
      dragRef.current = next;
      setDrag(next);
    };

    const onUp = (upEvent: PointerEvent) => {
      if (upEvent.pointerId !== pointerId) return;
      cleanup();
      const current = dragRef.current;
      dragRef.current = null;
      setDrag(null);
      if (current && current.targetDay !== null) {
        onMoveItem(current.item, current.targetDay, current.targetIndex ?? 0);
      }
    };

    const onCancel = () => {
      cleanup();
      dragRef.current = null;
      setDrag(null);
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
  const compactRange = stats.days.length > 0 && stats.days.length <= 3;
  const dayColumnMin = compactRange ? 0 : 156;
  const columnGap = compactRange ? 8 : 12;

  return (
    <LayoutGroup id="exercise-week-board">
      <div
        className={cn(
          "flex h-full min-h-0 w-full flex-col",
          drag && "cursor-grabbing select-none",
        )}
      >
        <div
          className={cn(
            "thin-scrollbar min-h-0 flex-1 overflow-auto overscroll-contain pb-4 pl-1 pr-1 pt-1 sm:pl-2 sm:pr-4 sm:pt-2",
            !compactRange && "sm:[scrollbar-gutter:stable]",
          )}
        >
          <div
            className={cn(
              "grid min-h-full items-stretch",
              compactRange ? "gap-2" : "gap-3",
            )}
            style={{
              gridTemplateColumns: `repeat(${stats.days.length}, minmax(${dayColumnMin}px, 1fr))`,
              ...(compactRange
                ? {}
                : {
                    minWidth: `${stats.days.length * dayColumnMin + (stats.days.length - 1) * columnGap}px`,
                  }),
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
              const dayActivities = activitiesByDate[day.dateKey] ?? [];
              const hasReplacement = dayActivities.some(
                (activity) => activity.replacesPlan,
              );
              const allDone =
                day.required > 0 && day.completed === day.required;
              const isDropColumn = targetDay === day.dayOfWeek;
              return (
                <section
                  key={day.dateKey}
                  data-week-day={day.dayOfWeek}
                  className={cn(
                    "min-h-[160px] min-w-0 rounded-2xl transition-colors duration-150",
                    isDropColumn &&
                      "bg-primary/[0.035] ring-1 ring-inset ring-primary/25",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => onOpenDay(day.dateKey)}
                    title={`Open ${weekday} ${date.getUTCDate()} in day view`}
                    className={cn(
                      "mb-1.5 w-full rounded-xl px-1.5 py-1.5 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:mb-2 sm:px-2 sm:py-2",
                      isToday
                        ? "bg-primary/10 text-primary"
                        : isSelected
                          ? "bg-muted/60 text-primary"
                          : "text-foreground hover:bg-muted/50",
                    )}
                  >
                    <div className="text-[10px] font-medium opacity-75 sm:text-[11px]">
                      {weekday}
                    </div>
                    <div className="mt-0.5 text-base font-bold leading-none tabular-nums sm:text-lg">
                      {date.getUTCDate()}
                    </div>
                    <div
                      className={cn(
                        "mt-1 flex items-center justify-center gap-1 text-[9px] tabular-nums text-muted-foreground sm:text-[10px]",
                        isToday && "text-primary/80",
                        allDone &&
                          "font-medium text-emerald-600 dark:text-emerald-400",
                      )}
                    >
                      {allDone && (
                        <CheckCircle2 className="size-3" aria-hidden="true" />
                      )}
                      {day.required > 0
                        ? `${day.completed} of ${day.required} done`
                        : dayActivities.length > 0
                          ? `${dayActivities.length} ${dayActivities.length === 1 ? "activity" : "activities"}`
                          : "Rest day"}
                    </div>
                  </button>

                  <div className="flex flex-col gap-1.5 sm:gap-2">
                    {dayActivities.length > 0 && (
                      <div className="flex flex-col gap-1 sm:gap-1.5">
                        {dayActivities.map((activity) => (
                          <ExerciseActivityCard
                            key={activity.id}
                            activity={activity}
                            compact
                          />
                        ))}
                      </div>
                    )}
                    {day.items.length === 0 ? (
                      <>
                        {isDropColumn && <DropIndicator />}
                        <div
                          className={cn(
                            "flex min-h-[88px] items-center justify-center rounded-2xl border border-dashed border-border/70 px-1 text-[11px] text-muted-foreground transition-colors sm:min-h-[96px] sm:text-xs",
                            isDropColumn &&
                              "border-primary/60 bg-primary/[0.04] text-primary",
                          )}
                        >
                          {isDropColumn
                            ? "Drop here"
                            : dayActivities.length > 0
                              ? "Rest day · activity logged"
                              : "Rest day"}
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
                            <ContextMenu key={item.id}>
                              <ContextMenuTrigger asChild>
                                <motion.div
                                  layout={!prefersReducedMotion}
                                  layoutId={item.id}
                                  transition={layoutTransition}
                                  data-week-item-id={item.id}
                                  onPointerDownCapture={(event) => {
                                    if (event.button !== 0) return;
                                    const target = event.target;
                                    if (
                                      target instanceof Element &&
                                      target.closest("[data-card-action]")
                                    ) {
                                      return;
                                    }
                                    onSelectItem?.(item);
                                  }}
                                  onFocusCapture={(event) => {
                                    const target = event.target;
                                    if (
                                      target instanceof Element &&
                                      target.closest("[data-card-action]")
                                    ) {
                                      return;
                                    }
                                    onSelectItem?.(item);
                                  }}
                                  className={cn(
                                    "relative min-w-0 rounded-2xl",
                                    selectedItemId === item.id &&
                                      "ring-2 ring-primary ring-offset-2 ring-offset-background",
                                    isDragged && "opacity-35",
                                  )}
                                >
                                  <ExerciseItemCard
                                    variant="week"
                                    item={item}
                                    dateKey={day.dateKey}
                                    completed={completed}
                                    skipped={
                                      hasReplacement && !completed
                                    }
                                    planName={planNames?.[item.planId]}
                                    step={itemIndex + 1}
                                    busy={busyItemId === item.id}
                                    onDragHandlePointerDown={(event) =>
                                      handleDragHandlePointerDown(
                                        event,
                                        item,
                                        day,
                                        itemIndex,
                                      )
                                    }
                                    onToggle={() =>
                                      onToggleItem(
                                        item.planId,
                                        item.id,
                                        !completed,
                                        day.dateKey,
                                      )
                                    }
                                    onOpen={onOpenExercise}
                                    onDelete={onDeleteItem}
                                  />
                                </motion.div>
                              </ContextMenuTrigger>
                              <ContextMenuContent className="min-w-40">
                                <ContextMenuItem
                                  onSelect={() => onOpenExercise(item)}
                                >
                                  <Pencil className="size-3.5" aria-hidden="true" />
                                  Edit
                                </ContextMenuItem>
                                {onDuplicateItem && (
                                  <ContextMenuItem
                                    onSelect={() => onDuplicateItem(item)}
                                  >
                                    <CopyPlus
                                      className="size-3.5"
                                      aria-hidden="true"
                                    />
                                    Duplicate
                                  </ContextMenuItem>
                                )}
                                {onCopyItem && (
                                  <ContextMenuItem
                                    onSelect={() => onCopyItem(item)}
                                  >
                                    <Copy
                                      className="size-3.5"
                                      aria-hidden="true"
                                    />
                                    Copy
                                  </ContextMenuItem>
                                )}
                                {onDeleteItem && (
                                  <>
                                    <ContextMenuSeparator />
                                    <ContextMenuItem
                                      variant="destructive"
                                      onSelect={() => onDeleteItem(item)}
                                    >
                                      <Trash2
                                        className="size-3.5"
                                        aria-hidden="true"
                                      />
                                      Delete
                                    </ContextMenuItem>
                                  </>
                                )}
                              </ContextMenuContent>
                            </ContextMenu>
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
            initial={{ scale: 1, rotate: 0, opacity: 0.9 }}
            animate={{
              scale: prefersReducedMotion ? 1 : 1.035,
              rotate: prefersReducedMotion ? 0 : 1.2,
              opacity: 1,
            }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 420, damping: 28 }
            }
          >
            <div className="overflow-hidden rounded-2xl shadow-2xl shadow-black/25 ring-1 ring-primary/20">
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
