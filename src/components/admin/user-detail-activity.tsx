import Link from "next/link";
import {
  Bell,
  Mail,
  Scale,
  ScrollText,
  UtensilsCrossed,
} from "lucide-react";

import {
  AdminPanel,
  AdminPanelHeader,
} from "@/components/admin/admin-panel";
import { EmailTypeBadge, StatusPill } from "@/components/admin/badges";
import { AdminEmptyState } from "@/components/admin/empty-state";
import { AdminLogRow } from "@/components/admin/log-row";
import { formatUtcCompact, formatUtcDate } from "@/lib/admin/format";
import type { AdminUserDetail } from "@/lib/admin/users";
import {
  formatKcal,
  formatShortDate,
  formatWeightKg,
} from "@/lib/format";
import { MEAL_SLOT_LABELS } from "@/lib/profileOptions";

function slotLabel(slot: string): string {
  return (
    MEAL_SLOT_LABELS[slot as keyof typeof MEAL_SLOT_LABELS] ??
    slot.charAt(0).toUpperCase() + slot.slice(1)
  );
}

export function UserMealsPanel({ detail }: { detail: AdminUserDetail }) {
  const { recentMeals } = detail;
  return (
    <AdminPanel>
      <AdminPanelHeader
        title="Recent meals"
        description="Newest 8 entries · titles and calories only."
      />
      {recentMeals.length === 0 ? (
        <AdminEmptyState
          icon={UtensilsCrossed}
          title="No meals logged"
          description="Meals logged by this user will appear here."
        />
      ) : (
        <ul className="divide-y divide-border/50">
          {recentMeals.map((meal) => (
            <li
              key={meal.id}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5"
            >
              <span className="w-[112px] shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
                {formatShortDate(meal.date)} · {slotLabel(meal.slot)}
              </span>
              <span
                className="min-w-0 flex-1 basis-40 truncate text-sm text-foreground"
                title={meal.title}
              >
                {meal.title}
              </span>
              <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                {meal.calories != null ? formatKcal(meal.calories) : "—"}
              </span>
              <StatusPill tone={meal.completed ? "good" : "neutral"}>
                {meal.completed ? "Eaten" : "Planned"}
              </StatusPill>
            </li>
          ))}
        </ul>
      )}
    </AdminPanel>
  );
}

export function UserWeighInsPanel({ detail }: { detail: AdminUserDetail }) {
  const { recentWeights } = detail;
  return (
    <AdminPanel>
      <AdminPanelHeader
        title="Recent weigh-ins"
        description="Last 6 weight entries."
      />
      {recentWeights.length === 0 ? (
        <AdminEmptyState
          icon={Scale}
          title="No weigh-ins yet"
          description="Weight entries logged on the progress tracker will appear here."
        />
      ) : (
        <ul className="divide-y divide-border/50">
          {recentWeights.map((entry) => (
            <li
              key={entry.id}
              className="flex items-center justify-between gap-3 px-4 py-2.5"
            >
              <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                {formatUtcDate(entry.date)}
              </span>
              <span className="font-heading text-sm font-semibold tabular-nums">
                {formatWeightKg(entry.weight)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </AdminPanel>
  );
}

export function UserNotificationsPanel({ detail }: { detail: AdminUserDetail }) {
  const { recentNotifications } = detail;
  return (
    <AdminPanel>
      <AdminPanelHeader
        title="Recent notifications"
        description="Last 5 in-app notifications."
      />
      {recentNotifications.length === 0 ? (
        <AdminEmptyState
          icon={Bell}
          title="No notifications"
          description="Recaps, reminders and milestones will appear here."
        />
      ) : (
        <ul className="divide-y divide-border/50">
          {recentNotifications.map((notification) => (
            <li
              key={notification.id}
              className="flex items-center gap-3 px-4 py-2.5"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-foreground">
                  {notification.title}
                </p>
                <p className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground">
                  {notification.type} ·{" "}
                  {formatUtcCompact(notification.createdAt)}
                </p>
              </div>
              <StatusPill tone={notification.readAt ? "neutral" : "accent"}>
                {notification.readAt ? "Read" : "Unread"}
              </StatusPill>
            </li>
          ))}
        </ul>
      )}
    </AdminPanel>
  );
}

export function UserEmailsPanel({ detail }: { detail: AdminUserDetail }) {
  const { recentEmails, user } = detail;
  return (
    <AdminPanel>
      <AdminPanelHeader
        title="Email history"
        description="Last 8 successful sends."
        action={
          <Link
            href={`/admin/emails?q=${encodeURIComponent(user.id)}`}
            className="text-xs font-medium text-primary underline-offset-4 hover:underline"
          >
            View in Emails
          </Link>
        }
      />
      {recentEmails.length === 0 ? (
        <AdminEmptyState
          icon={Mail}
          title="No emails sent"
          description="Welcome, recap and reminder emails will appear here."
        />
      ) : (
        <ul className="divide-y divide-border/50">
          {recentEmails.map((email) => (
            <li
              key={email.id}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5"
            >
              <EmailTypeBadge type={email.type} />
              <span className="min-w-0 flex-1 basis-32 truncate font-mono text-[11px] text-muted-foreground">
                {email.dedupeKey}
              </span>
              <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
                {formatUtcCompact(email.sentAt)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </AdminPanel>
  );
}

export function UserLogsPanel({ detail }: { detail: AdminUserDetail }) {
  const { recentLogs, user } = detail;
  const userLabel = user.name?.trim()
    ? `${user.name.trim()} · ${user.email}`
    : user.email;
  return (
    <AdminPanel>
      <AdminPanelHeader
        title="Recent app logs"
        description="Latest 8 entries referencing this user. Expand a row for context."
        action={
          <Link
            href={`/admin/logs?userId=${encodeURIComponent(user.id)}`}
            className="text-xs font-medium text-primary underline-offset-4 hover:underline"
          >
            View all logs
          </Link>
        }
      />
      {recentLogs.length === 0 ? (
        <AdminEmptyState
          icon={ScrollText}
          title="No logs for this user"
          description="Important server events tied to this account will appear here."
        />
      ) : (
        <div>
          {recentLogs.map((log) => (
            <AdminLogRow key={log.id} row={log} userLabel={userLabel} />
          ))}
        </div>
      )}
    </AdminPanel>
  );
}
