export const NOTIFICATION_TYPES = [
  "welcome",
  "streak",
  "milestone",
  "plan",
  "recap",
  "reminder",
  "system",
] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export interface NotificationView {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  href: string | null;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationsResponse {
  notifications: NotificationView[];
  unreadCount: number;
}

export function isNotificationType(
  value: unknown,
): value is NotificationType {
  return (
    typeof value === "string" &&
    (NOTIFICATION_TYPES as readonly string[]).includes(value)
  );
}

export function formatNotificationTime(
  createdAt: string,
  nowMs: number = Date.now(),
): string {
  const created = Date.parse(createdAt);
  if (!Number.isFinite(created)) return "";
  const diffMs = Math.max(0, nowMs - created);
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(created).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}
