import type { Notification } from "../generated/prisma";
import {
  isNotificationType,
  type NotificationType,
  type NotificationView,
  type NotificationsResponse,
} from "./notificationTypes";
import { prisma } from "./prisma";

export const NOTIFICATIONS_PAGE_LIMIT = 30;

const MAX_TITLE = 120;
const MAX_BODY = 400;
const MAX_HREF = 300;
const MAX_DEDUPE_KEY = 200;

function cleanText(value: string, field: string, max: number): string {
  const trimmed = value.trim();
  if (!trimmed) throw new Error(`${field} must not be empty`);
  if (trimmed.length > max) {
    throw new Error(`${field} must be ${max} characters or fewer`);
  }
  return trimmed;
}

function cleanHref(value: string | null | undefined): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > MAX_HREF) return null;
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return null;
  if (/[\r\n]/.test(trimmed)) return null;
  return trimmed;
}

function cleanDedupeKey(value: string | null | undefined): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, MAX_DEDUPE_KEY);
}

export function toNotificationView(row: Notification): NotificationView {
  return {
    id: row.id,
    type: isNotificationType(row.type) ? row.type : "system",
    title: row.title,
    body: row.body,
    href: cleanHref(row.href),
    readAt: row.readAt ? row.readAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  };
}

export interface CreateNotificationInput {
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  href?: string | null;
  dedupeKey?: string | null;
}

/**
 * Create a notification for a user. When `dedupeKey` is supplied the call is
 * idempotent: a second create for the same user + key returns the existing row.
 */
export async function createNotification(
  input: CreateNotificationInput,
): Promise<NotificationView> {
  const userId = input.userId.trim();
  if (!userId) throw new Error("userId is required");
  const title = cleanText(input.title, "title", MAX_TITLE);
  const body = cleanText(input.body, "body", MAX_BODY);
  const type: NotificationType = isNotificationType(input.type)
    ? input.type
    : "system";
  const href = cleanHref(input.href);
  const dedupeKey = cleanDedupeKey(input.dedupeKey);
  const baseData = { userId, type, title, body, href };

  if (dedupeKey) {
    const row = await prisma.notification.upsert({
      where: { userId_dedupeKey: { userId, dedupeKey } },
      create: { ...baseData, dedupeKey },
      update: {},
    });
    return toNotificationView(row);
  }

  const row = await prisma.notification.create({ data: baseData });
  return toNotificationView(row);
}

export async function notificationExists(
  userId: string,
  dedupeKey: string,
): Promise<boolean> {
  const key = cleanDedupeKey(dedupeKey);
  if (!key) return false;
  const row = await prisma.notification.findUnique({
    where: { userId_dedupeKey: { userId, dedupeKey: key } },
    select: { id: true },
  });
  return Boolean(row);
}

export async function listNotifications(
  userId: string,
): Promise<NotificationsResponse> {
  const [rows, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: NOTIFICATIONS_PAGE_LIMIT,
    }),
    prisma.notification.count({ where: { userId, readAt: null } }),
  ]);
  return {
    notifications: rows.map(toNotificationView),
    unreadCount,
  };
}

export async function markNotificationRead(
  userId: string,
  notificationId: string,
): Promise<NotificationView | null> {
  const id = notificationId.trim();
  if (!id) return null;
  await prisma.notification.updateMany({
    where: { id, userId, readAt: null },
    data: { readAt: new Date() },
  });
  const row = await prisma.notification.findFirst({ where: { id, userId } });
  return row ? toNotificationView(row) : null;
}

export async function markAllNotificationsRead(
  userId: string,
): Promise<number> {
  const result = await prisma.notification.updateMany({
    where: { userId, readAt: null },
    data: { readAt: new Date() },
  });
  return result.count;
}
