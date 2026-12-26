"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { SignInButton, SignUpButton, useUser } from "@clerk/nextjs";
import { ArrowRight, Menu, X } from "lucide-react";

import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";

const links = [
  { href: "#story", label: "Story" },
  { href: "#plan", label: "Meal plans" },
  { href: "#training", label: "Training" },
  { href: "#progress", label: "Progress" },
] as const;

export default function LandingNav() {
  const { isLoaded, isSignedIn } = useUser();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-5 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            aria-label="Thrive home"
          >
            <Image
              src="/logo.png"
              alt=""
              width={36}
              height={36}
              priority
              className="size-8 rounded-lg object-cover"
            />
            <span className="font-heading text-lg font-semibold tracking-tight">
              Thrive
            </span>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-1 md:flex"
          >
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5">
            <ModeToggle />

            {!isLoaded ? (
              <span
                aria-hidden="true"
                className="hidden h-9 w-28 rounded-full bg-muted sm:block"
              />
            ) : isSignedIn ? (
              <Button
                asChild
                size="sm"
                className="hidden h-9 rounded-full px-4 text-sm sm:inline-flex"
              >
                <Link href="/dashboard">
                  Open dashboard
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            ) : (
              <>
                <SignInButton mode="modal">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="hidden h-9 rounded-full px-4 text-sm text-muted-foreground hover:bg-muted hover:text-foreground sm:inline-flex"
                  >
                    Sign in
                  </Button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <Button
                    size="sm"
                    className="hidden h-9 rounded-full px-4 text-sm sm:inline-flex"
                  >
                    Start free
                    <ArrowRight aria-hidden="true" />
                  </Button>
                </SignUpButton>
              </>
            )}

            <Button
              variant="ghost"
              size="icon"
              className="size-9 rounded-full md:hidden"
              aria-expanded={open}
              aria-controls="lp-mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? (
                <X className="size-5" aria-hidden="true" />
              ) : (
                <Menu className="size-5" aria-hidden="true" />
              )}
            </Button>
          </div>
        </div>
      </header>

      {open ? (
        <div
          id="lp-mobile-menu"
          className="fixed inset-x-0 bottom-0 top-16 z-40 flex flex-col justify-between gap-8 overflow-y-auto bg-background px-5 pb-8 pt-6 md:hidden"
        >
          <nav aria-label="Mobile" className="flex flex-col">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="flex min-h-14 items-center border-b border-border font-heading text-2xl font-semibold tracking-tight text-foreground"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex flex-col gap-2.5">
            {!isLoaded ? null : isSignedIn ? (
              <Button asChild className="h-11 rounded-full text-sm">
                <Link href="/dashboard" onClick={() => setOpen(false)}>
                  Open dashboard
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            ) : (
              <>
                <SignUpButton mode="modal">
                  <Button className="h-11 rounded-full text-sm">
                    Start free
                    <ArrowRight aria-hidden="true" />
                  </Button>
                </SignUpButton>
                <SignInButton mode="modal">
                  <Button
                    variant="outline"
                    className="h-11 rounded-full text-sm"
                  >
                    Sign in
                  </Button>
                </SignInButton>
              </>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
