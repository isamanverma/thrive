"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { logger } from "@/lib/logger";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    logger.error("admin-ui", "Admin view failed to render", undefined, {
      digest: error.digest ?? "none",
    });
  }, [error]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-destructive/20 bg-destructive/5 px-6 py-14 text-center">
        <span className="flex size-11 items-center justify-center rounded-xl border border-destructive/20 bg-destructive/10 text-destructive">
          <AlertTriangle className="size-5" aria-hidden="true" />
        </span>
        <h1 className="font-heading text-xl font-semibold tracking-tight">
          This view couldn&apos;t load
        </h1>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
          The data source returned an error. Nothing was changed — refresh to
          try again.
        </p>
        {error.digest ? (
          <p className="font-mono text-[11px] text-muted-foreground">
            Reference: {error.digest}
          </p>
        ) : null}
        <Button
          type="button"
          onClick={reset}
          className="mt-1 h-9 rounded-full px-4 text-xs"
        >
          <RefreshCw className="size-3.5" aria-hidden="true" />
          Try again
        </Button>
      </div>
    </div>
  );
}
