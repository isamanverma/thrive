"use client";

import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function HeroActions() {
  const { isLoaded, isSignedIn } = useUser();
  const signedIn = isLoaded && isSignedIn;

  return (
    <>
      <Button
        asChild
        size="lg"
        className="h-11 rounded-full px-5 text-sm font-semibold sm:px-6"
      >
        <Link href={signedIn ? "/dashboard" : "/sign-up"}>
          {signedIn ? "Open dashboard" : "Start free"}
          <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
      <a
        href="#story"
        className="inline-flex min-h-11 items-center rounded-md text-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
      >
        See one example day
      </a>
    </>
  );
}
