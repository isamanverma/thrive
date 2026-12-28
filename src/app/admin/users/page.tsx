import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Search, UserPlus } from "lucide-react";

import { AdminPageHeader } from "@/components/admin/admin-header";
import { AdminPanel } from "@/components/admin/admin-panel";
import { RoleBadge } from "@/components/admin/badges";
import { AdminEmptyState } from "@/components/admin/empty-state";
import { AdminFilterBar } from "@/components/admin/filter-bar";
import { AdminPagination } from "@/components/admin/pagination";
import { requireAdminPage } from "@/lib/admin/auth";
import {
  formatUtcCompact,
  initialsFor,
  type SearchParamsRecord,
} from "@/lib/admin/format";
import { parseUsersFilters, listUsers } from "@/lib/admin/users";
import { formatNumber } from "@/lib/format";

export const metadata: Metadata = { title: "Users" };

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsRecord>;
}) {
  await requireAdminPage();
  const params = await searchParams;
  const filters = parseUsersFilters(params);
  const data = await listUsers(filters);

  const currentParams: Record<string, string> = {};
  if (filters.q) currentParams.q = filters.q;
  if (filters.role !== "all") currentParams.role = filters.role;
  if (filters.page > 1) currentParams.page = String(filters.page);

  const paginationParams: Record<string, string | undefined> = {};
  if (filters.q) paginationParams.q = filters.q;
  if (filters.role !== "all") paginationParams.role = filters.role;

  const hasFilters = Boolean(filters.q) || filters.role !== "all";

  return (
    <>
      <AdminPageHeader
        eyebrow="Support"
        title="Users"
        subtitle="Search accounts and open a read-only support summary. Select a user to see profile, targets, preferences and recent activity."
      />

      <AdminPanel>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 px-4 py-3">
          <AdminFilterBar
            key={`${filters.q}|${filters.role}`}
            basePath="/admin/users"
            currentParams={currentParams}
            initialValues={{ q: filters.q, role: filters.role }}
            fields={[
              {
                name: "q",
                type: "search",
                label: "Search users",
                placeholder: "Search email, name or ID…",
                defaultValue: "",
              },
              {
                name: "role",
                type: "select",
                label: "Filter by role",
                defaultValue: "all",
                className: "w-[128px]",
                options: [
                  { value: "all", label: "All roles" },
                  { value: "admin", label: "Admins" },
                  { value: "user", label: "Users" },
                ],
              },
            ]}
          />
          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground tabular-nums">
              {formatNumber(data.total)}
            </span>{" "}
            {data.total === 1 ? "account" : "accounts"}
          </p>
        </div>

        {data.rows.length === 0 ? (
          hasFilters ? (
            <AdminEmptyState
              icon={Search}
              title="No users match these filters"
              description="Try a different search term or reset the role filter."
              action={
                <Link
                  href="/admin/users"
                  className="mt-1 text-xs font-medium text-primary underline-offset-4 hover:underline"
                >
                  Reset filters
                </Link>
              }
            />
          ) : (
            <AdminEmptyState
              icon={UserPlus}
              title="No users yet"
              description="Accounts will appear here after their first sign-up."
            />
          )
        ) : (
          <>
            <ul className="divide-y divide-border/50 lg:hidden">
              {data.rows.map((user) => (
                <li key={user.id}>
                  <Link
                    href={`/admin/users/${user.id}`}
                    className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/30 focus-visible:bg-muted/40 focus-visible:outline-none"
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary">
                      {initialsFor(user.name, user.email)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-sm font-medium text-foreground">
                          {user.name?.trim() || user.email}
                        </span>
                        <RoleBadge role={user.role} />
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {user.name?.trim() ? user.email : user.id}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                        Joined {formatUtcCompact(user.createdAt)} ·{" "}
                        {formatNumber(user.mealsCount)}{" "}
                        {user.mealsCount === 1 ? "meal" : "meals"}
                        {user.lastActiveAt
                          ? ` · Active ${formatUtcCompact(user.lastActiveAt)}`
                          : ""}
                      </span>
                    </span>
                    <ChevronRight
                      className="size-4 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[720px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-border/60 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  <th scope="col" className="px-4 py-2.5 font-medium">
                    User
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-medium">
                    Role
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-medium">
                    Joined
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-right font-medium">
                    Meals eaten
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-medium">
                    Last active
                  </th>
                  <th scope="col" className="w-10 px-4 py-2.5">
                    <span className="sr-only">Open</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.rows.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-border/50 last:border-0 hover:bg-muted/30"
                  >
                    <td className="px-4 py-2.5">
                      <Link
                        href={`/admin/users/${user.id}`}
                        className="group flex items-center gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                      >
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary">
                          {initialsFor(user.name, user.email)}
                        </span>
                        <span className="min-w-0">
                          <span className="block max-w-[260px] truncate font-medium text-foreground group-hover:text-primary">
                            {user.name?.trim() || user.email}
                          </span>
                          <span className="block max-w-[260px] truncate text-xs text-muted-foreground">
                            {user.name?.trim() ? user.email : user.id}
                          </span>
                        </span>
                      </Link>
                    </td>
                    <td className="px-4 py-2.5">
                      <RoleBadge role={user.role} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-xs text-muted-foreground">
                      {formatUtcCompact(user.createdAt)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-xs tabular-nums text-foreground">
                      {formatNumber(user.mealsCount)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-xs text-muted-foreground">
                      {user.lastActiveAt
                        ? formatUtcCompact(user.lastActiveAt)
                        : "No activity"}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <Link
                        href={`/admin/users/${user.id}`}
                        aria-label={`Open ${user.email}`}
                        className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                      >
                        <ChevronRight className="size-4" aria-hidden="true" />
                      </Link>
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
          basePath="/admin/users"
          params={paginationParams}
          noun="users"
        />
      </AdminPanel>
    </>
  );
}
