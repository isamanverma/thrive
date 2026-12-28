import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Dumbbell,
  Mail,
  Scale,
  UserPlus,
  Users,
  UtensilsCrossed,
} from "lucide-react";

import { AdminPageHeader } from "@/components/admin/admin-header";
import {
  AdminPanel,
  AdminPanelBody,
  AdminPanelHeader,
} from "@/components/admin/admin-panel";
import { AdminBarChart } from "@/components/admin/bar-chart";
import { RoleBadge, StatusPill } from "@/components/admin/badges";
import { AdminEmptyState } from "@/components/admin/empty-state";
import { StatCard } from "@/components/admin/stat-card";
import { CRON_EVENT_LABELS } from "@/lib/admin/cron";
import { formatUtcCompact, initialsFor } from "@/lib/admin/format";
import { requireAdminPage } from "@/lib/admin/auth";
import { getAdminOverview } from "@/lib/admin/overview";
import { buildAdminHref } from "@/lib/admin/url";
import { formatNumber, formatShortDate } from "@/lib/format";

export const metadata: Metadata = { title: "Overview" };

export default async function AdminOverviewPage() {
  await requireAdminPage();
  const overview = await getAdminOverview();
  const { stats, weekly, signupSeries, mealSeries, recentErrors, recentUsers } =
    overview;

  const signupTotal = signupSeries.reduce((sum, row) => sum + row.count, 0);
  const eatenTotal = mealSeries.reduce((sum, row) => sum + row.eaten, 0);
  const plannedTotal = mealSeries.reduce((sum, row) => sum + row.planned, 0);

  const signupChart = signupSeries.map((row) => {
    const label = formatShortDate(row.day);
    return {
      axisLabel: label,
      title: `${label}: ${row.count} ${row.count === 1 ? "signup" : "signups"}`,
      total: row.count,
      segments: [
        { value: row.count, className: "bg-primary", label: "Signups" },
      ],
    };
  });
  const mealChart = mealSeries.map((row) => {
    const label = formatShortDate(row.day);
    return {
      axisLabel: label,
      title: `${label}: ${row.eaten} eaten, ${row.planned} planned`,
      total: row.eaten + row.planned,
      segments: [
        { value: row.eaten, className: "bg-primary", label: "Eaten" },
        { value: row.planned, className: "bg-primary/25", label: "Planned" },
      ],
    };
  });

  const lastCron = overview.lastCron;
  const lastCronSummary = lastCron?.summary ?? null;
  const lastCronTone =
    !lastCron
      ? "neutral"
      : lastCron.event === "cron.run_failed" ||
          lastCron.event === "cron.config_missing"
        ? "bad"
        : lastCronSummary && lastCronSummary.errors > 0
          ? "warn"
          : "good";

  return (
    <>
      <AdminPageHeader
        eyebrow="Monitor"
        title="Overview"
        subtitle="Live operational snapshot of Thrive — accounts, activity, errors and background jobs."
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total users"
          value={formatNumber(stats.totalUsers)}
          hint={`${formatNumber(stats.newUsers7d)} new in last 7 days`}
          icon={Users}
        />
        <StatCard
          label="Active users · 7d"
          value={formatNumber(stats.activeUsers7d)}
          hint="Meal, weigh-in or workout"
          icon={Activity}
          tone={stats.activeUsers7d > 0 ? "good" : "default"}
        />
        <StatCard
          label="Meals eaten · 7d"
          value={formatNumber(stats.mealsEaten7d)}
          hint={`${formatNumber(stats.mealsPlanned7d)} planned`}
          icon={UtensilsCrossed}
          tone={stats.mealsEaten7d > 0 ? "good" : "default"}
        />
        <StatCard
          label="Errors · 24h"
          value={formatNumber(stats.errors24h)}
          hint={
            stats.errors24h === 0
              ? "No errors logged"
              : "Inspect recent errors below"
          }
          icon={AlertTriangle}
          tone={stats.errors24h > 0 ? "bad" : "default"}
        />
      </div>

      <AdminPanel>
        <AdminPanelHeader
          title="Last 7 days"
          description="Supporting activity across the app."
        />
        <div className="grid grid-cols-2 divide-border/60 sm:grid-cols-4 sm:divide-x">
          <div className="p-4">
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <UtensilsCrossed className="size-3.5" aria-hidden="true" /> Planned
              meals
            </p>
            <p className="mt-1 font-heading text-lg font-semibold tabular-nums">
              {formatNumber(weekly.mealsPlanned)}
            </p>
          </div>
          <div className="p-4">
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Scale className="size-3.5" aria-hidden="true" /> Weigh-ins
            </p>
            <p className="mt-1 font-heading text-lg font-semibold tabular-nums">
              {formatNumber(weekly.weighIns)}
            </p>
          </div>
          <div className="p-4">
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Dumbbell className="size-3.5" aria-hidden="true" /> Workouts
            </p>
            <p className="mt-1 font-heading text-lg font-semibold tabular-nums">
              {formatNumber(weekly.workouts)}
            </p>
          </div>
          <div className="p-4">
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Mail className="size-3.5" aria-hidden="true" /> Emails sent
            </p>
            <p className="mt-1 font-heading text-lg font-semibold tabular-nums">
              {formatNumber(weekly.emailsSent)}
            </p>
          </div>
        </div>
      </AdminPanel>

      <div className="grid gap-4 lg:grid-cols-2">
        <AdminPanel>
          <AdminPanelHeader
            title="New users"
            description="Daily signups, last 14 days (UTC)."
            action={
              <span className="font-heading text-lg font-semibold tabular-nums">
                {formatNumber(signupTotal)}
              </span>
            }
          />
          <AdminPanelBody>
            <AdminBarChart
              data={signupChart}
              ariaLabel="New users per day, last 14 days"
              summary={`Total ${signupTotal} signups over the last 14 days.`}
              heightClassName="h-28"
            />
          </AdminPanelBody>
        </AdminPanel>

        <AdminPanel>
          <AdminPanelHeader
            title="Meals logged"
            description="Eaten vs planned, last 14 days (UTC)."
            action={
              <span className="text-xs tabular-nums text-muted-foreground">
                {formatNumber(eatenTotal)} eaten · {formatNumber(plannedTotal)}{" "}
                planned
              </span>
            }
          />
          <AdminPanelBody>
            <AdminBarChart
              data={mealChart}
              ariaLabel="Meals logged per day, last 14 days"
              summary={`${eatenTotal} eaten and ${plannedTotal} planned meals over the last 14 days.`}
              legend={[
                { label: "Eaten", className: "bg-primary" },
                { label: "Planned", className: "bg-primary/25" },
              ]}
              heightClassName="h-28"
            />
          </AdminPanelBody>
        </AdminPanel>
      </div>

      <AdminPanel>
        <AdminPanelHeader
          title="Recent errors"
          description="Latest error-level entries in app_logs."
          action={
            <Link
              href={buildAdminHref("/admin/logs", { level: "error" })}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:underline"
            >
              View logs <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          }
        />
        {recentErrors.length === 0 ? (
          <AdminEmptyState
            icon={CheckCircle2}
            title="No errors logged"
            description="Server failures and background job errors will appear here."
          />
        ) : (
          <ul className="divide-y divide-border/50">
            {recentErrors.map((error) => (
              <li key={error.id}>
                <Link
                  href={buildAdminHref("/admin/logs", {
                    q: error.event,
                    level: "error",
                  })}
                  className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 transition-colors hover:bg-muted/40"
                >
                  <span className="max-w-[200px] truncate font-mono text-[11px] text-muted-foreground">
                    {error.event}
                  </span>
                  <span className="min-w-0 flex-1 basis-48 truncate text-xs text-foreground">
                    {error.message}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
                    {formatUtcCompact(error.createdAt)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </AdminPanel>

      <div className="grid gap-4 md:grid-cols-2">
        <AdminPanel>
          <AdminPanelHeader
            title="Recent signups"
            description="Newest accounts."
            action={
              <Link
                href="/admin/users"
                className="inline-flex items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:underline"
              >
                Users <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            }
          />
          {recentUsers.length === 0 ? (
            <AdminEmptyState
              icon={UserPlus}
              title="No users yet"
              description="New accounts will appear here as they sign up."
            />
          ) : (
            <ul className="divide-y divide-border/50">
              {recentUsers.map((user) => (
                <li key={user.id}>
                  <Link
                    href={`/admin/users/${user.id}`}
                    className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-muted/40"
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary">
                      {initialsFor(user.name, user.email)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">
                        {user.name?.trim() || user.email}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {user.name?.trim()
                          ? user.email
                          : formatUtcCompact(user.createdAt)}
                      </span>
                    </span>
                    <RoleBadge role={user.role} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </AdminPanel>

        <AdminPanel>
          <AdminPanelHeader
            title="Last cron run"
            description="Hourly jobs triggered by the external scheduler."
            action={
              <Link
                href="/admin/cron"
                className="inline-flex items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:underline"
              >
                Cron <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            }
          />
          {!lastCron ? (
            <AdminEmptyState
              icon={Clock}
              title="No cron runs logged"
              description="The hourly job writes a summary to app_logs each time it completes."
            />
          ) : (
            <AdminPanelBody className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <StatusPill tone={lastCronTone}>
                  {CRON_EVENT_LABELS[lastCron.event] ?? lastCron.event}
                </StatusPill>
                <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                  {formatUtcCompact(lastCron.createdAt)}
                </span>
              </div>
              <p className="break-words font-mono text-[11px] leading-relaxed text-muted-foreground">
                {lastCron.message}
              </p>
              {lastCronSummary ? (
                <dl className="grid grid-cols-2 gap-3 rounded-xl border border-border/60 bg-muted/25 p-3">
                  <div>
                    <dt className="text-[11px] text-muted-foreground">Users scanned</dt>
                    <dd className="font-heading text-base font-semibold tabular-nums">
                      {formatNumber(lastCronSummary.usersScanned)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-muted-foreground">Notifications</dt>
                    <dd className="font-heading text-base font-semibold tabular-nums">
                      {formatNumber(lastCronSummary.notificationsCreated)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-muted-foreground">Emails sent</dt>
                    <dd className="font-heading text-base font-semibold tabular-nums">
                      {formatNumber(lastCronSummary.emailsSent)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-muted-foreground">Errors</dt>
                    <dd className="font-heading text-base font-semibold tabular-nums">
                      {formatNumber(lastCronSummary.errors)}
                    </dd>
                  </div>
                </dl>
              ) : null}
            </AdminPanelBody>
          )}
        </AdminPanel>
      </div>
    </>
  );
}
