"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function AdminRefreshButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={pending}
      aria-label="Refresh data"
      title="Refresh data"
      onClick={() => startTransition(() => router.refresh())}
      className="h-9 rounded-full border-border/80 bg-background px-3 text-xs text-muted-foreground hover:text-foreground"
    >
      <RefreshCw
        className={cn("size-3.5", pending && "animate-spin")}
        aria-hidden="true"
      />
      <span className="hidden sm:inline">Refresh</span>
    </Button>
  );
}
