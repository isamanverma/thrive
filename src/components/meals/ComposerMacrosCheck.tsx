"use client";

import { Check, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";

interface ComposerMacrosCheckProps {
  isSaving: boolean;
  disabled?: boolean;
  onLooksRight: () => void | Promise<void>;
  onNotQuite: () => void;
}

export function ComposerMacrosCheck({
  isSaving,
  disabled = false,
  onLooksRight,
  onNotQuite,
}: ComposerMacrosCheckProps) {
  const locked = disabled || isSaving;

  return (
    <section
      data-macro-check
      tabIndex={-1}
      aria-label="Macro check"
      className="shrink-0 border-t border-border/60 bg-muted/20 px-4 py-2.5 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/40 md:px-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <p className="text-xs font-semibold leading-snug text-foreground sm:text-sm">
          Do these macros look right?
        </p>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onNotQuite}
            disabled={locked}
            className="min-h-11 rounded-full px-3 text-xs font-semibold text-muted-foreground hover:bg-muted/70 hover:text-foreground sm:min-h-9"
          >
            Not quite
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => void onLooksRight()}
            disabled={locked}
            className="min-h-11 gap-1.5 rounded-full px-3.5 text-xs font-semibold sm:min-h-9"
          >
            {isSaving ? (
              <Loader2
                className="size-3.5 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            ) : (
              <Check className="size-3.5" aria-hidden="true" />
            )}
            {isSaving ? "Saving…" : "Looks right"}
          </Button>
        </div>
      </div>
    </section>
  );
}
