import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import {
  Check,
  Coffee,
  Cookie,
  Dumbbell,
  Mic,
  Plus,
  Send,
  Utensils,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

export function WindowFrame({
  crumb,
  children,
  className,
}: {
  crumb: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none flex h-full select-none flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm",
        className,
      )}
    >
      <div className="flex h-10 shrink-0 items-center justify-between gap-3 border-b border-border/60 px-3.5">
        <div className="flex min-w-0 items-center gap-2">
          <Image
            src="/logo.png"
            alt=""
            width={36}
            height={36}
            loading="eager"
            className="size-5 rounded-md object-cover"
          />
          <span className="font-heading text-[13px] font-semibold tracking-tight">
            Thrive
          </span>
          <span aria-hidden="true" className="text-muted-foreground/50">
            /
          </span>
          <span className="truncate text-xs text-muted-foreground">
            {crumb}
          </span>
        </div>
        <span className="shrink-0 rounded-full border border-border/70 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
          Example
        </span>
      </div>
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  );
}

/* ── Today ─────────────────────────────────────────────── */

type Slot = "Breakfast" | "Lunch" | "Snack" | "Dinner";

const MEALS: {
  slot: Slot;
  name: string;
  kcal: number;
  macros: string;
  icon: LucideIcon;
}[] = [
  {
    slot: "Breakfast",
    name: "Eggs on toast & flat white",
    kcal: 540,
    macros: "P 28 · C 52 · F 24",
    icon: Coffee,
  },
  {
    slot: "Lunch",
    name: "Chicken grain bowl",
    kcal: 560,
    macros: "P 42 · C 55 · F 20",
    icon: UtensilsCrossed,
  },
  {
    slot: "Snack",
    name: "Apple & almonds",
    kcal: 180,
    macros: "P 5 · C 22 · F 8",
    icon: Cookie,
  },
  {
    slot: "Dinner",
    name: "Salmon, potatoes & greens",
    kcal: 820,
    macros: "P 52 · C 70 · F 32",
    icon: Utensils,
  },
];

export type TodayData = {
  consumed: number;
  done: Slot[];
  workoutDone: boolean;
  macros: { protein: number; carbs: number; fat: number };
};

export const TODAY_STATES: Record<"lunch" | "snack" | "full", TodayData> = {
  lunch: {
    consumed: 1100,
    done: ["Breakfast", "Lunch"],
    workoutDone: false,
    macros: { protein: 70, carbs: 107, fat: 44 },
  },
  snack: {
    consumed: 1280,
    done: ["Breakfast", "Lunch", "Snack"],
    workoutDone: true,
    macros: { protein: 75, carbs: 129, fat: 52 },
  },
  full: {
    consumed: 2100,
    done: ["Breakfast", "Lunch", "Snack", "Dinner"],
    workoutDone: true,
    macros: { protein: 127, carbs: 199, fat: 84 },
  },
};

const TARGET = 2100;
const RING_RADIUS = 42;
const RING_CIRC = 2 * Math.PI * RING_RADIUS;

export function TodayPanel({ data }: { data: TodayData }) {
  const pct = Math.min(data.consumed / TARGET, 1);
  const remaining = Math.max(TARGET - data.consumed, 0);
  const doneCount = data.done.length;
  const ringStyle = {
    "--ring-full": RING_CIRC,
    "--ring-offset": RING_CIRC * (1 - pct),
  } as CSSProperties;

  return (
    <div className="flex flex-1 flex-col gap-3 overflow-hidden p-3.5 sm:p-4">
      <div className="rounded-2xl border border-border/70 bg-card p-3.5">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Daily balance
            </p>
            <p className="mt-1.5 flex items-baseline gap-1.5">
              <span className="font-heading text-3xl font-semibold leading-none tracking-tight tabular-nums">
                {data.consumed.toLocaleString()}
              </span>
              <span className="text-xs font-medium text-muted-foreground">
                / {TARGET.toLocaleString()} kcal
              </span>
            </p>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {remaining > 0
                ? `${remaining.toLocaleString()} kcal remaining today`
                : "Daily target met"}
            </p>
          </div>

          <div className="relative size-[72px] shrink-0">
            <svg viewBox="0 0 104 104" className="size-full -rotate-90">
              <circle
                cx="52"
                cy="52"
                r={RING_RADIUS}
                fill="none"
                strokeWidth="8"
                className="stroke-muted"
              />
              <circle
                cx="52"
                cy="52"
                r={RING_RADIUS}
                fill="none"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={RING_CIRC}
                className="today-ring-value stroke-primary"
                style={ringStyle}
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold tabular-nums">
              {Math.round(pct * 100)}%
            </span>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2 border-t border-border/60 pt-3">
          {[
            ["Protein", data.macros.protein],
            ["Carbs", data.macros.carbs],
            ["Fat", data.macros.fat],
          ].map(([label, grams]) => (
            <div key={label} className="rounded-lg bg-muted/45 px-2.5 py-1.5">
              <p className="text-[10px] text-muted-foreground">{label}</p>
              <p className="mt-0.5 text-[13px] font-semibold tabular-nums">
                {grams} g
              </p>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-end justify-between gap-3 border-b border-border/60 pb-2">
          <div>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Today&apos;s log
            </p>
            <h3 className="font-heading text-lg font-semibold leading-tight tracking-tight">
              Meals
            </h3>
          </div>
          <p className="text-xs font-medium tabular-nums text-muted-foreground">
            {doneCount}/{MEALS.length} eaten
          </p>
        </div>

        <div className="mt-2 grid grid-cols-2 gap-2">
          {MEALS.map((meal, index) => {
            const isDone = data.done.includes(meal.slot);
            const Icon = meal.icon;
            const popStyle = { "--d": `${index * 70 + 80}ms` } as CSSProperties;

            if (!isDone) {
              return (
                <div
                  key={meal.slot}
                  className="flex min-h-[54px] items-center justify-between gap-2 rounded-xl border border-dashed border-border/80 px-3 py-2 text-xs text-muted-foreground"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Plus className="size-3.5" aria-hidden="true" />
                    Log {meal.slot.toLowerCase()}
                  </span>
                  <span className="text-[10px] text-muted-foreground/70">
                    empty
                  </span>
                </div>
              );
            }

            return (
              <div
                key={meal.slot}
                className="story-pop flex min-h-[54px] items-start gap-2.5 rounded-xl border border-border/60 bg-background p-2.5"
                style={popStyle}
              >
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary dark:text-orange-400">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[12.5px] font-medium leading-tight">
                    {meal.name}
                  </span>
                  <span className="mt-0.5 block text-[10.5px] tabular-nums text-muted-foreground">
                    {meal.slot} · {meal.kcal} kcal
                  </span>
                </span>
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
                  <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div
        className={cn(
          "story-pop mt-auto flex items-center gap-3 rounded-2xl border p-3 transition-colors",
          data.workoutDone
            ? "border-emerald-500/25 bg-emerald-500/[0.05]"
            : "border-border/70 bg-card",
        )}
        style={{ "--d": "280ms" } as CSSProperties}
      >
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-xl",
            data.workoutDone
              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
              : "bg-amber-500/10 text-amber-600 dark:text-amber-400",
          )}
        >
          <Dumbbell className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold">
            Full body strength
          </p>
          <p className="text-[11px] text-muted-foreground">
            {data.workoutDone
              ? "45 min · completed"
              : "45 min · 3 sessions a week"}
          </p>
        </div>
        <span
          className={cn(
            "shrink-0 text-[11px] font-medium tabular-nums",
            data.workoutDone
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-muted-foreground",
          )}
        >
          {data.workoutDone ? "5/5 done" : "0/5 done"}
        </span>
      </div>
    </div>
  );
}

/* ── Composer ──────────────────────────────────────────── */

export function ComposerPanel() {
  return (
    <>
      <div className="flex shrink-0 items-center gap-5 border-b border-border/60 px-4 pt-3 text-xs font-medium">
        {["Breakfast", "Lunch", "Snack", "Dinner"].map((slot, index) => (
          <span
            key={slot}
            className={cn(
              "border-b-2 pb-2.5",
              index === 0
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground",
            )}
          >
            {slot}
          </span>
        ))}
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-hidden bg-muted/20 p-3.5">

        <div
          className="story-pop ml-auto max-w-[82%] rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-[12.5px] font-medium leading-snug text-primary-foreground"
          style={{ "--d": "60ms" } as CSSProperties}
        >
          Two eggs on sourdough toast and a flat white.
        </div>

        <div
          className="story-pop flex items-start gap-2"
          style={{ "--d": "180ms" } as CSSProperties}
        >
          <Image
            src="/mascot/cow-face.webp"
            alt=""
            width={320}
            height={320}
            sizes="26px"
            loading="eager"
            className="mt-0.5 size-[26px] shrink-0 rounded-full bg-primary/10 object-contain p-0.5"
          />
          <div className="max-w-[86%] rounded-2xl rounded-tl-md border border-border/70 bg-card px-3.5 py-2.5">
            <p className="text-[12.5px] leading-snug">
              Got it. How was the toast cooked?
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="inline-flex items-baseline gap-1 rounded-full border border-primary bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary dark:text-orange-400">
                Buttered <span className="font-medium">+100 kcal</span>
              </span>
              <span className="inline-flex items-baseline gap-1 rounded-full border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                Olive oil <span>+90 kcal</span>
              </span>
              <span className="inline-flex items-baseline gap-1 rounded-full border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                Dry <span>+0 kcal</span>
              </span>
            </div>
          </div>
        </div>

        <div
          className="story-pop ml-auto max-w-[80%] rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-[12.5px] font-medium leading-snug text-primary-foreground"
          style={{ "--d": "300ms" } as CSSProperties}
        >
          Buttered.
        </div>

        <div
          className="story-pop flex items-start gap-2"
          style={{ "--d": "420ms" } as CSSProperties}
        >
          <Image
            src="/mascot/cow-face.webp"
            alt=""
            width={320}
            height={320}
            sizes="26px"
            loading="eager"
            className="mt-0.5 size-[26px] shrink-0 rounded-full bg-primary/10 object-contain p-0.5"
          />
          <div className="max-w-[90%] flex-1 rounded-2xl rounded-tl-md border border-border/70 bg-card p-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[12.5px] font-semibold leading-tight">
                  Eggs on toast and a flat white
                </p>
                <p className="mt-0.5 text-[11px] tabular-nums text-muted-foreground">
                  Breakfast · 540 kcal
                </p>
              </div>
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Check className="size-3" strokeWidth={3} aria-hidden="true" />
              </span>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2 border-t border-border/60 pt-2">
              {[
                ["Protein", "28 g"],
                ["Carbs", "52 g"],
                ["Fat", "24 g"],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-[10px] text-muted-foreground">{label}</p>
                  <p className="text-[12px] font-semibold tabular-nums">
                    {value}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-2 text-[10.5px] leading-snug text-muted-foreground">
              2 eggs · 2 slices sourdough · 1 tbsp butter · 1 flat white
            </p>
          </div>
        </div>

        <div
          className="story-pop ml-auto mt-auto flex items-center gap-2"
          style={{ "--d": "540ms" } as CSSProperties}
        >
          <span className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground">
            Save meal
          </span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 border-t border-border/60 p-3">
        <div className="flex h-9 flex-1 items-center rounded-full border border-border bg-background px-3.5 text-xs text-muted-foreground">
          Describe your meal…
        </div>
        <Mic className="size-4 text-muted-foreground" aria-hidden="true" />
        <Send className="size-4 text-muted-foreground" aria-hidden="true" />
      </div>
    </>
  );
}
