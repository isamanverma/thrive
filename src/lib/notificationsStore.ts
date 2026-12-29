import { useSyncExternalStore } from "react";

import type {
  NotificationView,
  NotificationsResponse,
} from "@/lib/notificationTypes";

export interface NotificationsState {
  notifications: NotificationView[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
  loaded: boolean;
  updatedAt: number;
}

const INITIAL_STATE: NotificationsState = {
  notifications: [],
  unreadCount: 0,
  loading: true,
  error: null,
  loaded: false,
  updatedAt: 0,
};

const SERVER_SNAPSHOT: NotificationsState = INITIAL_STATE;
const FRESH_TTL_MS = 30_000;

let snapshot: NotificationsState = INITIAL_STATE;
let inflight: Promise<void> | null = null;
let activeLoads = 0;
let mutationSeq = 0;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function setSnapshot(next: NotificationsState) {
  snapshot = next;
  emit();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): NotificationsState {
  return snapshot;
}

function getServerSnapshot(): NotificationsState {
  return SERVER_SNAPSHOT;
}

function applyPayload(payload: unknown) {
  const data = payload as NotificationsResponse;
  const rows = Array.isArray(data.notifications) ? data.notifications : [];
  setSnapshot({
    notifications: rows,
    unreadCount:
      typeof data.unreadCount === "number"
        ? data.unreadCount
        : rows.filter((item) => !item.readAt).length,
    loading: false,
    error: null,
    loaded: true,
    updatedAt: Date.now(),
  });
}

export function loadNotifications(options?: {
  silent?: boolean;
  force?: boolean;
}): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (inflight) return inflight;
  if (
    !options?.force &&
    snapshot.loaded &&
    Date.now() - snapshot.updatedAt < FRESH_TTL_MS
  ) {
    return Promise.resolve();
  }

  const silent = Boolean(options?.silent);
  const seqAtStart = mutationSeq;
  activeLoads += 1;
  if (activeLoads === 1) {
    if (!silent || !snapshot.loaded) {
      setSnapshot({ ...snapshot, loading: !snapshot.loaded });
    }
  }

  const request = (async () => {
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
      if (seqAtStart === mutationSeq) {
        applyPayload(payload);
      } else {
        setSnapshot({ ...snapshot, loading: false });
      }
    } catch {
      setSnapshot({
        ...snapshot,
        loading: false,
        error: "Couldn't load notifications. Please try again.",
      });
    } finally {
      activeLoads = Math.max(0, activeLoads - 1);
    }
  })();

  inflight = request;
  request.finally(() => {
    if (inflight === request) inflight = null;
  });
  return request;
}

/** Revalidate in the background when cached notifications are getting old. */
export function refreshNotificationsIfStale(maxAgeMs = 15_000): void {
  if (typeof window === "undefined") return;
  if (!snapshot.loaded) {
    void loadNotifications();
    return;
  }
  if (Date.now() - snapshot.updatedAt < maxAgeMs) return;
  void loadNotifications({ silent: true });
}

export async function markNotificationRead(id: string): Promise<boolean> {
  const target = snapshot.notifications.find((item) => item.id === id);
  if (!target || target.readAt) return true;

  mutationSeq += 1;
  const readAt = new Date().toISOString();
  setSnapshot({
    ...snapshot,
    error: null,
    notifications: snapshot.notifications.map((item) =>
      item.id === id ? { ...item, readAt } : item,
    ),
    unreadCount: Math.max(0, snapshot.unreadCount - 1),
  });

  try {
    const res = await fetch(
      `/api/notifications/${encodeURIComponent(id)}`,
      { method: "PATCH" },
    );
    if (!res.ok) throw new Error("Failed to mark notification as read");
    return true;
  } catch {
    setSnapshot({
      ...snapshot,
      error: "Couldn't update notification.",
      notifications: snapshot.notifications.map((item) =>
        item.id === id ? { ...item, readAt: target.readAt } : item,
      ),
      unreadCount: snapshot.unreadCount + (target.readAt ? 0 : 1),
    });
    void loadNotifications({ silent: true, force: true });
    return false;
  }
}

export async function markAllNotificationsRead(): Promise<boolean> {
  if (snapshot.unreadCount === 0) return true;
  mutationSeq += 1;
  const previousNotifications = snapshot.notifications;
  const previousUnread = snapshot.unreadCount;
  const readAt = new Date().toISOString();

  setSnapshot({
    ...snapshot,
    error: null,
    notifications: snapshot.notifications.map((item) =>
      item.readAt ? item : { ...item, readAt },
    ),
    unreadCount: 0,
  });

  try {
    const res = await fetch("/api/notifications/read-all", {
      method: "POST",
    });
    if (!res.ok) throw new Error("Failed to mark all as read");
    return true;
  } catch {
    setSnapshot({
      ...snapshot,
      notifications: previousNotifications,
      unreadCount: previousUnread,
      error: "Couldn't mark all as read.",
    });
    return false;
  }
}

export function useNotificationsStoreState(): NotificationsState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
