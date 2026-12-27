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
      className="scroll-mt-20 px-5 pb-16 pt-2 sm:px-6 sm:pb-20 lg:px-8 lg:pb-24"
      aria-labelledby="start-title"
    >
      <Reveal className="mx-auto w-full max-w-6xl">
        <div className="grid items-center gap-8 overflow-hidden rounded-2xl border border-border/70 bg-card p-7 shadow-sm sm:p-10 lg:grid-cols-12 lg:gap-6 lg:p-12">
          <div className="lg:col-span-8">
            <h2
              id="start-title"
              className="max-w-[14ch] font-heading text-3xl font-semibold tracking-[-0.025em] sm:text-4xl"
            >
              {signedIn
                ? "Your day is ready."
                : "Start with your next meal."}
            </h2>
            <p className="mt-3 max-w-[48ch] text-base leading-relaxed text-muted-foreground">
              {signedIn
                ? "Pick up where you left off — your meals, plans and progress are in your dashboard."
                : "One sentence is enough to log it. Your daily target, weekly meal board and training plan live in the same place."}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
              {!isLoaded ? null : signedIn ? (
                <Button
                  asChild
                  size="lg"
                  className="h-11 rounded-full px-6 text-sm font-semibold"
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
                    className="h-11 rounded-full px-6 text-sm font-semibold"
                  >
                    <Link href="/sign-up">
                      Start free
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </Button>
                  <Link
                    href="/sign-in"
                    className="inline-flex min-h-11 items-center text-sm font-medium text-foreground underline-offset-4 hover:underline"
                  >
                    Sign in instead
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="flex justify-center lg:col-span-4 lg:justify-end">
            <div className="relative flex aspect-square w-40 items-center justify-center rounded-full bg-primary/10 sm:w-52">
              <Image
                src="/mascot/thumbs-up.webp"
                alt=""
                width={656}
                height={720}
                sizes="(max-width: 640px) 150px, 200px"
                loading="eager"
                className="h-auto w-[84%]"
              />
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
