"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { Check, Clock3, Dumbbell, Repeat2 } from "lucide-react";

import Reveal from "@/components/landing/Reveal";
import { STARTER_PLAN_TEMPLATES } from "@/lib/exercisePlanTemplates";
import { cn } from "@/lib/utils";

const plans = STARTER_PLAN_TEMPLATES.slice(0, 6);

function exerciseMeta(item: (typeof plans)[number]["items"][number]) {
  if (item.sets && item.reps) return `${item.sets} × ${item.reps}`;
  if (item.durationMinutes) return `${item.durationMinutes} min`;
  return item.category;
}

export default function TrainingSection() {
  const [selectedId, setSelectedId] = useState(plans[0].id);
  const reduce = useReducedMotion();
  const selected = plans.find((plan) => plan.id === selectedId) ?? plans[0];
  const session = selected.items
    .filter((item) => item.dayOfWeek === 0)
    .slice(0, 4);

  return (
    <section
      id="training"
      className="scroll-mt-20 border-y border-border/60 bg-muted/25 py-16 sm:py-20 lg:py-24"
      aria-labelledby="training-title"
    >
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <Reveal className="lg:col-span-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Training
          </p>
          <h2
            id="training-title"
            className="mt-2 max-w-[16ch] font-heading text-3xl font-semibold tracking-[-0.02em] sm:text-4xl"
          >
            A plan you&apos;ll actually follow.
          </h2>
          <p className="mt-3 max-w-[46ch] text-base leading-relaxed text-muted-foreground">
            Six starter plans cover strength, cardio, flexibility and
            high-intensity work. Pick one, edit it to fit, or build your own.
          </p>

          <ul className="mt-5 space-y-2.5">
            {[
              "Starter plans are editable, and you can switch any time.",
              "Every starter exercise lists sets and reps or duration, plus estimated calories.",
              "Tick off sessions by date — each day keeps its own completion history.",
            ].map((line) => (
              <li
                key={line}
                className="flex items-start gap-2.5 text-sm text-muted-foreground"
              >
                <Check
                  className="mt-0.5 size-4 shrink-0 text-primary dark:text-orange-400"
                  strokeWidth={2.5}
                  aria-hidden="true"
                />
                {line}
              </li>
            ))}
          </ul>

          <Image
            src="/mascot/jogging.webp"
            alt=""
            width={664}
            height={720}
            sizes="(max-width: 1024px) 160px, 200px"
            loading="eager"
            className="mt-8 h-auto w-[150px] sm:w-[176px]"
          />
        </Reveal>

        <Reveal className="lg:col-span-7" delay={0.08}>
          <div className="grid gap-4 sm:grid-cols-[minmax(0,218px)_minmax(0,1fr)]">
            <div
              role="group"
              aria-label="Starter plans"
              className="flex flex-col gap-1.5"
            >
              {plans.map((plan) => {
                const active = plan.id === selectedId;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedId(plan.id)}
                    className={cn(
                      "rounded-xl border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                      active
                        ? "border-primary/35 bg-primary/10"
                        : "border-border/60 bg-card hover:border-border hover:bg-card/80",
                    )}
                  >
                    <span
                      className={cn(
                        "block font-heading text-[13px] font-semibold leading-tight tracking-tight",
                        active && "text-primary dark:text-orange-400",
                      )}
                    >
                      {plan.name}
                    </span>
                    <span className="mt-1 block text-[11px] text-muted-foreground">
                      {plan.focus} · {plan.durationMinutes} min
                    </span>
                  </button>
                );
              })}
            </div>

            <motion.div
              key={selected.id}
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={reduce ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col rounded-2xl border border-border/70 bg-card p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-heading text-xl font-semibold tracking-tight">
                    {selected.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {selected.description}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary dark:text-orange-400">
                  {selected.focus}
                </span>
              </div>

              <dl className="mt-5 grid grid-cols-2 gap-2 border-t border-border/60 pt-4 text-sm">
                <div className="flex items-center gap-2">
                  <Dumbbell
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
                      Level
                    </dt>
                    <dd className="text-[13px] font-medium">
                      {selected.difficulty}
                    </dd>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Clock3
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
                      Session
                    </dt>
                    <dd className="text-[13px] font-medium">
                      {selected.durationMinutes} min
                    </dd>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Repeat2
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
                      Per week
                    </dt>
                    <dd className="text-[13px] font-medium">
                      {selected.frequencyPerWeek} sessions
                    </dd>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Check
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
                      Format
                    </dt>
                    <dd className="text-[13px] font-medium">Day by day</dd>
                  </div>
                </div>
              </dl>

              <div className="mt-5 border-t border-border/60 pt-4">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Day 1 · sample session
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {session.length} exercises
                  </p>
                </div>
                <ul className="mt-2 divide-y divide-border/50">
                  {session.map((item) => (
                    <li
                      key={`${item.dayOfWeek}-${item.order}-${item.name}`}
                      className="flex items-center gap-3 py-2.5"
                    >
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-border bg-background text-muted-foreground">
                        <Check className="size-3.5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium">
                          {item.name}
                        </span>
                        <span className="block text-[11px] text-muted-foreground">
                          {exerciseMeta(item)}
                          {item.muscleGroup ? ` · ${item.muscleGroup}` : ""}
                        </span>
                      </span>
                      {item.calories ? (
                        <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                          {item.calories} kcal
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
