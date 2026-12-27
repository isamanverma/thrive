"use client";

import { useSyncExternalStore } from "react";

import { NotificationsPopover } from "./NotificationsPopover";

const MOBILE_QUERY = "(max-width: 767px)";

function subscribe(callback: () => void) {
  const mq = window.matchMedia(MOBILE_QUERY);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getSnapshot(): boolean {
  return window.matchMedia(MOBILE_QUERY).matches;
}

function getServerSnapshot(): boolean | null {
  return null;
}

function useMobileState(): boolean | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Bell for the compact mobile top bar (rendered only below md). */
export function MobileHeaderNotifications() {
  const mobile = useMobileState();
  if (mobile !== true) return null;
  return <NotificationsPopover />;
}

/** Bell for desktop page toolbars (rendered only at md and above). */
export function DesktopHeaderNotifications() {
  const mobile = useMobileState();
  if (mobile !== false) return null;
  return <NotificationsPopover />;
}
