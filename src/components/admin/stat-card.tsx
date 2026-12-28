import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

import { AdminPanel } from "./admin-panel";

export type StatTone = "default" | "good" | "warn" | "bad" | "accent";

const iconToneClass: Record<StatTone, string> = {
  default: "border-border/70 bg-muted/50 text-muted-foreground",
  good: "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  warn: "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  bad: "border-destructive/20 bg-destructive/10 text-destructive",
  accent: "border-primary/20 bg-primary/10 text-primary",
};

export interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  tone?: StatTone;
  className?: string;
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
  className,
}: StatCardProps) {
  return (
    <AdminPanel className={cn("p-4", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p className="mt-1.5 font-heading text-2xl font-semibold leading-none tracking-tight tabular-nums">
            {value}
          </p>
          {hint ? (
            <p className="mt-1.5 truncate text-[11px] text-muted-foreground">
              {hint}
            </p>
          ) : null}
        </div>
        <span
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-xl border",
            iconToneClass[tone],
          )}
        >
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </div>
    </AdminPanel>
  );
}
