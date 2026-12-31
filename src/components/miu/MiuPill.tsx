"use client";

import type { RefObject } from "react";

import { MIU_NAME } from "@/lib/miu/constants";

export function MiuPill({
  onClick,
  modKey,
  buttonRef,
}: {
  onClick: () => void;
  modKey: string;
  buttonRef?: RefObject<HTMLButtonElement | null>;
}) {
  const shortcut = modKey === "⌘" ? "⌘K" : `${modKey} K`;
  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={onClick}
      aria-label={`Open ${MIU_NAME} command palette (${shortcut})`}
      className="fixed bottom-[max(0.5rem,env(safe-area-inset-bottom))] left-1/2 z-40 flex h-10 -translate-x-1/2 items-center gap-2.5 rounded-full miu-glow-pill bg-popover px-4 text-foreground backdrop-blur-md transition-[background-color,transform] duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background md:bottom-[max(1rem,env(safe-area-inset-bottom))] md:h-9"
    >
      <span className="font-heading text-[13px] font-semibold lowercase leading-none tracking-tight">
        {MIU_NAME}
      </span>
      <span aria-hidden="true" className="h-3.5 w-px bg-border" />
      <span className="font-sans text-[11px] font-medium leading-none tracking-wide text-muted-foreground">
        {shortcut}
      </span>
    </button>
  );
}
