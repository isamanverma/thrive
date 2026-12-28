import type { Metadata } from "next";
import { Database, ScrollText, Server, Zap } from "lucide-react";

import { AdminPageHeader } from "@/components/admin/admin-header";
import {
  AdminPanel,
  AdminPanelBody,
  AdminPanelHeader,
} from "@/components/admin/admin-panel";
import { StatusPill, type StatusTone } from "@/components/admin/badges";
import { StatCard } from "@/components/admin/stat-card";
import { requireAdminPage } from "@/lib/admin/auth";
import { formatUtcDateTime } from "@/lib/admin/format";
import {
  getSystemStatus,
  type EnvImportance,
} from "@/lib/admin/system";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "System" };

const IMPORTANCE_LABELS: Record<EnvImportance, string> = {
  required: "Required",
  recommended: "Recommended",
  optional: "Optional",
};

function Field({
  label,
  children,
  mono = false,
}: {
  label: string;
  children: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          "mt-0.5 break-words text-sm text-foreground",
          mono && "font-mono text-xs",
        )}
      >
        {children}
      </dd>
    </div>
  );
}

export default async function AdminSystemPage() {
  await requireAdminPage();
  const status = await getSystemStatus();

  const redisValue = !status.redis.configured
    ? status.redis.disabled
      ? "Disabled"
      : "Not configured"
    : status.redis.available
      ? "Ready"
      : "Cooling down";
  const redisTone: StatusTone = !status.redis.configured
    ? "neutral"
    : status.redis.available
      ? "good"
      : "warn";
  const redisHint = !status.redis.configured
    ? status.redis.disabled
      ? "Disabled by REDIS_DISABLED; optional"
      : "Optional — app runs without cache"
    : status.redis.available
      ? "Client ready; circuit closed"
      : "Circuit breaker open after a failure";

  return (
    <>
      <AdminPageHeader
        eyebrow="System"
        title="System"
        subtitle="Read-only health and configuration. Environment values are never displayed — only whether each key is present."
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Database"
          value={status.db.ok ? "Healthy" : "Unreachable"}
          hint={
            status.db.ok
              ? `${formatNumber(status.db.latencyMs ?? 0)} ms ping`
              : `Error code ${status.db.errorCode ?? "unavailable"}`
          }
          icon={Database}
          tone={status.db.ok ? "good" : "bad"}
        />
        <StatCard
          label="Redis cache"
          value={redisValue}
          hint={redisHint}
          icon={Zap}
          tone={redisTone === "good" ? "good" : redisTone === "warn" ? "warn" : "default"}
        />
        <StatCard
          label="App log storage"
          value={status.appLogs.dbEnabled ? "Persisting" : "Disabled"}
          hint={`Retention ${status.appLogs.retentionDays} days · max ${formatNumber(status.appLogs.maxRows)} rows`}
          icon={ScrollText}
          tone={status.appLogs.dbEnabled ? "good" : "default"}
        />
        <StatCard
          label="Runtime"
          value={status.runtime.deploymentEnv}
          hint={`Node ${status.runtime.nodeVersion}${status.runtime.region ? ` · ${status.runtime.region}` : ""}${status.runtime.commit ? ` · ${status.runtime.commit}` : ""}`}
          icon={Server}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <AdminPanel>
          <AdminPanelHeader
            title="App log storage"
            description="Database state and retention for app_logs."
          />
          <AdminPanelBody>
            {status.db.ok && status.appLogs.rows !== null ? (
              <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                <Field label="Rows stored">
                  {formatNumber(status.appLogs.rows)}
                </Field>
                <Field label="Errors · 24h">
                  {status.appLogs.errors24h !== null
                    ? formatNumber(status.appLogs.errors24h)
                    : "—"}
                </Field>
                <Field label="Oldest entry">
                  {formatUtcDateTime(status.appLogs.oldest)}
                </Field>
                <Field label="Newest entry">
                  {formatUtcDateTime(status.appLogs.newest)}
                </Field>
                <Field label="DB logging">
                  {status.appLogs.dbEnabled ? "Enabled" : "Disabled"}
                </Field>
                <Field label="Retention window">
                  {status.appLogs.retentionDays} days
                </Field>
                <Field label="Row cap">
                  {formatNumber(status.appLogs.maxRows)} rows
                </Field>
                <Field label="Cleanup">
                  Runs after each hourly cron pass
                </Field>
              </dl>
            ) : (
              <div className="space-y-4">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Stored log metrics are unavailable while the database is
                  unreachable. Retention configuration is still shown from the
                  current environment.
                </p>
                <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                  <Field label="DB logging">
                    {status.appLogs.dbEnabled ? "Enabled" : "Disabled"}
                  </Field>
                  <Field label="Retention window">
                    {status.appLogs.retentionDays} days
                  </Field>
                  <Field label="Row cap">
                    {formatNumber(status.appLogs.maxRows)} rows
                  </Field>
                </dl>
              </div>
            )}
          </AdminPanelBody>
        </AdminPanel>

        <AdminPanel>
          <AdminPanelHeader
            title="Runtime & deployment"
            description="Process and platform identifiers."
          />
          <AdminPanelBody>
            <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
              <Field label="Node.js" mono>
                {status.runtime.nodeVersion}
              </Field>
              <Field label="NODE_ENV" mono>
                {status.runtime.nodeEnv}
              </Field>
              <Field label="Deployment env">
                {status.runtime.deploymentEnv}
              </Field>
              <Field label="Region" mono>
                {status.runtime.region ?? "—"}
              </Field>
              <Field label="Commit" mono>
                {status.runtime.commit ?? "—"}
              </Field>
              <Field label="Checked at">
                {formatUtcDateTime(status.checkedAt)}
              </Field>
              <Field label="Redis cache">
                <span className="mt-0.5 inline-flex">
                  <StatusPill tone={redisTone}>{redisValue}</StatusPill>
                </span>
              </Field>
              <Field label="Redis disable flag">
                {status.redis.disabled ? "Set" : "Not set"}
              </Field>
            </dl>
          </AdminPanelBody>
        </AdminPanel>
      </div>

      <AdminPanel>
        <AdminPanelHeader
          title="Environment presence"
          description="Only whether a key is set — values never reach this page."
        />
        <AdminPanelBody className="space-y-6">
          {status.env.map((group) => (
            <section key={group.id} aria-labelledby={`env-${group.id}`}>
              <h3
                id={`env-${group.id}`}
                className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground"
              >
                {group.label}
              </h3>
              <ul className="mt-2 grid gap-2 md:grid-cols-2">
                {group.keys.map((item) => {
                  const missingTone: StatusTone =
                    item.importance === "required"
                      ? "bad"
                      : item.importance === "recommended"
                        ? "warn"
                        : "neutral";
                  return (
                    <li
                      key={item.key}
                      className="flex items-start justify-between gap-3 rounded-xl border border-border/60 bg-muted/20 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="break-all font-mono text-[11px] text-foreground">
                          {item.key}
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                          {item.label}
                          {item.note ? ` · ${item.note}` : ""}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <StatusPill
                          tone={item.configured ? "good" : missingTone}
                        >
                          {item.configured ? "Set" : "Missing"}
                        </StatusPill>
                        <span className="text-[10px] uppercase tracking-wider text-muted-foreground/70">
                          {IMPORTANCE_LABELS[item.importance]}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </AdminPanelBody>
      </AdminPanel>

      <p className="text-[11px] leading-relaxed text-muted-foreground">
        Presence checks run on the server for each request. On Vercel, env
        changes require a redeploy. The bootstrap allowlist only promotes a
        matching Clerk user while no admin exists.
      </p>
    </>
  );
}
