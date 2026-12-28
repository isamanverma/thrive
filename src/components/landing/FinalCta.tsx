"use client";

import Image from "next/image";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { ArrowRight } from "lucide-react";

import Reveal from "@/components/landing/Reveal";
import { Button } from "@/components/ui/button";

export default function FinalCta() {
  const { isLoaded, isSignedIn } = useUser();
  const signedIn = isLoaded && isSignedIn;

  return (
    <section
      id="start"
      className="px-5 pb-14 pt-0 sm:px-6 sm:pb-20 lg:px-8 lg:pb-24"
      aria-labelledby="start-title"
    >
      <Reveal className="mx-auto w-full max-w-6xl">
        <div className="grid items-center gap-5 overflow-hidden rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:gap-8 sm:p-8 lg:grid-cols-12 lg:gap-6 lg:p-12">
          <div className="lg:col-span-8">
            <div className="flex items-start justify-between gap-4">
              <h2
                id="start-title"
                className="max-w-[14ch] text-balance font-heading text-[1.9rem] font-semibold leading-[1.08] tracking-[-0.025em] sm:text-4xl"
              >
                {signedIn
                  ? "Your day is ready."
                  : "Start with your next meal."}
              </h2>
              <div className="relative flex size-20 shrink-0 items-center justify-center rounded-full bg-primary/10 lg:hidden">
                <Image
                  src="/mascot/thumbs-up.webp"
                  alt=""
                  width={656}
                  height={720}
                  sizes="72px"
                  loading="lazy"
                  className="h-auto w-[84%]"
                />
              </div>
            </div>
            <p className="mt-3 max-w-[48ch] text-[15px] leading-relaxed text-muted-foreground sm:text-base">
              {signedIn
                ? "Pick up where you left off — your meals, plans and progress are in your dashboard."
                : "One sentence is enough to log it. Your daily target, weekly meal board and training plan live in the same place."}
            </p>
            <div className="mt-5 flex flex-col items-stretch gap-2.5 sm:mt-6 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5 sm:gap-y-3">
              {signedIn ? (
                <Button
                  asChild
                  size="lg"
                  className="h-12 w-full rounded-full px-6 text-sm font-semibold sm:h-11 sm:w-auto"
                >
                  <Link href="/dashboard">
                    Open dashboard
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              ) : (
                <>
                  <Button
                    asChild
                    size="lg"
                    className="h-12 w-full rounded-full px-6 text-sm font-semibold sm:h-11 sm:w-auto"
                  >
                    <Link href="/sign-up">
                      Start free
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </Button>
                  <Link
                    href="/sign-in"
                    className="inline-flex min-h-11 items-center justify-center text-sm font-medium text-foreground underline-offset-4 hover:underline sm:justify-start"
                  >
                    Sign in instead
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="hidden justify-center lg:col-span-4 lg:flex lg:justify-end">
            <div className="relative flex aspect-square w-40 items-center justify-center rounded-full bg-primary/10 sm:w-52">
              <Image
                src="/mascot/thumbs-up.webp"
                alt=""
                width={656}
                height={720}
                sizes="200px"
                loading="lazy"
                className="h-auto w-[84%]"
              />
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
