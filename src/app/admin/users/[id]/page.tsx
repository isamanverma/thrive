import type { Metadata } from "next";
import Link from "next/link";
import {
  Bell,
  Dumbbell,
  Scale,
  UserX,
  UtensilsCrossed,
} from "lucide-react";

import { AdminPageHeader } from "@/components/admin/admin-header";
import { AdminPanel } from "@/components/admin/admin-panel";
import { RoleBadge } from "@/components/admin/badges";
import { AdminEmptyState } from "@/components/admin/empty-state";
import { StatCard } from "@/components/admin/stat-card";
import {
  UserEmailsPanel,
  UserLogsPanel,
  UserMealsPanel,
  UserNotificationsPanel,
  UserWeighInsPanel,
} from "@/components/admin/user-detail-activity";
import {
  UserIdentifiersPanel,
  UserPreferencesPanel,
  UserProfilePanel,
  UserTargetsPanel,
} from "@/components/admin/user-detail-profile";
import { requireAdminPage } from "@/lib/admin/auth";
import { formatUtcDate } from "@/lib/admin/format";
import { getUserDetail } from "@/lib/admin/users";
import { formatNumber } from "@/lib/format";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "User" };

const backLinkClass = cn(
  buttonVariants({ variant: "outline", size: "sm" }),
  "h-9 rounded-full border-border/80 bg-background px-3 text-xs text-muted-foreground hover:text-foreground",
);

export default async function AdminUserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminPage();
  const { id } = await params;
  const detail = await getUserDetail(id);

  if (!detail) {
    return (
      <>
        <AdminPageHeader
          eyebrow="Support"
          title="User not found"
          subtitle="This account may have been removed, or the user ID is invalid."
          actions={
            <Link href="/admin/users" className={backLinkClass}>
              Back to users
            </Link>
          }
        />
        <AdminPanel>
          <AdminEmptyState
            icon={UserX}
            title="No matching user"
            description="Check the user ID or search for the account by email or name."
            action={
              <Link
                href="/admin/users"
                className="mt-1 text-xs font-medium text-primary underline-offset-4 hover:underline"
              >
                Search users
              </Link>
            }
          />
        </AdminPanel>
      </>
    );
  }

  const { user, counts } = detail;
  const displayName = user.name?.trim() || user.email;

  return (
    <>
      <AdminPageHeader
        eyebrow="Support · User"
        title={displayName}
        subtitle={`${user.email} · Joined ${formatUtcDate(user.createdAt)}`}
        actions={
          <>
            <RoleBadge role={user.role} />
            <Link href="/admin/users" className={backLinkClass}>
              Back to users
            </Link>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Meals eaten"
          value={formatNumber(counts.mealsEaten)}
          hint={`${formatNumber(counts.mealsPlanned)} planned · ${formatNumber(counts.mealsTotal)} total`}
          icon={UtensilsCrossed}
        />
        <StatCard
          label="Weigh-ins"
          value={formatNumber(counts.weighIns)}
          hint="Weight entries logged"
          icon={Scale}
        />
        <StatCard
          label="Workouts completed"
          value={formatNumber(counts.exerciseCompletions)}
          hint={`${formatNumber(counts.exercisePlans)} exercise ${counts.exercisePlans === 1 ? "plan" : "plans"}`}
          icon={Dumbbell}
        />
        <StatCard
          label="Unread notifications"
          value={formatNumber(counts.notificationsUnread)}
          hint={`${formatNumber(counts.notifications)} total · ${formatNumber(counts.emails)} emails`}
          icon={Bell}
          tone={counts.notificationsUnread > 0 ? "accent" : "default"}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <UserProfilePanel detail={detail} />
        <UserTargetsPanel detail={detail} />
        <UserPreferencesPanel detail={detail} />
        <UserIdentifiersPanel detail={detail} />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <UserMealsPanel detail={detail} />
        <UserWeighInsPanel detail={detail} />
        <UserNotificationsPanel detail={detail} />
        <UserEmailsPanel detail={detail} />
      </div>

      <UserLogsPanel detail={detail} />
    </>
  );
}
