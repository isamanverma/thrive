"use client";

import { SignUp } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";

export default function Page() {
  return (
    <div className="h-dvh max-h-dvh w-full overflow-hidden bg-background text-foreground">
      <div className="flex h-full min-h-0 w-full">
        <div className="hidden h-full min-h-0 w-1/2 overflow-y-auto bg-muted/40 lg:block">
          <div className="flex min-h-full items-center justify-center p-6 xl:p-8">
            <div className="w-full max-w-md">
              <div className="relative mx-auto mt-6 aspect-square w-full max-w-[min(19rem,38dvh)]">
                <Image
                  src="/thrive mascots/bgRemoved/showing plan Background Removed.png"
                  alt="Thrive Mascot"
                  fill
                  sizes="(max-width: 1024px) 0px, 50vw"
                  className="object-contain"
                  priority
                />
              </div>

              <div className="mt-8 space-y-3">
                <h2 className="text-xl font-semibold text-foreground xl:text-2xl">
                  Start your wellness journey today
                </h2>
                <ul className="space-y-2 text-sm text-muted-foreground xl:text-base">
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    Personalized AI meal plans
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    Exercise routines tailored to you
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    Track your progress effortlessly
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="h-full min-h-0 w-full overflow-y-auto lg:w-1/2">
          <div className="flex min-h-full items-center justify-center p-5 sm:p-6 lg:p-8">
            <div className="w-full max-w-md space-y-6 sm:space-y-7">
              <div className="flex items-center gap-3 lg:hidden">
                <Link href="/" className="inline-flex items-center gap-2.5">
                  <Image
                    src="/logo.png"
                    alt="Thrive Logo"
                    width={36}
                    height={36}
                    className="rounded-lg object-contain"
                  />
                  <span className="text-xl font-semibold tracking-tight text-foreground">
                    Thrive
                  </span>
                </Link>
              </div>

              <div>
                <h1 className="text-3xl font-semibold tracking-tight text-foreground">
                  Create your <span className="text-primary">account</span>
                </h1>
              </div>

              <SignUp
                appearance={{
                  elements: {
                    rootBox: "w-full",
                    card: "shadow-none bg-transparent",
                    headerTitle:
                      "text-zinc-900 dark:text-zinc-100 font-semibold",
                    headerSubtitle: "text-zinc-500 dark:text-zinc-400",
                    socialButtonsBlockButton:
                      "border-orange-200 dark:border-orange-900/60 hover:bg-orange-50 dark:hover:bg-orange-950/30 text-zinc-700 dark:text-zinc-200 hover:text-orange-700 dark:hover:text-orange-300",
                    socialButtonsBlockButtonText: "font-medium",
                    formFieldLabel:
                      "text-zinc-700 dark:text-zinc-300 font-medium",
                    formFieldInput:
                      "border-orange-200 dark:border-orange-900/60 dark:bg-zinc-900/40 focus:border-orange-400 focus:ring-orange-100 dark:focus:ring-orange-900/40 rounded-lg",
                    formButtonSubmit:
                      "bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-medium",
                    footerActionLink:
                      "text-orange-600 hover:text-orange-700 font-medium",
                    dividerLine: "bg-orange-200 dark:bg-orange-900/60",
                    dividerText: "text-zinc-500 dark:text-zinc-400",
                    formFieldInputShowPasswordButton:
                      "text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200",
                    otpCodeFieldInput:
                      "border-orange-200 dark:border-orange-900/60 dark:bg-zinc-900/40 rounded-lg focus:border-orange-400 focus:ring-orange-100",
                  },
                }}
              />

              <p className="text-center text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link
                  href="/sign-in"
                  className="font-medium text-primary transition-colors hover:text-primary/80"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
