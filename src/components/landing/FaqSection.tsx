import { ChevronDown } from "lucide-react";

import Reveal from "@/components/landing/Reveal";

const faqs = [
  {
    question: "Do I have to weigh my food?",
    answer:
      "No. Describe the meal in a sentence — type it or use your browser's voice input. Thrive estimates the calories and macros, asks a few food-specific questions with calorie differences, and saves the ingredients with the entry. You can edit the ingredients, assumptions or title in the meal composer before saving.",
  },
  {
    question: "Can I change a meal after logging it?",
    answer:
      "Yes. Edit or delete it, move it to another day or slot on the weekly board, or mark a planned meal as eaten when the time comes. The daily balance and macro totals follow the change.",
  },
  {
    question: "Where do workout plans come from?",
    answer:
      "Start with a template such as Full Body Strength, Morning Cardio Blast or Yoga Flow, or build your own plan and choose which days you train. Tick off sessions by date — each day keeps its own completion history.",
  },
  {
    question: "Does Thrive work on my phone?",
    answer:
      "Yes. Thrive runs in the browser and the layout adapts to phone, tablet and desktop — including the meal composer, weekly meal board and calorie receipt.",
  },
  {
    question: "Can Thrive remind me to log?",
    answer:
      "Yes. In-app notifications cover milestones and reminders, and Settings lets you turn the weekly recap email, evening meal reminder and weekly weigh-in nudge on or off.",
  },
  {
    question: "Can I export my data?",
    answer:
      "Yes. Settings has a JSON export with your profile, meals, exercise plans, progress, notifications and email preferences.",
  },
];

export default function FaqSection() {
  return (
    <section
      id="faq"
      className="py-14 sm:py-20 lg:py-24"
      aria-labelledby="faq-title"
    >
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <Reveal className="lg:col-span-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            FAQ
          </p>
          <h2
            id="faq-title"
            className="mt-2 max-w-[12ch] text-balance font-heading text-[1.9rem] font-semibold leading-[1.08] tracking-[-0.02em] sm:text-4xl"
          >
            Common questions.
          </h2>
        </Reveal>

        <Reveal className="space-y-2.5 lg:col-span-8" delay={0.06}>
          {faqs.map((faq) => (
            <details
              key={faq.question}
              name="landing-faq"
              className="faq-item rounded-2xl border border-border/70 bg-card transition-colors open:border-border"
            >
              <summary className="flex min-h-14 items-center justify-between gap-4 px-4 py-3.5 text-left text-[15px] font-medium sm:px-5">
                {faq.question}
                <ChevronDown
                  className="faq-chevron size-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              </summary>
              <p className="max-w-[62ch] px-4 pb-4 text-sm leading-relaxed text-muted-foreground sm:px-5 sm:pb-5">
                {faq.answer}
              </p>
            </details>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
