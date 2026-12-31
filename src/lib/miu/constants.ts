/** Placeholder product name for the command palette; change here to rename. */
export const MIU_NAME = "miu";

export const MIU_SETTINGS_STORAGE_KEY = "thrive_miu_settings_v1";
export const MIU_RECENTS_STORAGE_KEY = "thrive_miu_recents_v1";
export const MIU_SETTINGS_CHANGE_EVENT = "thrive-miu-settings-change";

/** Dispatched after any miu write so mounted pages can refetch. */
export const MIU_DATA_CHANGED_EVENT = "thrive:miu-data-changed";
/** Dispatched to open the existing `?` keyboard-shortcuts dialog. */
export const OPEN_SHORTCUTS_EVENT = "thrive:open-shortcuts";

export const MIU_MAX_RECENTS = 5;
/** Idle time before the expanded island returns to the static pill. */
export const MIU_IDLE_MINIMIZE_MS = 5000;
export const MIU_MAX_CHAT_TURNS = 10;
export const MIU_MEAL_SEARCH_DAYS = 90;
export const MIU_CONTEXT_DAYS = 30;
