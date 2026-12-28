import type { Metadata } from "next";
import Link from "next/link";
import { Mail, Search } from "lucide-react";

import { AdminPageHeader } from "@/components/admin/admin-header";
import { AdminPanel } from "@/components/admin/admin-panel";
import { EmailTypeBadge } from "@/components/admin/badges";
import { AdminEmptyState } from "@/components/admin/empty-state";
import { AdminFilterBar } from "@/components/admin/filter-bar";
import { AdminPagination } from "@/components/admin/pagination";
import { requireAdminPage } from "@/lib/admin/auth";
import {
  EMAIL_RANGE_KEYS,
  EMAIL_RANGE_LABELS,
  EMAIL_TYPE_LABELS,
  listEmails,
  parseEmailsFilters,
} from "@/lib/admin/emails";
import {
  formatUtcCompact,
  type SearchParamsRecord,
} from "@/lib/admin/format";
import { buildAdminHref } from "@/lib/admin/url";
import { EMAIL_TYPES } from "@/lib/email";
import { formatNumber } from "@/lib/format";

export const metadata: Metadata = { title: "Emails" };

export default async function AdminEmailsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsRecord>;
}) {
  await requireAdminPage();
  const params = await searchParams;
  const filters = parseEmailsFilters(params);
  const data = await listEmails(filters);

  const baseParams: Record<string, string> = {};
  if (filters.q) baseParams.q = filters.q;
  if (filters.type) baseParams.type = filters.type;
  if (filters.range !== "30d") baseParams.range = filters.range;

  const currentParams: Record<string, string> = { ...baseParams };
  if (filters.page > 1) currentParams.page = String(filters.page);

  const paginationParams: Record<string, string | undefined> = { ...baseParams };
  const hasFilters = Boolean(
    filters.q || filters.type || filters.range !== "30d",
  );

  return (
    <>
      <AdminPageHeader
        eyebrow="Support"
        title="Emails"
        subtitle="Successful sends recorded in email_logs. Rows are created only after the provider accepts a message; failures stay in app logs as email.send_failed."
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {data.typeCounts.map((item) => (
          <Link
            key={item.type}
            href={buildAdminHref("/admin/emails", {
              type: item.type,
              range: "all",
            })}
            className="min-w-0 rounded-2xl border border-border/70 bg-card p-3 transition-colors hover:border-primary/30 hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <p className="truncate text-xs text-muted-foreground">
              {item.label}
            </p>
            <p className="mt-1 font-heading text-xl font-semibold tabular-nums">
              {formatNumber(item.count)}
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              sent all time
            </p>
          </Link>
        ))}
      </div>

      <AdminPanel>
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/60 px-4 py-3">
          <div className="min-w-0 flex-1 basis-[520px]">
            <AdminFilterBar
              key={`${filters.q}|${filters.type}|${filters.range}`}
              basePath="/admin/emails"
              currentParams={currentParams}
              initialValues={{
                q: filters.q,
                type: filters.type,
                range: filters.range,
              }}
              fields={[
                {
                  name: "q",
                  type: "search",
                  label: "Search email history",
                  placeholder: "Search email, name or user ID…",
                  defaultValue: "",
                },
                {
                  name: "type",
                  type: "select",
                  label: "Filter by email type",
                  defaultValue: "",
                  className: "w-[160px]",
                  options: [
                    { value: "", label: "All types" },
                    ...EMAIL_TYPES.map((type) => ({
                      value: type,
                      label: EMAIL_TYPE_LABELS[type],
                    })),
                  ],
                },
                {
                  name: "range",
                  type: "select",
                  label: "Filter by time range",
                  defaultValue: "30d",
                  className: "w-[142px]",
                  options: EMAIL_RANGE_KEYS.map((range) => ({
                    value: range,
                    label: EMAIL_RANGE_LABELS[range],
                  })),
                },
              ]}
            />
          </div>
          <p className="shrink-0 pt-2 text-xs text-muted-foreground">
            <span className="font-medium text-foreground tabular-nums">
              {formatNumber(data.total)}
            </span>{" "}
            {data.total === 1 ? "email" : "emails"}
          </p>
        </div>

        {data.rows.length === 0 ? (
          hasFilters ? (
            <AdminEmptyState
              icon={Search}
              title="No emails match these filters"
              description="Try a wider time range, another type or a different recipient."
            />
          ) : (
            <AdminEmptyState
              icon={Mail}
              title="No emails sent yet"
              description="Welcome, recap and reminder emails will appear here once the provider accepts them."
            />
          )
        ) : (
          <>
            <ul className="divide-y divide-border/50 lg:hidden">
              {data.rows.map((email) => (
                <li key={email.id} className="px-4 py-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/admin/users/${email.user.id}`}
                        className="block truncate text-sm font-medium text-foreground outline-none hover:text-primary focus-visible:underline"
                      >
                        {email.user.name?.trim() || email.user.email}
                      </Link>
                      {email.user.name?.trim() ? (
                        <span className="block truncate text-xs text-muted-foreground">
                          {email.user.email}
                        </span>
                      ) : null}
                    </div>
                    <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
                      {formatUtcCompact(email.sentAt)}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <EmailTypeBadge type={email.type} />
                    <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-muted-foreground">
                      {email.dedupeKey}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[680px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-border/60 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  <th scope="col" className="px-4 py-2.5 font-medium">
                    Recipient
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-medium">
                    Type
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-medium">
                    Dedupe key
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-medium">
                    Sent
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.rows.map((email) => (
                  <tr
                    key={email.id}
                    className="border-b border-border/50 last:border-0 hover:bg-muted/30"
                  >
                    <td className="px-4 py-2.5">
                      <Link
                        href={`/admin/users/${email.user.id}`}
                        className="block max-w-[260px] truncate text-sm font-medium text-foreground outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring/50"
                        title={email.user.email}
                      >
                        {email.user.name?.trim() || email.user.email}
                      </Link>
                      {email.user.name?.trim() ? (
                        <span className="block max-w-[260px] truncate text-xs text-muted-foreground">
                          {email.user.email}
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-2.5">
                      <EmailTypeBadge type={email.type} />
                    </td>
                    <td className="max-w-[220px] truncate px-4 py-2.5 font-mono text-[11px] text-muted-foreground">
                      {email.dedupeKey}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[11px] tabular-nums text-muted-foreground">
                      {formatUtcCompact(email.sentAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
              </table>
            </div>
          </>
        )}

        <AdminPagination
          page={data.page}
          pageCount={data.pageCount}
          total={data.total}
          pageSize={data.pageSize}
          basePath="/admin/emails"
          params={paginationParams}
          noun="emails"
        />
      </AdminPanel>

      <p className="text-[11px] leading-relaxed text-muted-foreground">
        Failed sends are not listed here because they roll back their log row.{" "}
        <Link
          href={buildAdminHref("/admin/logs", { q: "email.send_failed" })}
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          View failed sends in Logs
        </Link>
        .
      </p>
    </>
  );
}
