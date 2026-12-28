import type { Metadata } from "next";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldCheck,
} from "lucide-react";

import { AdminPageHeader } from "@/components/admin/admin-header";
import {
  AdminPanel,
  AdminPanelBody,
  AdminPanelHeader,
} from "@/components/admin/admin-panel";
import { StatusPill } from "@/components/admin/badges";
import { AdminEmptyState } from "@/components/admin/empty-state";
import { AdminLogRow } from "@/components/admin/log-row";
import { StatCard } from "@/components/admin/stat-card";
import { requireAdminPage } from "@/lib/admin/auth";
import { getCronOverview } from "@/lib/admin/cron";
import { formatUtcCompact } from "@/lib/admin/format";
import { isEnvConfigured } from "@/lib/admin/system";
import { formatNumber } from "@/lib/format";

export const metadata: Metadata = { title: "Cron" };

export default async function AdminCronPage() {
  await requireAdminPage();
  const cron = await getCronOverview();
  const summary = cron.lastCompletedSummary;

  const cronSecretConfigured = isEnvConfigured("CRON_SECRET");
  const emailConfigured =
    isEnvConfigured("RESEND_API_KEY") && isEnvConfigured("EMAIL_FROM");
  const appUrlConfigured = isEnvConfigured("NEXT_PUBLIC_APP_URL");

  const scheduleNote =
    cron.failed7d > 0
      ? `${formatNumber(cron.failed7d)} failure${cron.failed7d === 1 ? "" : "s"} logged in the last 7 days.`
      : cron.completed7d > 0
        ? `${formatNumber(cron.completed7d)} successful ${cron.completed7d === 1 ? "run" : "runs"} in the last 7 days.`
        : "No cron runs recorded in the last 7 days.";

  return (
    <>
      <AdminPageHeader
        eyebrow="Support"
        title="Cron"
        subtitle="Hourly recap, reminder and weigh-in jobs. The external scheduler calls /api/cron/hourly; windows use each user's local time and dedupe keys keep repeated runs idempotent."
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Completed runs · 7d"
          value={formatNumber(cron.completed7d)}
          hint={scheduleNote}
          icon={CheckCircle2}
          tone={cron.completed7d > 0 ? "good" : "default"}
        />
        <StatCard
          label="Failures · 7d"
          value={formatNumber(cron.failed7d)}
          hint={
            cron.failed7d > 0
              ? "Includes run failures and missing config"
              : "No failures recorded"
          }
          icon={AlertTriangle}
          tone={cron.failed7d > 0 ? "bad" : "default"}
        />
        <StatCard
          label="Last completed"
          value={
            cron.lastCompleted
              ? formatUtcCompact(cron.lastCompleted.createdAt)
              : "—"
          }
          hint={
            summary
              ? `${formatNumber(summary.usersScanned)} users · ${formatNumber(summary.notificationsCreated)} notifications · ${formatNumber(summary.emailsSent)} emails`
              : "No completed run logged yet"
          }
          icon={Clock}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <AdminPanel>
          <AdminPanelHeader
            title="Schedule & job windows"
            description="How the hourly pass decides what to send."
          />
          <AdminPanelBody className="space-y-4">
            <div className="flex flex-wrap items-center gap-1.5">
              <StatusPill tone={cronSecretConfigured ? "good" : "bad"}>
                {cronSecretConfigured
                  ? "CRON_SECRET configured"
                  : "CRON_SECRET missing"}
              </StatusPill>
              <StatusPill tone={emailConfigured ? "good" : "warn"}>
                {emailConfigured
                  ? "Email provider configured"
                  : "Email provider not configured"}
              </StatusPill>
              <StatusPill tone={appUrlConfigured ? "good" : "warn"}>
                {appUrlConfigured
                  ? "App URL configured"
                  : "App URL missing"}
              </StatusPill>
            </div>
            <ul className="space-y-2.5 text-xs leading-relaxed text-muted-foreground">
              <li>
                <span className="font-medium text-foreground">
                  Hourly trigger.
                </span>{" "}
                GitHub Actions workflow{" "}
                <code className="rounded bg-muted px-1 py-0.5 font-mono text-[11px]">
                  hourly-cron.yml
                </code>{" "}
                calls{" "}
                <code className="rounded bg-muted px-1 py-0.5 font-mono text-[11px]">
                  /api/cron/hourly
                </code>{" "}
                with a bearer secret. Vercel Hobby rejects hourly cron entries.
              </li>
              <li>
                <span className="font-medium text-foreground">
                  Weekly recap.
                </span>{" "}
                Monday 08:00–11:59 local time; previous 7 days of meals,
                workouts, weight and streak; deduped per ISO week.
              </li>
              <li>
                <span className="font-medium text-foreground">
                  Meal reminder.
                </span>{" "}
                Daily 19:00–23:59 local time, only when no meal is marked eaten
                that day; names a planned meal when one exists.
              </li>
              <li>
                <span className="font-medium text-foreground">
                  Weigh-in nudge.
                </span>{" "}
                Sunday 09:00–13:59 local time, only if there has been no
                weigh-in in the last 7 days.
              </li>
              <li>
                <span className="font-medium text-foreground">
                  Log cleanup.
                </span>{" "}
                Expired and overflow app_logs rows are trimmed after each pass.
                Retention values live on the System page.
              </li>
            </ul>
          </AdminPanelBody>
        </AdminPanel>

        <AdminPanel>
          <AdminPanelHeader
            title="Latest failure"
            description="Most recent cron.run_failed or cron.config_missing entry."
          />
          {!cron.lastFailure ? (
            <AdminEmptyState
              icon={ShieldCheck}
              title="No failures recorded"
              description="Cron failures and missing configuration will appear here with their context."
            />
          ) : (
            <div className="pt-1">
              <AdminLogRow row={cron.lastFailure} />
            </div>
          )}
        </AdminPanel>
      </div>

      <AdminPanel>
        <AdminPanelHeader
          title="Cron events"
          description="Latest 20 cron.* entries in app_logs (UTC). Expand a row for context."
        />
        {cron.recent.length === 0 ? (
          <AdminEmptyState
            icon={Clock}
            title="No cron events yet"
            description="Each hourly pass records a summary when it finishes."
          />
        ) : (
          <div>
            {cron.recent.map((row) => (
              <AdminLogRow key={row.id} row={row} />
            ))}
          </div>
        )}
      </AdminPanel>
    </>
  );
}
