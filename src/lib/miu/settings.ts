import {
  MIU_MAX_RECENTS,
  MIU_RECENTS_STORAGE_KEY,
  MIU_SETTINGS_CHANGE_EVENT,
  MIU_SETTINGS_STORAGE_KEY,
} from "./constants";
import type { MiuDeviceSettings } from "./types";

export const DEFAULT_MIU_SETTINGS: MiuDeviceSettings = {
  enabledOnMobile: false,
  showPill: true,
};

function getStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function emitChange(): void {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(new Event(MIU_SETTINGS_CHANGE_EVENT));
  } catch {
    // Ignore environments without window events.
  }
}

export function normalizeMiuSettings(value: unknown): MiuDeviceSettings {
  const source =
    typeof value === "object" && value !== null
      ? (value as Record<string, unknown>)
      : {};
  return {
    enabledOnMobile:
      typeof source.enabledOnMobile === "boolean"
        ? source.enabledOnMobile
        : DEFAULT_MIU_SETTINGS.enabledOnMobile,
    showPill:
      typeof source.showPill === "boolean"
        ? source.showPill
        : DEFAULT_MIU_SETTINGS.showPill,
  };
}

export function readMiuSettings(): MiuDeviceSettings {
  const storage = getStorage();
  if (!storage) return { ...DEFAULT_MIU_SETTINGS };
  try {
    const raw = storage.getItem(MIU_SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_MIU_SETTINGS };
    return normalizeMiuSettings(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_MIU_SETTINGS };
  }
}

export function writeMiuSettings(settings: MiuDeviceSettings): void {
  const normalized = normalizeMiuSettings(settings);
  const storage = getStorage();
  if (storage) {
    try {
      storage.setItem(MIU_SETTINGS_STORAGE_KEY, JSON.stringify(normalized));
    } catch {
      // Ignore storage failures (private mode / quota).
    }
  }
  emitChange();
}

export function updateMiuSettings(
  patch: Partial<MiuDeviceSettings>,
): MiuDeviceSettings {
  const next = normalizeMiuSettings({ ...readMiuSettings(), ...patch });
  writeMiuSettings(next);
  return next;
}

export function normalizeRecents(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const recents: string[] = [];
  for (const item of value) {
    if (typeof item !== "string" || !item.trim()) continue;
    if (seen.has(item)) continue;
    seen.add(item);
    recents.push(item);
    if (recents.length >= MIU_MAX_RECENTS) break;
  }
  return recents;
}

export function readMiuRecents(): string[] {
  const storage = getStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(MIU_RECENTS_STORAGE_KEY);
    if (!raw) return [];
    return normalizeRecents(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function addMiuRecent(id: string): string[] {
  const next = [id, ...readMiuRecents().filter((item) => item !== id)].slice(
    0,
    MIU_MAX_RECENTS,
  );
  const storage = getStorage();
  if (storage) {
    try {
      storage.setItem(MIU_RECENTS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage failures.
    }
  }
  emitChange();
  return next;
}

export function clearMiuRecents(): void {
  const storage = getStorage();
  if (storage) {
    try {
      storage.removeItem(MIU_RECENTS_STORAGE_KEY);
    } catch {
      // Ignore storage failures.
    }
  }
  emitChange();
}
