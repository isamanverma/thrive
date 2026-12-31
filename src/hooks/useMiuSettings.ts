"use client";

import { useSyncExternalStore } from "react";

import { MIU_SETTINGS_CHANGE_EVENT } from "@/lib/miu/constants";
import { readMiuRecents, readMiuSettings } from "@/lib/miu/settings";
import type { MiuDeviceSettings } from "@/lib/miu/types";

interface MiuSettingsSnapshot {
  settings: MiuDeviceSettings;
  recents: string[];
  hydrated: boolean;
}

const DEFAULT_SETTINGS: MiuDeviceSettings = {
  enabledOnMobile: false,
  showPill: true,
};

const SERVER_SNAPSHOT: MiuSettingsSnapshot = {
  settings: DEFAULT_SETTINGS,
  recents: [],
  hydrated: false,
};

let snapshot: MiuSettingsSnapshot = SERVER_SNAPSHOT;
const listeners = new Set<() => void>();
let listenersAttached = false;

function sameSnapshot(a: MiuSettingsSnapshot, b: MiuSettingsSnapshot): boolean {
  return (
    a.hydrated === b.hydrated &&
    a.settings.enabledOnMobile === b.settings.enabledOnMobile &&
    a.settings.showPill === b.settings.showPill &&
    a.recents.length === b.recents.length &&
    a.recents.every((item, index) => item === b.recents[index])
  );
}

function refreshSnapshot(): void {
  const next: MiuSettingsSnapshot = {
    settings: readMiuSettings(),
    recents: readMiuRecents(),
    hydrated: true,
  };
  if (sameSnapshot(snapshot, next)) return;
  snapshot = next;
  listeners.forEach((listener) => listener());
}

function attachListeners(): void {
  if (listenersAttached || typeof window === "undefined") return;
  listenersAttached = true;
  window.addEventListener(MIU_SETTINGS_CHANGE_EVENT, refreshSnapshot);
  window.addEventListener("storage", refreshSnapshot);
}

function subscribe(listener: () => void): () => void {
  attachListeners();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getClientSnapshot(): MiuSettingsSnapshot {
  if (!snapshot.hydrated) {
    snapshot = {
      settings: readMiuSettings(),
      recents: readMiuRecents(),
      hydrated: true,
    };
    attachListeners();
  }
  return snapshot;
}

function getServerSnapshot(): MiuSettingsSnapshot {
  return SERVER_SNAPSHOT;
}

/** Device-local miu settings + recent command ids, synced across tabs. */
export function useMiuSettings() {
  return useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
}
