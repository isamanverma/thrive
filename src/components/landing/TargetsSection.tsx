"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";

import Reveal from "@/components/landing/Reveal";
import { cn } from "@/lib/utils";

const goals = [
  {
    id: "lose",
    label: "Lose weight",
    calories: 1800,
    protein: 140,
    carbs: 160,
    fat: 60,
    note: "A moderate deficit with protein kept high.",
  },
  {
    id: "healthy",
    label: "Stay healthy",
    calories: 2100,
    protein: 150,
    carbs: 210,
    fat: 70,
    note: "Steady energy across meals and training.",
  },
  {
    id: "build",
    label: "Build muscle",
    calories: 2500,
    protein: 170,
    carbs: 280,
    fat: 80,
    note: "More fuel around strength sessions.",
  },
] as const;

const macroColors = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-4)",
] as const;

export default function TargetsSection() {
  const [goalId, setGoalId] = useState<(typeof goals)[number]["id"]>("healthy");
  const reduce = useReducedMotion();
  const goal = goals.find((item) => item.id === goalId) ?? goals[1];

  const macros = [
    { label: "Protein", grams: goal.protein, kcal: goal.protein * 4 },
    { label: "Carbs", grams: goal.carbs, kcal: goal.carbs * 4 },
    { label: "Fat", grams: goal.fat, kcal: goal.fat * 9 },
  ];

  return (
    <section
      className="scroll-mt-20 py-16 sm:py-20 lg:py-24"
      aria-labelledby="targets-title"
    >
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <Reveal className="lg:col-span-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Targets
          </p>
          <h2
            id="targets-title"
            className="mt-2 max-w-[14ch] font-heading text-3xl font-semibold tracking-[-0.02em] sm:text-4xl"
          >
            Set your numbers once.
          </h2>
          <p className="mt-3 max-w-[44ch] text-base leading-relaxed text-muted-foreground">
            Tell Thrive your profile, goal and activity level, and it calculates
            a daily calorie target and macro split from your latest weigh-in (or
            starting weight). Every meal you log is measured against the same
            numbers.
          </p>
          <ul className="mt-5 space-y-2.5 text-sm text-muted-foreground">
            <li>
              Change your goal or log a new weight and targets recalculate —
              your meal log stays.
            </li>
            <li>The daily balance updates after every meal.</li>
          </ul>

          <Image
            src="/mascot/thinking.webp"
            alt=""
            width={502}
            height={720}
            sizes="(max-width: 1024px) 140px, 176px"
            loading="eager"
            className="mt-8 h-auto w-[132px] sm:w-[164px]"
          />
        </Reveal>

        <Reveal className="lg:col-span-7" delay={0.08}>
          <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Example daily targets
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {goal.note}
                </p>
              </div>
              <span className="rounded-full border border-border/70 px-2.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                Example
              </span>
            </div>

            <div
              role="group"
              aria-label="Choose a goal"
              className="mt-5 inline-flex w-full flex-wrap gap-1 rounded-full bg-muted p-1 sm:w-auto"
            >
              {goals.map((item) => {
                const active = item.id === goalId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setGoalId(item.id)}
                    className={cn(
                      "relative flex-1 whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 sm:flex-none",
                      active
                        ? "text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {active ? (
                      <motion.span
                        layoutId="target-goal-pill"
                        className="absolute inset-0 rounded-full bg-primary shadow-sm"
                        transition={
                          reduce
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 420, damping: 34 }
                        }
                      />
                    ) : null}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-7 flex items-end justify-between gap-4 border-t border-border/60 pt-6">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Calories
                </p>
                <motion.p
                  key={goal.id}
                  initial={reduce ? false : { opacity: 0.35, y: 5 }}
                  animate={reduce ? undefined : { opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-1 font-heading text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl"
                >
                  {goal.calories.toLocaleString()}
                  <span className="ml-1.5 font-sans text-sm font-medium text-muted-foreground">
                    kcal / day
                  </span>
                </motion.p>
              </div>
              <p className="hidden text-right text-xs leading-relaxed text-muted-foreground sm:block">
                Split across meals
                <br />
                and snacks
              </p>
            </div>

            <div className="mt-6 space-y-4">
              {macros.map((macro, index) => {
                const share = Math.round((macro.kcal / goal.calories) * 100);
                return (
                  <div key={macro.label}>
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="font-medium">{macro.label}</span>
                      <span className="text-muted-foreground">
                        <span className="font-semibold text-foreground tabular-nums">
                          {macro.grams} g
                        </span>{" "}
                        · {share}% of calories
                      </span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none"
                        style={{
                          width: `${share}%`,
                          background: macroColors[index],
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
