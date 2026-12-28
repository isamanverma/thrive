import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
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
import { StatCard } from "@/components/admin/stat-card";
import { requireAdminPage } from "@/lib/admin/auth";
import {
  ANALYTICS_RANGE_KEYS,
  ANALYTICS_RANGE_LABELS,
  getAnalytics,
  type AnalyticsRangeKey,
} from "@/lib/admin/analytics";
import {
  formatPercent,
  readEnumParam,
  type SearchParamsRecord,
} from "@/lib/admin/format";
import { buildAdminHref } from "@/lib/admin/url";
import { formatNumber, formatShortDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Analytics" };

function RangeTabs({ active }: { active: AnalyticsRangeKey }) {
  return (
    <nav
      aria-label="Analytics range"
      className="flex items-center rounded-full border border-border/80 bg-muted/30 p-0.5"
    >
      {ANALYTICS_RANGE_KEYS.map((key) => {
        const selected = key === active;
        return (
          <Link
            key={key}
            href={buildAdminHref("/admin/analytics", {
              range: key === "30d" ? undefined : key,
            })}
            aria-current={selected ? "page" : undefined}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
              selected
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {key === "7d" ? "7 days" : key === "30d" ? "30 days" : "90 days"}
          </Link>
        );
      })}
    </nav>
  );
}

function BarList({
  rows,
}: {
  rows: Array<{ key: string; label: string; count: number }>;
}) {
  const max = Math.max(1, ...rows.map((row) => row.count));
  return (
    <ul className="space-y-2.5">
      {rows.map((row) => (
        <li key={row.key}>
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-foreground">{row.label}</span>
            <span className="font-mono tabular-nums text-muted-foreground">
              {formatNumber(row.count)}
            </span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${(row.count / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default async function AdminAnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsRecord>;
}) {
  await requireAdminPage();
  const params = await searchParams;
  const rangeKey = readEnumParam(
    params.range,
    ANALYTICS_RANGE_KEYS,
    "30d",
  );
  const data = await getAnalytics(rangeKey);
  const { totals, adoption } = data;

  const signupChart = data.signupSeries.map((row) => {
    const label = formatShortDate(row.day);
    return {
      axisLabel: label,
      title: `${label}: ${row.count} new ${row.count === 1 ? "user" : "users"}`,
      total: row.count,
      segments: [
        { value: row.count, className: "bg-primary", label: "New users" },
      ],
    };
  });
  const mealChart = data.mealSeries.map((row) => {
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

  const customPercent =
    adoption.totalUsers > 0
      ? Math.round((adoption.customTargetUsers / adoption.totalUsers) * 100)
      : 0;

  return (
    <>
      <AdminPageHeader
        eyebrow="Monitor"
        title="Analytics"
        subtitle="Usage trends across accounts, meals, workouts, weight and email. Days are bucketed in UTC; all figures are live aggregates, read-only."
        actions={<RangeTabs active={rangeKey} />}
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="New users"
          value={formatNumber(totals.signups)}
          hint={ANALYTICS_RANGE_LABELS[rangeKey].toLowerCase()}
          icon={UserPlus}
          tone={totals.signups > 0 ? "good" : "default"}
        />
        <StatCard
          label="Active users"
          value={formatNumber(totals.activeUsers)}
          hint="Meal, weigh-in or workout"
          icon={Activity}
          tone={totals.activeUsers > 0 ? "good" : "default"}
        />
        <StatCard
          label="Meals logged"
          value={formatNumber(totals.mealsEaten)}
          hint={`${formatNumber(totals.mealsPlanned)} planned`}
          icon={UtensilsCrossed}
          tone={totals.mealsEaten > 0 ? "good" : "default"}
        />
        <StatCard
          label="Emails sent"
          value={formatNumber(totals.emailsSent)}
          hint={`${formatNumber(totals.notificationsCreated)} notifications created`}
          icon={Mail}
        />
      </div>

      <AdminPanel>
        <AdminPanelHeader
          title="More activity"
          description={`Totals for ${ANALYTICS_RANGE_LABELS[rangeKey].toLowerCase()}.`}
        />
        <div className="grid grid-cols-2 divide-border/60 sm:grid-cols-4 sm:divide-x">
          <div className="p-4">
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Dumbbell className="size-3.5" aria-hidden="true" /> Workouts
              completed
            </p>
            <p className="mt-1 font-heading text-lg font-semibold tabular-nums">
              {formatNumber(totals.exerciseCompletions)}
            </p>
          </div>
          <div className="p-4">
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Scale className="size-3.5" aria-hidden="true" /> Weigh-ins
            </p>
            <p className="mt-1 font-heading text-lg font-semibold tabular-nums">
              {formatNumber(totals.weighIns)}
            </p>
          </div>
          <div className="p-4">
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <UtensilsCrossed className="size-3.5" aria-hidden="true" /> Planned
              meals
            </p>
            <p className="mt-1 font-heading text-lg font-semibold tabular-nums">
              {formatNumber(totals.mealsPlanned)}
            </p>
          </div>
          <div className="p-4">
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Mail className="size-3.5" aria-hidden="true" /> Notifications
              created
            </p>
            <p className="mt-1 font-heading text-lg font-semibold tabular-nums">
              {formatNumber(totals.notificationsCreated)}
            </p>
          </div>
        </div>
      </AdminPanel>

      <div className="grid gap-4 lg:grid-cols-2">
        <AdminPanel>
          <AdminPanelHeader
            title="New users per day"
            description={`Daily signups, ${ANALYTICS_RANGE_LABELS[rangeKey].toLowerCase()} (UTC).`}
            action={
              <span className="font-heading text-lg font-semibold tabular-nums">
                {formatNumber(totals.signups)}
              </span>
            }
          />
          <AdminPanelBody>
            <AdminBarChart
              data={signupChart}
              ariaLabel={`New users per day, ${ANALYTICS_RANGE_LABELS[rangeKey].toLowerCase()}`}
              summary={`Total ${totals.signups} new users in this range.`}
              heightClassName="h-32"
            />
          </AdminPanelBody>
        </AdminPanel>

        <AdminPanel>
          <AdminPanelHeader
            title="Meals logged per day"
            description={`Eaten vs planned, ${ANALYTICS_RANGE_LABELS[rangeKey].toLowerCase()} (UTC).`}
            action={
              <span className="text-xs tabular-nums text-muted-foreground">
                {formatNumber(totals.mealsEaten)} eaten ·{" "}
                {formatNumber(totals.mealsPlanned)} planned
              </span>
            }
          />
          <AdminPanelBody>
            <AdminBarChart
              data={mealChart}
              ariaLabel={`Meals logged per day, ${ANALYTICS_RANGE_LABELS[rangeKey].toLowerCase()}`}
              summary={`${totals.mealsEaten} eaten and ${totals.mealsPlanned} planned meals in this range.`}
              legend={[
                { label: "Eaten", className: "bg-primary" },
                { label: "Planned", className: "bg-primary/25" },
              ]}
              heightClassName="h-32"
            />
          </AdminPanelBody>
        </AdminPanel>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <AdminPanel>
          <AdminPanelHeader
            title="Meals by slot"
            description="Eaten meals in range."
          />
          <AdminPanelBody>
            <BarList
              rows={data.slots.map((slot) => ({
                key: slot.slot,
                label: slot.label,
                count: slot.count,
              }))}
            />
          </AdminPanelBody>
        </AdminPanel>

        <AdminPanel>
          <AdminPanelHeader
            title="Emails by type"
            description="Successful sends in range."
          />
          <AdminPanelBody>
            <BarList
              rows={data.emailTypes.map((item) => ({
                key: item.type,
                label: item.label,
                count: item.count,
              }))}
            />
          </AdminPanelBody>
        </AdminPanel>

        <AdminPanel>
          <AdminPanelHeader
            title="Target mode"
            description="Current accounts."
          />
          <AdminPanelBody className="space-y-3">
            {adoption.totalUsers === 0 ? (
              <p className="text-xs text-muted-foreground">No accounts yet.</p>
            ) : (
              <>
                <div className="flex h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full bg-primary"
                    style={{ width: `${customPercent}%` }}
                  />
                </div>
                <dl className="space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="flex items-center gap-1.5 text-foreground">
                      <span
                        aria-hidden="true"
                        className="size-2 rounded-[2px] bg-primary"
                      />
                      Custom targets
                    </dt>
                    <dd className="font-mono tabular-nums text-muted-foreground">
                      {formatNumber(adoption.customTargetUsers)} ·{" "}
                      {formatPercent(
                        adoption.customTargetUsers,
                        adoption.totalUsers,
                      )}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="flex items-center gap-1.5 text-foreground">
                      <span
                        aria-hidden="true"
                        className="size-2 rounded-[2px] bg-muted-foreground/30"
                      />
                      Recommended
                    </dt>
                    <dd className="font-mono tabular-nums text-muted-foreground">
                      {formatNumber(adoption.recommendedTargetUsers)} ·{" "}
                      {formatPercent(
                        adoption.recommendedTargetUsers,
                        adoption.totalUsers,
                      )}
                    </dd>
                  </div>
                </dl>
              </>
            )}
          </AdminPanelBody>
        </AdminPanel>

        <AdminPanel>
          <AdminPanelHeader
            title="Email opt-in"
            description="Current account preferences."
          />
          <AdminPanelBody className="space-y-3">
            {adoption.totalUsers === 0 ? (
              <p className="text-xs text-muted-foreground">No accounts yet.</p>
            ) : (
              <ul className="space-y-2.5">
                {[
                  {
                    key: "recap",
                    label: "Weekly recap",
                    count: adoption.recapOn,
                  },
                  {
                    key: "reminders",
                    label: "Reminder emails",
                    count: adoption.remindersOn,
                  },
                ].map((item) => (
                  <li key={item.key}>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-foreground">{item.label}</span>
                      <span className="font-mono tabular-nums text-muted-foreground">
                        {formatNumber(item.count)} ·{" "}
                        {formatPercent(item.count, adoption.totalUsers)}
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{
                          width: `${(item.count / Math.max(1, adoption.totalUsers)) * 100}%`,
                        }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </AdminPanelBody>
        </AdminPanel>
      </div>

      <p className="text-[11px] leading-relaxed text-muted-foreground">
        Charts bucket events by UTC day of creation. Target mode and email
        opt-in reflect current accounts; users without a saved preference row
        count as opted in.{" "}
        <Link
          href="/admin/users"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Browse users
        </Link>{" "}
        <Users className="inline size-3" aria-hidden="true" />
      </p>
    </>
  );
}
