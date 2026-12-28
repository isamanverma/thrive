import { Bell, Mail, Scale, SlidersHorizontal } from "lucide-react";

import Reveal from "@/components/landing/Reveal";

const checkIns = [
  {
    when: "Mon morning",
    title: "Weekly recap",
    body: "Meals logged, average calories, active days, workouts and weight change from the week before.",
    icon: Mail,
  },
  {
    when: "Around 7pm",
    title: "Evening nudge",
    body: "Only when nothing is marked eaten yet. If a meal is planned, it names it.",
    icon: Bell,
  },
  {
    when: "Sun morning",
    title: "Weigh-in check",
    body: "Only when there has been no weigh-in for 7 days.",
    icon: Scale,
  },
] as const;

export default function CheckInsSection() {
  return (
    <section
      id="reminders"
      className="py-14 sm:py-16 lg:py-20"
      aria-labelledby="checkins-title"
    >
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <Reveal className="lg:col-span-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Check-ins
          </p>
          <h2
            id="checkins-title"
            className="mt-2 max-w-[14ch] text-balance font-heading text-[1.9rem] font-semibold leading-[1.08] tracking-[-0.02em] sm:text-4xl"
          >
            A rhythm, not a nag.
          </h2>
          <p className="mt-3 max-w-[46ch] text-[15px] leading-relaxed text-muted-foreground sm:text-base">
            In-app notifications mark milestones and reminders. Optional emails
            send a Monday recap, an evening meal nudge and a weekly weigh-in
            check — timed to your timezone. Toggle emails in Settings.
          </p>
        </Reveal>

        <Reveal className="lg:col-span-7" delay={0.08}>
          <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:p-6">
            <ol className="relative space-y-0">
              {checkIns.map((item, index) => {
                const Icon = item.icon;
                const isLast = index === checkIns.length - 1;
                return (
                  <li key={item.title} className="relative flex gap-4 pb-5 last:pb-0">
                    <div className="flex flex-col items-center">
                      <span className="relative z-10 flex size-9 shrink-0 items-center justify-center rounded-full border border-border/70 bg-background text-primary dark:text-orange-400">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      {!isLast ? (
                        <span
                          aria-hidden="true"
                          className="mt-1 w-px flex-1 bg-border/70"
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1 pt-0.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                        <h3 className="font-heading text-[15px] font-semibold tracking-tight">
                          {item.title}
                        </h3>
                        <span className="text-[11px] font-medium tabular-nums text-muted-foreground">
                          {item.when}
                        </span>
                      </div>
                      <p className="mt-1 max-w-[48ch] text-[13.5px] leading-relaxed text-muted-foreground">
                        {item.body}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>

            <div className="mt-5 flex items-start gap-3 rounded-xl bg-muted/45 px-3.5 py-3">
              <SlidersHorizontal
                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <p className="text-xs leading-relaxed text-muted-foreground">
                Control recap and reminder emails in Settings · timezone detected
                automatically · export all your data as JSON.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
