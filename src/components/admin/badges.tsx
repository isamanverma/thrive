import { ShieldCheck } from "lucide-react";

import { cn } from "@/lib/utils";

import type { UserRole } from "@/lib/admin/roles";

export type StatusTone = "neutral" | "good" | "warn" | "bad" | "accent";

const toneClass: Record<StatusTone, string> = {
  neutral: "border-border bg-muted/60 text-muted-foreground",
  good: "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  warn: "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  bad: "border-destructive/20 bg-destructive/10 text-destructive",
  accent: "border-primary/20 bg-primary/10 text-primary",
};

export function StatusPill({
  tone = "neutral",
  children,
  className,
}: {
  tone?: StatusTone;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-5 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2 text-[11px] font-medium",
        toneClass[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function RoleBadge({ role }: { role: UserRole }) {
  if (role === "admin") {
    return (
      <StatusPill tone="accent">
        <ShieldCheck className="size-3" aria-hidden="true" />
        Admin
      </StatusPill>
    );
  }
  return <StatusPill tone="neutral">User</StatusPill>;
}

export function LogLevelBadge({ level }: { level: string }) {
  const normalized = level.toLowerCase();
  const tone: StatusTone =
    normalized === "error" ? "bad" : normalized === "warn" ? "warn" : "neutral";
  const label =
    normalized.length > 0
      ? normalized[0].toUpperCase() + normalized.slice(1)
      : "Log";
  return (
    <StatusPill tone={tone} className="w-[46px] justify-center px-1.5">
      {label}
    </StatusPill>
  );
}

export function EmailTypeBadge({ type }: { type: string }) {
  const labels: Record<string, string> = {
    welcome: "Welcome",
    weekly_recap: "Weekly recap",
    meal_reminder: "Meal reminder",
    weigh_in_nudge: "Weigh-in nudge",
  };
  return (
    <StatusPill tone="neutral" className="font-normal">
      {labels[type] ?? type}
    </StatusPill>
  );
}
