"use client";

import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function MiuKbd({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <kbd
      className={cn(
        "inline-flex h-5 min-w-5 select-none items-center justify-center rounded-md bg-muted/60 px-1.5 font-sans text-[10px] font-medium leading-none text-muted-foreground",
        className,
      )}
    >
      {children}
    </kbd>
  );
}
