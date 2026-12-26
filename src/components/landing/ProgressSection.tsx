"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Flame, Layers, TrendingUp } from "lucide-react";

import Reveal from "@/components/landing/Reveal";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const mealValues = [100, 86, 100, 71, 95, 78, 100];
const exerciseValues = [80, 20, 60, 90, 50, 0, 70];

const W = 560;
const H = 230;
const PAD_X = 34;
const TOP = 18;
const BOTTOM = 196;

const xAt = (index: number) => PAD_X + (index * (W - PAD_X * 2)) / 6;
const yAt = (value: number) =>
  TOP + ((100 - value) / 100) * (BOTTOM - TOP);

function smoothPath(values: number[]) {
  let d = `M ${xAt(0)} ${yAt(values[0])}`;
  for (let index = 1; index < values.length; index += 1) {
    const x0 = xAt(index - 1);
    const y0 = yAt(values[index - 1]);
    const x1 = xAt(index);
    const y1 = yAt(values[index]);
    const mid = (x0 + x1) / 2;
    d += ` C ${mid} ${y0}, ${mid} ${y1}, ${x1} ${y1}`;
  }
  return d;
}

const mealPath = smoothPath(mealValues);
const exercisePath = smoothPath(exerciseValues);

const stats = [
  { icon: Layers, value: "26 / 28", label: "meals logged" },
  { icon: TrendingUp, value: "4 / 5", label: "sessions completed" },
  { icon: Flame, value: "1,850", label: "average kcal a day" },
];

export default function ProgressSection() {
  const chartRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [stillCapture, setStillCapture] = useState(false);
  const { scrollYProgress } = useScroll({
    target: chartRef,
    offset: ["start 82%", "center 42%"],
  });
  const draw = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const pathProgress = reduce || stillCapture ? 1 : draw;

  useEffect(() => {
    if (
      /HeadlessChrome/i.test(navigator.userAgent) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const id = window.setTimeout(() => setStillCapture(true), 0);
      return () => window.clearTimeout(id);
    }
  }, []);

  return (
    <section
      id="progress"
      className="scroll-mt-20 border-y border-border/60 bg-muted/25 py-16 sm:py-20 lg:py-24"
      aria-labelledby="progress-title"
    >
      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-5 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <Reveal className="lg:col-span-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Progress
          </p>
          <h2
            id="progress-title"
            className="mt-2 max-w-[15ch] font-heading text-3xl font-semibold tracking-[-0.02em] sm:text-4xl"
          >
            See the week you actually had.
          </h2>
          <p className="mt-3 max-w-[44ch] text-base leading-relaxed text-muted-foreground">
            Meals completed, sessions done and daily calories sit on one chart.
            See what held through the week and where to adjust.
          </p>
        </Reveal>

        <Reveal className="lg:col-span-7" delay={0.08}>
          <div
            ref={chartRef}
            className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Example week
                </p>
                <h3 className="mt-0.5 font-heading text-lg font-semibold tracking-tight">
                  Weekly progress
                </h3>
              </div>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-primary" />
                  Meals
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-[var(--chart-2)]" />
                  Exercise
                </span>
              </div>
            </div>

            <div className="mt-4">
              <svg
                viewBox={`0 0 ${W} ${H}`}
                className="w-full"
                role="img"
                aria-label="Weekly progress chart: meals stay between 71 and 100 percent, exercise varies from 0 to 90 percent across the week."
              >
                {[0, 33, 66, 100].map((value) => (
                  <line
                    key={value}
                    x1={PAD_X}
                    x2={W - PAD_X}
                    y1={yAt(value)}
                    y2={yAt(value)}
                    stroke="var(--border)"
                    strokeDasharray="3 5"
                  />
                ))}

                <motion.path
                  d={mealPath}
                  fill="none"
                  stroke="var(--primary)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  pathLength={1}
                  style={{ pathLength: pathProgress }}
                />
                <motion.path
                  d={exercisePath}
                  fill="none"
                  stroke="var(--chart-2)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  pathLength={1}
                  style={{ pathLength: pathProgress }}
                />

                {mealValues.map((value, index) => (
                  <motion.circle
                    key={`meal-${days[index]}`}
                    cx={xAt(index)}
                    cy={yAt(value)}
                    r="3.5"
                    fill="var(--card)"
                    stroke="var(--primary)"
                    strokeWidth="2.5"
                    style={{ opacity: pathProgress }}
                  />
                ))}
                {exerciseValues.map((value, index) => (
                  <motion.circle
                    key={`exercise-${days[index]}`}
                    cx={xAt(index)}
                    cy={yAt(value)}
                    r="3.5"
                    fill="var(--card)"
                    stroke="var(--chart-2)"
                    strokeWidth="2.5"
                    style={{ opacity: pathProgress }}
                  />
                ))}

                {days.map((day, index) => (
                  <text
                    key={day}
                    x={xAt(index)}
                    y={H - 8}
                    textAnchor="middle"
                    fontSize="11"
                    fill="var(--muted-foreground)"
                  >
                    {day}
                  </text>
                ))}
              </svg>
            </div>

            <div className="mt-4 grid gap-2 border-t border-border/60 pt-4 sm:grid-cols-3">
              {stats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="flex items-center gap-3 rounded-xl bg-muted/45 px-3 py-2.5"
                  >
                    <Icon
                      className="size-4 shrink-0 text-primary dark:text-orange-400"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-heading text-base font-semibold leading-tight tracking-tight tabular-nums">
                        {stat.value}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {stat.label}
                      </p>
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
