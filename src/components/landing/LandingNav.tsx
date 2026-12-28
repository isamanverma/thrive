"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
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
  const signedIn = isLoaded && isSignedIn;
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    const desktop = window.matchMedia("(min-width: 768px)");
    const onDesktop = () => {
      if (desktop.matches) setOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onDesktop);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onDesktop);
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

      <header className="sticky top-0 z-50 border-b border-border bg-background">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="-ml-1 flex min-h-11 shrink-0 items-center gap-2.5 rounded-xl px-1 outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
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

          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            <div className="hidden md:flex">
              <ModeToggle />
            </div>

            {signedIn ? (
              <Button
                asChild
                size="sm"
                className="h-11 rounded-full px-4 text-sm md:hidden"
              >
                <Link href="/dashboard">Dashboard</Link>
              </Button>
            ) : (
              <Button
                asChild
                size="sm"
                className="h-11 rounded-full px-4 text-sm md:hidden"
              >
                <Link href="/sign-up">Start free</Link>
              </Button>
            )}

            {signedIn ? (
              <Button
                asChild
                size="sm"
                className="hidden h-9 rounded-full px-4 text-sm md:inline-flex"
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
                  variant="ghost"
                  size="sm"
                  className="hidden h-9 rounded-full px-4 text-sm text-muted-foreground hover:bg-muted hover:text-foreground md:inline-flex"
                >
                  <Link href="/sign-in">Sign in</Link>
                </Button>
                <Button
                  asChild
                  size="sm"
                  className="hidden h-9 rounded-full px-4 text-sm md:inline-flex"
                >
                  <Link href="/sign-up">
                    Start free
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              </>
            )}

            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-11 rounded-full md:hidden"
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
          className="fixed inset-x-0 bottom-0 top-16 z-40 flex flex-col justify-between gap-6 overflow-y-auto bg-background px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-4 md:hidden"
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

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between rounded-2xl border border-border/70 bg-card px-4 py-2.5">
              <span className="text-sm font-medium text-muted-foreground">
                Appearance
              </span>
              <ModeToggle />
            </div>

            <div className="flex flex-col gap-2.5">
              {signedIn ? (
                <Button asChild className="h-11 rounded-full text-sm">
                  <Link href="/dashboard" onClick={() => setOpen(false)}>
                    Open dashboard
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              ) : (
                <>
                  <Button asChild className="h-11 rounded-full text-sm">
                    <Link href="/sign-up" onClick={() => setOpen(false)}>
                      Start free
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="h-11 rounded-full text-sm"
                  >
                    <Link href="/sign-in" onClick={() => setOpen(false)}>
                      Sign in
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
