import type { ReactNode } from "react";

import { DesktopHeaderNotifications } from "@/components/dashboard/HeaderNotifications";
import { cn } from "@/lib/utils";

export interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  className?: string;
  titleId?: string;
}

/**
 * Shared page-level header with the single h1 on each surface.
 * `actions` renders on the trailing edge and wraps cleanly on mobile.
 */
export function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
  className,
  titleId,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        "flex shrink-0 flex-wrap items-end justify-between gap-3 border-b border-border/60 pb-3 sm:flex-nowrap",
        className,
      )}
    >
      <div className="min-w-0 flex-1">
        {eyebrow && (
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            {eyebrow}
          </p>
        )}
        <h1
          id={titleId}
          className={cn(
            "font-heading font-semibold tracking-tight",
            eyebrow ? "mt-1 text-xl sm:text-2xl" : "text-2xl sm:text-3xl",
          )}
        >
          {title}
        </h1>
        {subtitle && (
          <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {actions}
        <DesktopHeaderNotifications />
      </div>
    </header>
  );
}
