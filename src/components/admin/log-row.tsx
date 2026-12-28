import Link from "next/link";
import { ChevronRight } from "lucide-react";

import {
  formatUtcCompact,
  formatUtcDateTime,
} from "@/lib/admin/format";

import { LogLevelBadge } from "./badges";
import { CopyButton } from "./copy-button";

export interface AdminLogRowView {
  id: string;
  level: string;
  event: string;
  scope: string;
  message: string;
  context?: unknown;
  userId?: string | null;
  route?: string | null;
  method?: string | null;
  statusCode?: number | null;
  durationMs?: number | null;
  createdAt: Date;
}

function MetaItem({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="min-w-0">
      <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/80">
        {label}
      </dt>
      <dd
        className={
          mono
            ? "mt-0.5 break-words font-mono text-[11px] text-foreground"
            : "mt-0.5 break-words text-xs text-foreground"
        }
      >
        {value}
      </dd>
    </div>
  );
}

export function AdminLogRow({
  row,
  userLabel,
}: {
  row: AdminLogRowView;
  userLabel?: string | null;
}) {
  const hasContext = row.context !== null && row.context !== undefined;
  const contextText = hasContext
    ? JSON.stringify(row.context, null, 2)
    : "";

  return (
    <details className="group border-b border-border/50 last:border-b-0">
      <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-2.5 gap-y-1 px-4 py-2.5 text-xs outline-none transition-colors hover:bg-muted/40 focus-visible:bg-muted/50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/40 sm:flex-nowrap [&::-webkit-details-marker]:hidden">
        <ChevronRight
          className="size-3.5 shrink-0 text-muted-foreground transition-transform group-open:rotate-90"
          aria-hidden="true"
        />
        <time
          dateTime={row.createdAt.toISOString()}
          title={formatUtcDateTime(row.createdAt)}
          className="w-[118px] shrink-0 whitespace-nowrap font-mono text-[11px] tabular-nums text-muted-foreground"
        >
          {formatUtcCompact(row.createdAt)}
        </time>
        <LogLevelBadge level={row.level} />
        <span className="hidden max-w-[190px] shrink-0 truncate font-mono text-[11px] text-muted-foreground sm:inline">
          {row.event}
        </span>
        <span
          className="min-w-0 flex-1 basis-40 truncate text-sm text-foreground"
          title={row.message}
        >
          {row.message}
        </span>
        {row.statusCode !== null && row.statusCode !== undefined ? (
          <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
            {row.statusCode}
          </span>
        ) : null}
      </summary>
      <div className="space-y-3 border-t border-border/50 bg-muted/25 px-4 py-3">
        <p className="whitespace-pre-wrap break-words text-xs leading-relaxed text-foreground">
          {row.message}
        </p>
        <dl className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
          <MetaItem label="Event" value={row.event} mono />
          <MetaItem label="Scope" value={row.scope} mono />
          <MetaItem label="Created" value={formatUtcDateTime(row.createdAt)} />
          {row.route ? (
            <MetaItem
              label="Route"
              value={`${row.method ?? ""} ${row.route}`.trim()}
              mono
            />
          ) : null}
          {row.statusCode !== null && row.statusCode !== undefined ? (
            <MetaItem label="Status" value={String(row.statusCode)} mono />
          ) : null}
          {row.durationMs !== null && row.durationMs !== undefined ? (
            <MetaItem label="Duration" value={`${row.durationMs} ms`} mono />
          ) : null}
          {row.userId ? (
            <div className="min-w-0">
              <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/80">
                User
              </dt>
              <dd className="mt-0.5 break-words text-xs">
                <Link
                  href={`/admin/users/${row.userId}`}
                  className="font-medium text-primary underline-offset-4 hover:underline"
                >
                  {userLabel ?? row.userId}
                </Link>
              </dd>
            </div>
          ) : null}
        </dl>
        <div>
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/80">
              Context
            </p>
            {hasContext ? (
              <CopyButton value={contextText} label="Copy context JSON" />
            ) : null}
          </div>
          {hasContext ? (
            <pre className="mt-1 max-h-72 overflow-auto rounded-xl border border-border/70 bg-background p-3 font-mono text-[11px] leading-relaxed whitespace-pre-wrap break-words">
              {contextText}
            </pre>
          ) : (
            <p className="mt-1 text-xs text-muted-foreground">
              No structured context.
            </p>
          )}
        </div>
      </div>
    </details>
  );
}
