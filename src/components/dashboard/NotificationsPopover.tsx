"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import {
  AlertCircle,
  Award,
  BarChart3,
  Bell,
  BellRing,
  Check,
  CheckCheck,
  Dumbbell,
  Flame,
  Loader2,
  Sparkles,
  X,
} from "lucide-react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  formatNotificationTime,
  type NotificationType,
  type NotificationView,
  type NotificationsResponse,
} from "@/lib/notificationTypes";
import { cn } from "@/lib/utils";

const typeConfig: Record<
  NotificationType,
  { icon: LucideIcon; tone: string; tile: string }
> = {
  welcome: {
    icon: Sparkles,
    tone: "text-primary",
    tile: "bg-primary/10",
  },
  streak: {
    icon: Flame,
    tone: "text-amber-600 dark:text-amber-400",
    tile: "bg-amber-500/10",
  },
  milestone: {
    icon: Award,
    tone: "text-emerald-600 dark:text-emerald-400",
    tile: "bg-emerald-500/10",
  },
  plan: {
    icon: Dumbbell,
    tone: "text-sky-600 dark:text-sky-400",
    tile: "bg-sky-500/10",
  },
  recap: {
    icon: BarChart3,
    tone: "text-primary",
    tile: "bg-primary/10",
  },
  reminder: {
    icon: BellRing,
    tone: "text-violet-600 dark:text-violet-400",
    tile: "bg-violet-500/10",
  },
  system: {
    icon: Bell,
    tone: "text-muted-foreground",
    tile: "bg-muted",
  },
};

function SkeletonRow() {
  return (
    <div className="flex items-start gap-3 px-4 py-3">
      <span className="size-8 shrink-0 animate-pulse rounded-lg bg-muted" />
      <span className="min-w-0 flex-1 space-y-2">
        <span className="block h-3 w-28 animate-pulse rounded bg-muted" />
        <span className="block h-3 w-full animate-pulse rounded bg-muted/70" />
      </span>
    </div>
  );
}

export function NotificationsPopover() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<NotificationView[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyAll, setBusyAll] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async (options?: { silent?: boolean }) => {
    if (!options?.silent) setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      const payload: unknown = await res.json().catch(() => null);
      if (!res.ok) {
        const message =
          typeof payload === "object" &&
          payload !== null &&
          "error" in payload &&
          typeof (payload as { error?: unknown }).error === "string"
            ? (payload as { error: string }).error
            : "Failed to load notifications";
        throw new Error(message);
      }
      const data = payload as NotificationsResponse;
      const rows = Array.isArray(data.notifications) ? data.notifications : [];
      setNotifications(rows);
      setUnreadCount(
        typeof data.unreadCount === "number"
          ? data.unreadCount
          : rows.filter((item) => !item.readAt).length,
      );
    } catch {
      setError("Couldn't load notifications. Please try again.");
    } finally {
      if (!options?.silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (open) void load({ silent: true });
  }, [open, load]);

  const visibleNotifications = useMemo(
    () =>
      filter === "unread"
        ? notifications.filter((item) => !item.readAt)
        : notifications,
    [filter, notifications],
  );

  const markRead = async (notification: NotificationView) => {
    setOpen(false);
    if (!notification.readAt && busyId !== notification.id) {
      const readAt = new Date().toISOString();
      setBusyId(notification.id);
      setNotifications((items) =>
        items.map((item) =>
          item.id === notification.id ? { ...item, readAt } : item,
        ),
      );
      setUnreadCount((count) => Math.max(0, count - 1));
      try {
        const res = await fetch(
          `/api/notifications/${encodeURIComponent(notification.id)}`,
          { method: "PATCH" },
        );
        if (!res.ok) throw new Error("Failed to mark notification as read");
      } catch {
        setError("Couldn't update notification.");
        void load({ silent: true });
      } finally {
        setBusyId(null);
      }
    }
    if (notification.href) router.push(notification.href);
  };

  const markAllRead = async () => {
    if (busyAll || unreadCount === 0) return;
    const previous = notifications;
    const previousUnread = unreadCount;
    const readAt = new Date().toISOString();
    setBusyAll(true);
    setError(null);
    setNotifications((items) =>
      items.map((item) => (item.readAt ? item : { ...item, readAt })),
    );
    setUnreadCount(0);
    try {
      const res = await fetch("/api/notifications/read-all", {
        method: "POST",
      });
      if (!res.ok) throw new Error("Failed to mark all as read");
    } catch {
      setNotifications(previous);
      setUnreadCount(previousUnread);
      setError("Couldn't mark all as read.");
    } finally {
      setBusyAll(false);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={
            unreadCount > 0
              ? `Notifications (${unreadCount} unread)`
              : "Notifications"
          }
          className={cn(
            "relative flex size-10 items-center justify-center rounded-full border border-border/60 bg-background text-muted-foreground transition-colors hover:border-primary/35 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
            open && "bg-muted text-foreground",
          )}
        >
          <Bell className="size-[17px]" />
          {unreadCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-none text-primary-foreground ring-2 ring-background">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        side="bottom"
        sideOffset={8}
        collisionPadding={12}
        className="w-[360px] max-w-[calc(100vw-2rem)] gap-0 overflow-hidden rounded-2xl border border-border bg-popover p-0 shadow-xl"
      >
        <div className="flex items-center justify-between gap-2 border-b border-border/60 px-4 py-3">
          <div className="flex items-baseline gap-2">
            <h2 className="font-heading text-sm font-semibold tracking-tight">
              Notifications
            </h2>
            {unreadCount > 0 && (
              <span className="text-xs text-muted-foreground">
                {unreadCount} unread
              </span>
            )}
          </div>
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => void markAllRead()}
              disabled={unreadCount === 0 || busyAll}
              title="Mark all as read"
              aria-label="Mark all as read"
              className="flex size-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
            >
              {busyAll ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <CheckCheck className="size-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              title="Close notifications"
              aria-label="Close notifications"
              className="flex size-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1 border-b border-border/60 px-4 py-2">
          {(
            [
              { value: "all", label: "All" },
              { value: "unread", label: "Unread" },
            ] as const
          ).map((tab) => {
            const active = filter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setFilter(tab.value)}
                aria-pressed={active}
                className={cn(
                  "rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {tab.label}
                {tab.value === "unread" && unreadCount > 0 ? (
                  <span className="ml-1 tabular-nums">{unreadCount}</span>
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="max-h-[min(380px,60vh)] overflow-y-auto overscroll-contain">
          {error && (
            <div
              role="alert"
              className="flex items-center justify-between gap-2 border-b border-destructive/20 bg-destructive/[0.05] px-4 py-2.5 text-xs text-destructive"
            >
              <span className="flex items-center gap-1.5">
                <AlertCircle className="size-3.5 shrink-0" />
                {error}
              </span>
              <button
                type="button"
                onClick={() => void load()}
                className="shrink-0 rounded-full px-2 py-1 text-[11px] font-semibold hover:bg-destructive/10"
              >
                Retry
              </button>
            </div>
          )}

          {loading && notifications.length === 0 ? (
            <div className="divide-y divide-border/50" aria-label="Loading notifications">
              <SkeletonRow />
              <SkeletonRow />
              <SkeletonRow />
            </div>
          ) : visibleNotifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 px-6 py-10 text-center">
              <span className="flex size-10 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                {filter === "unread" ? (
                  <Check className="size-4" />
                ) : (
                  <Bell className="size-4" />
                )}
              </span>
              <p className="text-sm font-medium">
                {filter === "unread"
                  ? "You're all caught up"
                  : "No notifications yet"}
              </p>
              <p className="text-xs text-muted-foreground">
                {filter === "unread"
                  ? "No unread notifications."
                  : "Updates about streaks, plans and weigh-ins will show up here."}
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border/50">
              {visibleNotifications.map((notification) => {
                const config = typeConfig[notification.type] ?? typeConfig.system;
                const Icon = config.icon;
                const unread = !notification.readAt;
                return (
                  <li key={notification.id}>
                    <button
                      type="button"
                      onClick={() => void markRead(notification)}
                      disabled={busyId === notification.id}
                      className={cn(
                        "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/40 focus-visible:bg-muted/50 focus-visible:outline-none disabled:opacity-60",
                        unread && "bg-primary/[0.025]",
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-8 shrink-0 items-center justify-center rounded-lg",
                          config.tile,
                        )}
                      >
                        <Icon
                          className={cn("size-4", config.tone)}
                          aria-hidden="true"
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-3">
                          <span
                            className={cn(
                              "text-[13px] leading-snug",
                              unread
                                ? "font-semibold text-foreground"
                                : "font-medium text-foreground/80",
                            )}
                          >
                            {notification.title}
                          </span>
                          <span className="mt-0.5 flex shrink-0 items-center gap-1.5">
                            <span className="text-[11px] tabular-nums text-muted-foreground/80">
                              {formatNotificationTime(notification.createdAt)}
                            </span>
                            {unread && (
                              <span
                                aria-hidden="true"
                                className="size-1.5 rounded-full bg-primary"
                              />
                            )}
                          </span>
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                          {notification.body}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
