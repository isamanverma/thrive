"use client";

import { useMemo, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Bell,
  BellRing,
  Check,
  CheckCheck,
  TrendingUp,
  Trophy,
  Utensils,
  UtensilsCrossed,
  X,
} from "lucide-react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type NotificationType =
  | "meal"
  | "progress"
  | "recipe"
  | "reminder"
  | "achievement"
  | "summary";

interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  time: string;
  unread: boolean;
}

const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: "meal-plan-ready",
    type: "meal",
    title: "Meal Plan Ready",
    description:
      "Your weekly meal plan has been generated based on your preferences.",
    time: "2h ago",
    unread: true,
  },
  {
    id: "progress-update",
    type: "progress",
    title: "Progress Update",
    description: "You've reached 75% of your weight loss goal.",
    time: "5h ago",
    unread: true,
  },
  {
    id: "recipe-suggestion",
    type: "recipe",
    title: "Recipe Suggestion",
    description: "New recommendation: Mediterranean Quinoa Bowl.",
    time: "1d ago",
    unread: false,
  },
  {
    id: "reminder",
    type: "reminder",
    title: "Reminder",
    description: "Don't forget to log your dinner from last night.",
    time: "1d ago",
    unread: false,
  },
  {
    id: "achievement",
    type: "achievement",
    title: "Achievement Unlocked",
    description: "You completed a 7-day healthy eating streak.",
    time: "3d ago",
    unread: false,
  },
  {
    id: "weekly-summary",
    type: "summary",
    title: "Weekly Summary",
    description: "Your weekly nutrition summary is ready to review.",
    time: "5d ago",
    unread: false,
  },
];

const typeConfig: Record<
  NotificationType,
  { icon: LucideIcon; tone: string; tile: string }
> = {
  meal: {
    icon: UtensilsCrossed,
    tone: "text-emerald-600 dark:text-emerald-400",
    tile: "bg-emerald-500/10",
  },
  progress: {
    icon: TrendingUp,
    tone: "text-sky-600 dark:text-sky-400",
    tile: "bg-sky-500/10",
  },
  recipe: {
    icon: Utensils,
    tone: "text-rose-600 dark:text-rose-400",
    tile: "bg-rose-500/10",
  },
  reminder: {
    icon: BellRing,
    tone: "text-violet-600 dark:text-violet-400",
    tile: "bg-violet-500/10",
  },
  achievement: {
    icon: Trophy,
    tone: "text-amber-600 dark:text-amber-400",
    tile: "bg-amber-500/10",
  },
  summary: {
    icon: BarChart3,
    tone: "text-primary",
    tile: "bg-primary/10",
  },
};

export function NotificationsPopover() {
  const [notifications, setNotifications] =
    useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const unreadCount = useMemo(
    () => notifications.filter((item) => item.unread).length,
    [notifications],
  );

  const visibleNotifications = useMemo(
    () =>
      filter === "unread"
        ? notifications.filter((item) => item.unread)
        : notifications,
    [notifications, filter],
  );

  const markRead = (id: string) => {
    setNotifications((items) =>
      items.map((item) =>
        item.id === id && item.unread ? { ...item, unread: false } : item,
      ),
    );
  };

  const markAllRead = () => {
    setNotifications((items) =>
      items.map((item) => ({ ...item, unread: false })),
    );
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
            "relative flex size-9 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
            open && "bg-muted text-foreground",
          )}
        >
          <Bell className="size-[18px]" />
          {unreadCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-none text-primary-foreground ring-2 ring-background">
              {unreadCount}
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
        {/* Header */}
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
              onClick={markAllRead}
              disabled={unreadCount === 0}
              title="Mark all as read"
              aria-label="Mark all as read"
              className="flex size-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
            >
              <CheckCheck className="size-3.5" />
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

        {/* Filter tabs */}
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

        {/* List */}
        <div className="max-h-[min(380px,60vh)] overflow-y-auto overscroll-contain">
          {visibleNotifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 px-6 py-10 text-center">
              <span className="flex size-10 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Check className="size-4" />
              </span>
              <p className="text-sm font-medium">You&apos;re all caught up</p>
              <p className="text-xs text-muted-foreground">
                No unread notifications.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border/50">
              {visibleNotifications.map((notification) => {
                const config = typeConfig[notification.type];
                const Icon = config.icon;
                return (
                  <li key={notification.id}>
                    <button
                      type="button"
                      onClick={() => markRead(notification.id)}
                      className={cn(
                        "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/40 focus-visible:bg-muted/50 focus-visible:outline-none",
                        notification.unread && "bg-primary/[0.025]",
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
                              notification.unread
                                ? "font-semibold text-foreground"
                                : "font-medium text-foreground/80",
                            )}
                          >
                            {notification.title}
                          </span>
                          <span className="mt-0.5 flex shrink-0 items-center gap-1.5">
                            <span className="text-[11px] tabular-nums text-muted-foreground/80">
                              {notification.time}
                            </span>
                            {notification.unread && (
                              <span
                                aria-hidden="true"
                                className="size-1.5 rounded-full bg-primary"
                              />
                            )}
                          </span>
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                          {notification.description}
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
