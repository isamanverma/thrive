"use client";

import { Lightbulb, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useState } from "react";

interface TipBannerProps {
  tip: string;
  onDismiss?: () => void;
}

export function TipBanner({ tip, onDismiss }: TipBannerProps) {
  const [isVisible, setIsVisible] = useState(true);

  const handleDismiss = () => {
    setIsVisible(false);
    onDismiss?.();
  };

  if (!isVisible) return null;

  return (
    <div className="mb-8 rounded-xl border border-border bg-card p-4">
      <div className="relative flex items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <Lightbulb className="h-5 w-5 shrink-0 text-primary" />
          <p className="text-sm text-muted-foreground">
            <strong className="text-foreground">Tip:</strong>{" "}
            {tip}
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          aria-label="Dismiss tip"
          className="h-8 w-8 shrink-0 rounded-full p-0 text-muted-foreground hover:bg-muted hover:text-foreground"
          onClick={handleDismiss}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
