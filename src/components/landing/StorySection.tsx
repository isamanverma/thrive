"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import Reveal from "@/components/landing/Reveal";
import {
  ComposerPanel,
  TODAY_STATES,
  TodayPanel,
  WindowFrame,
} from "@/components/landing/Mocks";
import { shouldReduceMotion } from "@/lib/accessibilityPreferences";
import { cn } from "@/lib/utils";

const steps = [
  {
    id: "log-breakfast",
    label: "Breakfast",
    time: "08:10",
    title: "Breakfast starts with a sentence.",
    body: "Two eggs on toast and a flat white. Thrive asks how the toast was cooked, then fills in the ingredients, calories and macros.",
    link: null,
  },
  {
    id: "log-lunch",
    label: "Lunch",
    time: "13:05",
    title: "Lunch joins the same day.",
    body: "A chicken grain bowl adds 560 kcal. The daily balance drops and the remaining target stays in view.",
    link: null,
  },
  {
    id: "log-workout",
    label: "Snack",
    time: "18:30",
    title: "A session and a snack land too.",
    body: "Check off Full body strength and log apple and almonds. Meals and training share one screen, not two apps.",
    link: null,
  },
  {
    id: "close-day",
    label: "Dinner",
    time: "20:45",
    title: "Dinner closes at the target.",
    body: "Salmon, potatoes and greens bring the day to 2,100 kcal. The ring closes and every macro is counted.",
    link: { href: "#plan", label: "See how the week is planned" },
  },
] as const;

function StoryState({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div className="h-full">
        <WindowFrame crumb="Log meal">
          <ComposerPanel />
        </WindowFrame>
      </div>
    );
  }

  const data =
    index === 1
      ? TODAY_STATES.lunch
      : index === 2
        ? TODAY_STATES.snack
        : TODAY_STATES.full;

  return (
    <div className="h-full">
      <WindowFrame crumb="Dashboard">
        <TodayPanel data={data} />
      </WindowFrame>
    </div>
  );
}

export default function StorySection() {
  const [active, setActive] = useState(0);
  const activeStep = steps[active] ?? steps[0];
  const trackRef = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const media = window.matchMedia(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
    );
    let frame = 0;

    const update = () => {
      frame = 0;
      if (!media.matches || shouldReduceMotion()) return;

      const mid = window.innerHeight * 0.5;
      let best = 0;
      let bestDistance = Number.POSITIVE_INFINITY;
      const centers: number[] = [];

      stepRefs.current.forEach((element, index) => {
        if (!element) return;
        const rect = element.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        centers.push(center);
        const distance = Math.abs(center - mid);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = index;
        }
      });

      setActive((previous) => (previous === best ? previous : best));

      if (trackRef.current && centers.length > 1) {
        const first = centers[0];
        const last = centers[centers.length - 1];
        const progress =
          last > first
            ? Math.min(1, Math.max(0, (mid - first) / (last - first)))
            : 0;
        trackRef.current.style.setProperty(
          "--story-progress",
          progress.toFixed(3),
        );
      }
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    media.addEventListener("change", onScroll);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      media.removeEventListener("change", onScroll);
    };
  }, []);

  return (
    <section
      id="story"
      className="border-y border-border/60 bg-muted/25"
      aria-labelledby="story-title"
    >
      <div className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
        <Reveal className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Example day
          </p>
          <h2
            id="story-title"
            className="mt-2 text-balance font-heading text-[1.9rem] font-semibold leading-[1.08] tracking-[-0.02em] sm:text-4xl"
          >
            A day that adds up.
          </h2>
          <p className="mt-3 max-w-[52ch] text-[15px] leading-relaxed text-muted-foreground sm:text-base">
            Follow one example day as it fills in. Every meal updates the same
            daily balance, right beside your training.
          </p>
        </Reveal>

        {/* Phone / tablet story: one time rail + one live stage. */}
        <div className="mt-6 lg:hidden">
          <div
            role="group"
            aria-label="Example day timeline"
            className="grid grid-cols-4 gap-1.5 rounded-2xl border border-border/70 bg-background/75 p-1.5"
          >
            {steps.map((step, index) => {
              const isActive = index === active;
              return (
                <button
                  key={step.id}
                  type="button"
                  aria-pressed={isActive}
                  aria-controls="story-mobile-panel"
                  onClick={() => setActive(index)}
                  className={cn(
                    "flex min-h-12 flex-col items-center justify-center rounded-xl px-1 py-2 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
                  )}
                >
                  <span className="text-[11px] font-semibold leading-tight">
                    {step.label}
                  </span>
                  <span
                    className={cn(
                      "mt-0.5 text-[9.5px] font-medium tabular-nums",
                      isActive
                        ? "text-primary-foreground/85"
                        : "text-muted-foreground/80",
                    )}
                  >
                    {step.time}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4" aria-live="polite">
            <p className="text-xs font-semibold tabular-nums tracking-[0.08em] text-primary dark:text-orange-400">
              {activeStep.time} · {activeStep.label}
            </p>
            <h3 className="mt-1.5 text-balance font-heading text-xl font-semibold leading-tight tracking-[-0.02em] sm:text-2xl">
              {activeStep.title}
            </h3>
            <p className="mt-2 max-w-[44ch] text-[15px] leading-relaxed text-muted-foreground">
              {activeStep.body}
            </p>
            {activeStep.link ? (
              <Link
                href={activeStep.link.href}
                className="mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-full text-sm font-medium text-primary underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 dark:text-orange-400"
              >
                {activeStep.link.label}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            ) : null}
          </div>

          <div
            id="story-mobile-panel"
            className="mt-4 grid overflow-hidden rounded-2xl border border-border/70 bg-card p-2.5 shadow-sm sm:p-3"
          >
            {steps.map((step, index) => (
              <div
                key={step.id}
                aria-hidden={index !== active}
                className={cn(
                  "col-start-1 row-start-1 transition-opacity duration-300 motion-reduce:transition-none",
                  index === active
                    ? "opacity-100"
                    : "pointer-events-none invisible opacity-0",
                )}
              >
                <StoryState index={index} />
              </div>
            ))}
          </div>
        </div>

        <div
          ref={trackRef}
          className="story-track mt-10 hidden gap-10 lg:mt-14 lg:grid lg:grid-cols-12 lg:gap-8"
        >
          <div className="story-steps lg:col-span-5">
            {steps.map((step, index) => (
              <article
                key={step.id}
                ref={(element) => {
                  stepRefs.current[index] = element;
                }}
                className={cn(
                  "story-step flex flex-col justify-center py-10 lg:py-0",
                  active === index && "is-active",
                )}
              >
                <p className="text-xs font-semibold tabular-nums tracking-[0.08em] text-primary dark:text-orange-400">
                  {step.time}
                </p>
                <h3 className="mt-2 max-w-[15ch] font-heading text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
                  {step.title}
                </h3>
                <p className="mt-3 max-w-[42ch] text-[15px] leading-relaxed text-muted-foreground">
                  {step.body}
                </p>
                {step.link ? (
                  <Link
                    href={step.link.href}
                    className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full text-sm font-medium text-primary underline-offset-4 dark:text-orange-400 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
                  >
                    {step.link.label}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                ) : null}

                <div className="story-inline mt-6">
                  <StoryState index={index} />
                </div>
              </article>
            ))}
          </div>

          <div className="story-desktop lg:col-span-7">
            <div className="sticky top-24">
              <div className="mb-3 h-0.5 w-full overflow-hidden rounded-full bg-border">
                <div
                  className="h-full w-full origin-left scale-x-[var(--story-progress,_0)] rounded-full bg-primary transition-transform duration-150 ease-linear"
                  aria-hidden="true"
                />
              </div>

              <div className="story-stage">
                {steps.map((step, index) => (
                  <div
                    key={step.id}
                    className={cn(
                      "story-state",
                      active === index && "is-active",
                    )}
                  >
                    <StoryState index={index} />
                  </div>
                ))}
              </div>

              <div className="mt-3 flex items-center justify-between gap-2">
                {steps.map((step, index) => (
                  <span
                    key={step.id}
                    className={cn(
                      "text-[11px] font-medium tabular-nums transition-colors",
                      active === index
                        ? "font-semibold text-foreground"
                        : "text-muted-foreground",
                    )}
                  >
                    {step.time}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
