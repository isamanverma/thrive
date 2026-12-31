import { MIU_DATA_CHANGED_EVENT, OPEN_SHORTCUTS_EVENT } from "./constants";

/** Tell mounted pages that miu changed user data so they can refetch. */
export function notifyMiuDataChanged(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(MIU_DATA_CHANGED_EVENT));
}

/** Open the existing `?` keyboard-shortcuts dialog. */
export function requestShortcutsDialog(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(OPEN_SHORTCUTS_EVENT));
}
