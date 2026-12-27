import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import FaqSection from "@/components/landing/FaqSection";
import FinalCta from "@/components/landing/FinalCta";
import LandingNav from "@/components/landing/LandingNav";
import {
  TODAY_STATES,
  TodayPanel,
  WindowFrame,
} from "@/components/landing/Mocks";
import ProgressSection from "@/components/landing/ProgressSection";
import StorySection from "@/components/landing/StorySection";
import TargetsSection from "@/components/landing/TargetsSection";
import TrainingSection from "@/components/landing/TrainingSection";
import WeekPlanSection from "@/components/landing/WeekPlanSection";
import { Button } from "@/components/ui/button";
import "./landing.css";

const heroFacts = [
  { value: "7 days", label: "planned at once" },
  { value: "4 meals", label: "per day" },
  { value: "1 sentence", label: "logs a meal" },
] as const;

const footerLinks = [
  { href: "#story", label: "Story" },
  { href: "#plan", label: "Meal plans" },
  { href: "#training", label: "Training" },
  { href: "#progress", label: "Progress" },
] as const;

export default function LandingPage() {
  return (
    <div data-skeleton-root="landing" className="min-h-screen bg-background text-foreground">
      <LandingNav />

      <main id="main">
        {/* ── Hero ─────────────────────────────────────── */}
        <section aria-labelledby="hero-title">
          <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 pb-16 pt-10 sm:px-6 sm:pt-14 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-12 lg:gap-8 lg:px-8 lg:py-12">
            <div className="lg:col-span-6">
              <h1
                id="hero-title"
                className="lp-enter max-w-[15ch] font-heading text-[2.5rem] font-semibold leading-[1.02] tracking-[-0.03em] sm:text-5xl lg:text-[3.35rem]"
                style={{ "--d": "40ms" } as CSSProperties}
              >
                Your meals, workouts and daily target in one place.
              </h1>
              <p
                className="lp-enter mt-5 max-w-[48ch] text-[1.05rem] leading-relaxed text-muted-foreground"
                style={{ "--d": "140ms" } as CSSProperties}
              >
                Describe what you ate in a sentence — typed or by voice.
                Thrive turns it into calories and macros, asks food-specific
                questions when details matter, then keeps your meals and
                training on track all week.
              </p>

              <div
                className="lp-enter mt-7 flex flex-wrap items-center gap-x-5 gap-y-3"
                style={{ "--d": "220ms" } as CSSProperties}
              >
                <Button
                  asChild
                  size="lg"
                  className="h-11 rounded-full px-6 text-sm font-semibold"
                >
                  <Link href="/sign-up">
                    Start free
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
                <a
                  href="#story"
                  className="inline-flex min-h-11 items-center rounded-md text-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
                >
                  See how it works
                </a>
              </div>

              <div
                className="lp-enter mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-border pt-5"
                style={{ "--d": "300ms" } as CSSProperties}
              >
                {heroFacts.map((fact) => (
                  <div key={fact.value}>
                    <p className="font-heading text-xl font-semibold tracking-tight">
                      {fact.value}
                    </p>
                    <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
                      {fact.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div
              className="lp-enter-card relative lg:col-span-6"
              style={{ "--d": "120ms" } as CSSProperties}
            >
              <Image
                src="/mascot/plan.webp"
                alt=""
                width={673}
                height={720}
                priority
                sizes="(max-width: 640px) 112px, 144px"
                className="pointer-events-none absolute left-4 top-0 z-10 h-auto w-28 drop-shadow-sm sm:w-36"
              />
              <div className="pt-[122px] sm:pt-[152px]">
                <WindowFrame crumb="Dashboard" className="h-auto sm:h-[500px]">
                  <TodayPanel data={TODAY_STATES.snack} />
                </WindowFrame>
              </div>
            </div>
          </div>
        </section>

        <StorySection />
        <WeekPlanSection />
        <TrainingSection />
        <TargetsSection />
        <ProgressSection />
        <FaqSection />
        <FinalCta />
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto w-full max-w-6xl px-5 py-7 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <Link
              href="/"
              className="inline-flex w-fit items-center gap-2.5 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
              aria-label="Thrive home"
            >
              <Image
                src="/logo.png"
                alt=""
                width={36}
                height={36}
                className="size-8 rounded-lg object-cover"
              />
              <span className="font-heading text-base font-semibold tracking-tight">
                Thrive
              </span>
            </Link>

            <nav
              aria-label="Footer"
              className="flex flex-wrap items-center gap-x-5 gap-y-1"
            >
              {footerLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="inline-flex min-h-11 items-center text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {link.label}
                </a>
              ))}
              <Link
                href="/dashboard"
                className="inline-flex min-h-11 items-center text-sm font-medium text-foreground underline-offset-4 hover:underline"
              >
                Dashboard
              </Link>
            </nav>
          </div>

          <div className="mt-4 flex flex-col gap-1 border-t border-border/60 pt-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} Thrive</p>
            <p>Meals, workouts and progress in one account.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
