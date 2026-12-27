"use client";

import { AlertCircle, Check, Loader2 } from "lucide-react";
import { motion } from "motion/react";

import type { SaveStatus } from "./profileForm";

export function StatusMessage({
  status,
  error,
  savedText = "Saved",
}: {
  status: SaveStatus;
  error?: string | null;
  savedText?: string;
}) {
  if (status === "saving") {
    return (
      <motion.span
        initial={{ opacity: 0, y: 3 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        aria-live="polite"
        className="flex items-center gap-1.5 text-[13px] text-muted-foreground"
      >
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        Saving…
      </motion.span>
    );
  }
  if (status === "saved") {
    return (
      <motion.span
        initial={{ opacity: 0, y: 3 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        aria-live="polite"
        className="flex items-center gap-1.5 text-[13px] font-medium text-emerald-600 dark:text-emerald-400"
      >
        <span className="flex size-4 items-center justify-center rounded-full bg-emerald-500/15">
          <Check className="h-3 w-3" strokeWidth={2.5} />
        </span>
        {savedText}
      </motion.span>
    );
  }
  if (status === "error") {
    return (
      <motion.span
        initial={{ opacity: 0, y: 3 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        role="alert"
        className="flex items-center gap-1.5 text-[13px] text-destructive"
      >
        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
        {error || "Something went wrong"}
      </motion.span>
    );
  }
  return null;
}
