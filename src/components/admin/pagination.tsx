import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { buildAdminHref } from "@/lib/admin/url";
import { Button } from "@/components/ui/button";

export interface AdminPaginationProps {
  page: number;
  pageCount: number;
  total: number;
  pageSize: number;
  basePath: string;
  params?: Record<string, string | undefined>;
  noun?: string;
}

export function AdminPagination({
  page,
  pageCount,
  total,
  pageSize,
  basePath,
  params = {},
  noun = "results",
}: AdminPaginationProps) {
  if (total <= 0) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  const pageParam = (target: number) => (target > 1 ? String(target) : undefined);

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 px-4 py-3 text-xs text-muted-foreground"
    >
      <p>
        Showing{" "}
        <span className="font-medium text-foreground tabular-nums">
          {from}–{to}
        </span>{" "}
        of{" "}
        <span className="font-medium text-foreground tabular-nums">{total}</span>{" "}
        {noun}
      </p>
      <div className="flex items-center gap-1.5">
        {page > 1 ? (
          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-8 rounded-lg border-border/80 px-2.5 text-xs"
          >
            <Link
              href={buildAdminHref(basePath, {
                ...params,
                page: pageParam(page - 1),
              })}
              rel="prev"
            >
              <ChevronLeft className="size-3.5" aria-hidden="true" />
              Previous
            </Link>
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled
            className="h-8 rounded-lg border-border/80 px-2.5 text-xs"
          >
            <ChevronLeft className="size-3.5" aria-hidden="true" />
            Previous
          </Button>
        )}
        <span className="px-1.5 tabular-nums" aria-current="page">
          Page {page} of {pageCount}
        </span>
        {page < pageCount ? (
          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-8 rounded-lg border-border/80 px-2.5 text-xs"
          >
            <Link
              href={buildAdminHref(basePath, {
                ...params,
                page: pageParam(page + 1),
              })}
              rel="next"
            >
              Next
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </Link>
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled
            className="h-8 rounded-lg border-border/80 px-2.5 text-xs"
          >
            Next
            <ChevronRight className="size-3.5" aria-hidden="true" />
          </Button>
        )}
      </div>
    </nav>
  );
}
