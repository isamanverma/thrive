"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex h-dvh max-h-dvh flex-col overflow-hidden bg-background">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex min-h-full flex-col items-center justify-center px-6 py-6 text-center">
          <div className="relative mb-2 h-44 w-44 sm:h-52 sm:w-52">
            <Image
              src="/thrive mascots/bgRemoved/looking at fridge Background Removed.png"
              alt="Thrive mascot looking confused"
              fill
              sizes="(max-width: 640px) 176px, 208px"
              className="object-contain"
              priority
            />
          </div>

          <h1 className="text-[clamp(2.25rem,6vw,4rem)] font-bold leading-none tracking-tight text-primary">
            404
          </h1>

          <p className="mt-3 max-w-[36ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
            opened the fridge, checked every shelf — this page just isn&apos;t
            here.
          </p>

          <Button
            type="button"
            onClick={() => window.history.go(-1)}
            className="mt-8 h-11 rounded-full px-6 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            go back
          </Button>
        </div>
      </div>
    </div>
  );
}
