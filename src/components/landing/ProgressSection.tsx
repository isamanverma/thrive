"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Award, Flame, TrendingDown } from "lucide-react";

import Reveal from "@/components/landing/Reveal";
import { shouldReduceMotion } from "@/lib/accessibilityPreferences";

const weeks = ["Wk 1", "Wk 2", "Wk 3", "Wk 4", "Wk 5", "Wk 6", "Wk 7", "Wk 8"];
const weightValues = [74.2, 73.9, 74.1, 73.5, 73.1, 72.8, 72.5, 72.2];

const W = 560;
const H = 230;
const PAD_X = 34;
const TOP = 18;
const BOTTOM = 196;

const minWeight = Math.min(...weightValues);
const maxWeight = Math.max(...weightValues);
const weightPad = Math.max((maxWeight - minWeight) * 0.25, 0.4);
const yMin = minWeight - weightPad;
const yMax = maxWeight + weightPad;

const xAt = (index: number) =>
  PAD_X + (index * (W - PAD_X * 2)) / (weeks.length - 1);
const yAt = (value: number) =>
  TOP + ((yMax - value) / (yMax - yMin)) * (BOTTOM - TOP);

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

const weightPath = smoothPath(weightValues);
const gridValues = [yMax, (yMin + yMax) / 2, yMin];

const stats = [
  { icon: TrendingDown, value: "-2.0 kg", label: "weight change, 8 weeks" },
  { icon: Flame, value: "26 / 30", label: "active days" },
  { icon: Award, value: "2 of 3", label: "milestones earned" },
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
      /HeadlessChrome/i.test(navigator.userAgent) || shouldReduceMotion()
    ) {
      const id = window.setTimeout(() => setStillCapture(true), 0);
      return () => window.clearTimeout(id);
    }
  }, []);

  return (
    <section
      id="progress"
      className="border-y border-border/60 bg-muted/25 py-14 sm:py-20 lg:py-24"
      aria-labelledby="progress-title"
    >
      <div className="mx-auto grid w-full max-w-6xl items-center gap-8 px-5 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <Reveal className="lg:col-span-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Progress
          </p>
          <h2
            id="progress-title"
            className="mt-2 max-w-[15ch] text-balance font-heading text-[1.9rem] font-semibold leading-[1.08] tracking-[-0.02em] sm:text-4xl"
          >
            See the progress you actually made.
          </h2>
          <p className="mt-3 max-w-[44ch] text-[15px] leading-relaxed text-muted-foreground sm:text-base">
            Log your weight, meals and workouts, and Thrive turns them into an
            8-week weight trend, a 30-day consistency streak, workout adherence
            and milestones.
          </p>
        </Reveal>

        <Reveal className="lg:col-span-7" delay={0.08}>
          <div
            ref={chartRef}
            className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Example progress
                </p>
                <h3 className="mt-0.5 font-heading text-lg font-semibold tracking-tight">
                  Weight trend
                </h3>
              </div>
              <span className="inline-flex shrink-0 items-center rounded-full border border-border/70 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                Last 8 weeks
              </span>
            </div>

            <div className="mt-4">
              <svg
                viewBox={`0 0 ${W} ${H}`}
                className="w-full"
                role="img"
                aria-label="Example weight trend over 8 weeks, from 74.2 kilograms to 72.2 kilograms."
              >
                {gridValues.map((value, index) => (
                  <line
                    key={index}
                    x1={PAD_X}
                    x2={W - PAD_X}
                    y1={yAt(value)}
                    y2={yAt(value)}
                    stroke="var(--border)"
                    strokeDasharray="3 5"
                  />
                ))}

                <motion.path
                  d={weightPath}
                  fill="none"
                  stroke="var(--primary)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  pathLength={1}
                  style={{ pathLength: pathProgress }}
                />

                {weightValues.map((value, index) => (
                  <motion.circle
                    key={weeks[index]}
                    cx={xAt(index)}
                    cy={yAt(value)}
                    r="4"
                    fill="var(--card)"
                    stroke="var(--primary)"
                    strokeWidth="2.5"
                    vectorEffect="non-scaling-stroke"
                    style={{ opacity: pathProgress }}
                  />
                ))}

                {weeks.map((week, index) => (
                  <text
                    key={week}
                    x={xAt(index)}
                    y={H - 8}
                    textAnchor="middle"
                    className="lp-progress-axis"
                    fill="var(--muted-foreground)"
                  >
                    {week}
                  </text>
                ))}
              </svg>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-border/60 pt-4">
              {stats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="flex min-w-0 flex-col items-start gap-1.5 rounded-xl bg-muted/45 px-2.5 py-2.5 sm:flex-row sm:items-center sm:gap-3 sm:px-3"
                  >
                    <Icon
                      className="size-3.5 shrink-0 text-primary dark:text-orange-400 sm:size-4"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="font-heading text-[13px] font-semibold leading-tight tracking-tight tabular-nums sm:text-base">
                        {stat.value}
                      </p>
                      <p className="text-[10px] leading-tight text-muted-foreground sm:text-[11px]">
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
