import {
  addMiuRecent,
  clearMiuRecents,
  DEFAULT_MIU_SETTINGS,
  normalizeMiuSettings,
  normalizeRecents,
  readMiuRecents,
  readMiuSettings,
  updateMiuSettings,
  writeMiuSettings,
} from "../src/lib/miu/settings";
import {
  MIU_SETTINGS_CHANGE_EVENT,
  MIU_SETTINGS_STORAGE_KEY,
} from "../src/lib/miu/constants";

function createStorage(): Storage {
  const map = new Map<string, string>();
  return {
    getItem: (key) => (map.has(key) ? (map.get(key) as string) : null),
    setItem: (key, value) => {
      map.set(key, String(value));
    },
    removeItem: (key) => {
      map.delete(key);
    },
    clear: () => map.clear(),
    key: (index) => Array.from(map.keys())[index] ?? null,
    get length() {
      return map.size;
    },
  };
}

const originalWindow = (globalThis as Record<string, unknown>).window;

describe("miu device settings", () => {
  let storage: Storage;
  let dispatchEvent: jest.Mock;

  beforeEach(() => {
    storage = createStorage();
    dispatchEvent = jest.fn();
    (globalThis as Record<string, unknown>).window = {
      localStorage: storage,
      dispatchEvent,
    };
  });

  afterAll(() => {
    (globalThis as Record<string, unknown>).window = originalWindow;
  });

  it("returns defaults and normalizes invalid values", () => {
    expect(readMiuSettings()).toEqual(DEFAULT_MIU_SETTINGS);
    expect(normalizeMiuSettings(null)).toEqual(DEFAULT_MIU_SETTINGS);
    expect(
      normalizeMiuSettings({ enabledOnMobile: true, showPill: "no" }),
    ).toEqual({ enabledOnMobile: true, showPill: true });
  });

  it("persists updates and emits the change event", () => {
    const next = updateMiuSettings({ enabledOnMobile: true });
    expect(next).toEqual({ enabledOnMobile: true, showPill: true });
    expect(readMiuSettings()).toEqual(next);
    expect(dispatchEvent).toHaveBeenCalledTimes(1);
    expect(dispatchEvent.mock.calls[0][0].type).toBe(
      MIU_SETTINGS_CHANGE_EVENT,
    );
    expect(
      JSON.parse(storage.getItem(MIU_SETTINGS_STORAGE_KEY) ?? "{}"),
    ).toEqual(next);
  });

  it("falls back to defaults on corrupt storage", () => {
    storage.setItem(MIU_SETTINGS_STORAGE_KEY, "{not json");
    expect(readMiuSettings()).toEqual(DEFAULT_MIU_SETTINGS);
    expect(readMiuRecents()).toEqual([]);
  });

  it("writes settings directly", () => {
    writeMiuSettings({ enabledOnMobile: false, showPill: false });
    expect(readMiuSettings()).toEqual({
      enabledOnMobile: false,
      showPill: false,
    });
  });

  it("keeps recent commands unique, newest-first, capped at 5", () => {
    addMiuRecent("a");
    addMiuRecent("b");
    addMiuRecent("c");
    addMiuRecent("d");
    addMiuRecent("e");
    addMiuRecent("f");
    expect(readMiuRecents()).toEqual(["f", "e", "d", "c", "b"]);
    addMiuRecent("c");
    expect(readMiuRecents()).toEqual(["c", "f", "e", "d", "b"]);
    clearMiuRecents();
    expect(readMiuRecents()).toEqual([]);
  });

  it("normalizes recent lists", () => {
    expect(normalizeRecents(["a", "a", "", 2, "b"])).toEqual(["a", "b"]);
    expect(normalizeRecents("nope")).toEqual([]);
  });
});
