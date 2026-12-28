import Image from "next/image";
import Link from "next/link";

import CheckInsSection from "@/components/landing/CheckInsSection";
import FaqSection from "@/components/landing/FaqSection";
import FinalCta from "@/components/landing/FinalCta";
import HeroActions from "@/components/landing/HeroActions";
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
    <div
      data-skeleton-root="landing"
      className="landing min-h-screen overflow-x-clip bg-background text-foreground"
    >
      <LandingNav />

      <main id="main">
        {/* ── Hero ─────────────────────────────────────── */}
        <section aria-labelledby="hero-title">
          <div className="mx-auto grid w-full max-w-6xl items-center gap-6 px-5 pb-12 pt-6 sm:gap-10 sm:px-6 sm:pb-16 sm:pt-12 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-12 lg:gap-8 lg:px-8 lg:py-12">
            <div className="lg:col-span-6">
              <h1
                id="hero-title"
                className="max-w-[16ch] text-balance font-heading text-[2.05rem] font-semibold leading-[1.03] tracking-[-0.03em] sm:text-5xl lg:text-[3.35rem]"
              >
                Say what you ate. See the whole day add up.
              </h1>
              <p className="mt-3 max-w-[46ch] text-pretty text-[15px] leading-relaxed text-muted-foreground sm:mt-5 sm:text-[1.05rem]">
                Describe a meal in a sentence — typed or by voice. Thrive turns
                it into calories, macros and an editable receipt, then keeps
                your meals and training on track.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 sm:mt-7 sm:gap-x-5 sm:gap-y-3">
                <HeroActions />
              </div>

              <div className="mt-5 grid max-w-md grid-cols-3 gap-3 border-t border-border pt-4 sm:mt-10 sm:gap-4 sm:pt-5">
                {heroFacts.map((fact) => (
                  <div key={fact.value}>
                    <p className="font-heading text-sm font-semibold tracking-tight sm:text-xl">
                      {fact.value}
                    </p>
                    <p className="mt-0.5 text-[10px] leading-snug text-muted-foreground sm:text-xs">
                      {fact.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lp-enter-card relative lg:col-span-6">
              <Image
                src="/mascot/plan.webp"
                alt=""
                width={673}
                height={720}
                priority
                sizes="(max-width: 640px) 80px, (max-width: 1024px) 128px, 144px"
                className="pointer-events-none absolute left-3 top-0 z-10 h-auto w-20 drop-shadow-sm sm:left-4 sm:w-32 lg:w-36"
              />
              <div className="pt-[72px] sm:pt-[128px] lg:pt-[152px]">
                <WindowFrame crumb="Dashboard" className="h-auto">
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
        <CheckInsSection />
        <FaqSection />
        <FinalCta />
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto w-full max-w-6xl px-5 py-6 sm:px-6 sm:py-7 lg:px-8">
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
