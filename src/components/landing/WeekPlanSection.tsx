"use client";

import { useState } from "react";

import Reveal from "@/components/landing/Reveal";
import { cn } from "@/lib/utils";

type Meal = { slot: string; name: string; kcal: number };
type Day = { short: string; date: number; meals: Meal[] };

const week: Day[] = [
  {
    short: "Mon",
    date: 21,
    meals: [
      { slot: "Breakfast", name: "Oats, banana & peanut butter", kcal: 420 },
      { slot: "Lunch", name: "Chicken quinoa bowl", kcal: 560 },
      { slot: "Dinner", name: "Tomato lentil pasta", kcal: 620 },
      { slot: "Snack", name: "Greek yogurt & honey", kcal: 180 },
    ],
  },
  {
    short: "Tue",
    date: 22,
    meals: [
      { slot: "Breakfast", name: "Spinach & feta scramble", kcal: 390 },
      { slot: "Lunch", name: "Turkey avocado wrap", kcal: 520 },
      { slot: "Dinner", name: "Ginger salmon & rice", kcal: 640 },
      { slot: "Snack", name: "Orange & pistachios", kcal: 200 },
    ],
  },
  {
    short: "Wed",
    date: 23,
    meals: [
      { slot: "Breakfast", name: "Overnight chia oats", kcal: 370 },
      { slot: "Lunch", name: "Chickpea salad bowl", kcal: 510 },
      { slot: "Dinner", name: "Beef & broccoli stir-fry", kcal: 650 },
      { slot: "Snack", name: "Cottage cheese & pear", kcal: 190 },
    ],
  },
  {
    short: "Thu",
    date: 24,
    meals: [
      { slot: "Breakfast", name: "Berry protein smoothie", kcal: 360 },
      { slot: "Lunch", name: "Lentil soup & sourdough", kcal: 480 },
      { slot: "Dinner", name: "Roasted veg & tofu tray", kcal: 520 },
      { slot: "Snack", name: "Dark chocolate & walnuts", kcal: 210 },
    ],
  },
  {
    short: "Fri",
    date: 25,
    meals: [
      { slot: "Breakfast", name: "Banana oat pancakes", kcal: 450 },
      { slot: "Lunch", name: "Halloumi & couscous salad", kcal: 540 },
      { slot: "Dinner", name: "Pesto shrimp pasta", kcal: 660 },
      { slot: "Snack", name: "Yogurt with berries", kcal: 170 },
    ],
  },
  {
    short: "Sat",
    date: 26,
    meals: [
      { slot: "Breakfast", name: "Eggs on toast & flat white", kcal: 540 },
      { slot: "Lunch", name: "Chicken grain bowl", kcal: 560 },
      { slot: "Dinner", name: "Salmon, potatoes & greens", kcal: 820 },
      { slot: "Snack", name: "Apple & almonds", kcal: 180 },
    ],
  },
  {
    short: "Sun",
    date: 27,
    meals: [
      { slot: "Breakfast", name: "Veggie omelette & toast", kcal: 430 },
      { slot: "Lunch", name: "Roast chicken salad", kcal: 520 },
      { slot: "Dinner", name: "Chickpea curry & rice", kcal: 600 },
      { slot: "Snack", name: "Fruit & nut mix", kcal: 190 },
    ],
  },
];

const TODAY_INDEX = 5;
const dayTotal = (day: Day) =>
  day.meals.reduce((sum, meal) => sum + meal.kcal, 0);
const format = (value: number) => value.toLocaleString("en-US");
const average = Math.round(
  week.reduce((sum, day) => sum + dayTotal(day), 0) / week.length,
);

export default function WeekPlanSection() {
  const [selected, setSelected] = useState(TODAY_INDEX);
  const activeDay = week[selected];

  return (
    <section
      id="plan"
      className="py-14 sm:py-20 lg:py-24"
      aria-labelledby="plan-title"
    >
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Meal plans
            </p>
            <h2
              id="plan-title"
              className="mt-2 max-w-[18ch] text-balance font-heading text-[1.9rem] font-semibold leading-[1.08] tracking-[-0.02em] sm:text-4xl"
            >
              The week, planned before Monday.
            </h2>
          </div>
          <p className="mt-1 max-w-[44ch] text-[15px] leading-relaxed text-muted-foreground">
            Every day holds breakfast, lunch, snack and dinner. Plan the week
            ahead, then mark meals eaten as they happen — drag a card to another
            day or slot, duplicate it, and totals follow. Planned calories stay
            separate from eaten totals.
          </p>
        </Reveal>

        <Reveal className="mt-8" delay={0.08}>
          <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 border-b border-border/60 px-4 py-3.5 sm:px-5">
              <p className="font-heading text-sm font-semibold tracking-tight">
                Week of 21–27 December
              </p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted-foreground">
                <span>
                  <strong className="font-semibold text-foreground tabular-nums">
                    {format(average)}
                  </strong>{" "}
                  kcal daily average
                </span>
                <span>
                  <strong className="font-semibold text-foreground">28</strong>{" "}
                  meals planned
                </span>
              </div>
            </div>

            {/* Desktop week grid */}
            <div className="hidden lg:grid lg:grid-cols-7">
              {week.map((day, index) => (
                <div
                  key={day.short}
                  className={cn(
                    "flex min-w-0 flex-col px-3 pb-3 pt-3.5",
                    index < week.length - 1 && "border-r border-border/50",
                    index === TODAY_INDEX && "bg-primary/[0.035]",
                  )}
                >
                  <div className="flex items-baseline justify-between gap-2 px-0.5">
                    <span
                      className={cn(
                        "font-heading text-[13px] font-semibold",
                        index === TODAY_INDEX && "text-primary dark:text-orange-400",
                      )}
                    >
                      {day.short}
                    </span>
                    <span className="text-[11px] tabular-nums text-muted-foreground">
                      {day.date}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-1 flex-col">
                    {day.meals.map((meal) => (
                      <div
                        key={meal.slot}
                        className="border-t border-border/45 py-2.5 first:border-t-0 first:pt-1.5"
                      >
                        <span className="block text-[9.5px] font-semibold uppercase leading-tight tracking-[0.1em] text-muted-foreground">
                          {meal.slot}
                        </span>
                        <span className="mt-0.5 block text-[12px] font-medium leading-snug">
                          {meal.name}
                        </span>
                        <span className="mt-0.5 block text-[10.5px] tabular-nums text-muted-foreground">
                          {meal.kcal} kcal
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-auto border-t border-border/70 pt-2.5 text-[11px] font-semibold tabular-nums">
                    {format(dayTotal(day))} kcal
                  </div>
                </div>
              ))}
            </div>

            {/* Phone / tablet day picker */}
            <div className="p-3 lg:hidden">
              <div
                role="group"
                aria-label="Choose a day"
                className="grid grid-cols-7 gap-1"
              >
                {week.map((day, index) => (
                  <button
                    key={day.short}
                    type="button"
                    aria-pressed={index === selected}
                    onClick={() => setSelected(index)}
                    className={cn(
                      "flex h-12 min-w-0 flex-col items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                      index === selected
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    <span
                      className={cn(
                        "text-[10px] font-semibold uppercase leading-none tracking-[0.08em]",
                        index === selected
                          ? "text-primary-foreground/80"
                          : "text-muted-foreground",
                      )}
                    >
                      {day.short}
                    </span>
                    <span className="mt-1 text-[13px] font-semibold leading-none tabular-nums">
                      {day.date}
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-3 rounded-2xl border border-border/70 p-4">
                {activeDay.meals.map((meal) => (
                  <div
                    key={meal.slot}
                    className="flex items-baseline gap-3 border-b border-border/50 py-2.5 last:border-b-0"
                  >
                    <span className="w-[62px] shrink-0 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                      {meal.slot}
                    </span>
                    <span className="flex-1 text-[13.5px] font-medium leading-snug">
                      {meal.name}
                    </span>
                    <span className="shrink-0 text-[11.5px] tabular-nums text-muted-foreground">
                      {meal.kcal} kcal
                    </span>
                  </div>
                ))}
                <p className="mt-1 border-t border-border/70 pt-3 text-xs font-semibold tabular-nums">
                  {format(dayTotal(activeDay))} kcal on {activeDay.short}{" "}
                  {activeDay.date}
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        <p className="mt-4 text-xs text-muted-foreground">
          Example week · 28 meals across 7 days
        </p>
      </div>
    </section>
  );
}
