import {
  getModKey,
  isShortcutsMenuShortcut,
  resolvePlanViewShortcut,
  type ShortcutKeyEvent,
} from "@/lib/keyboardShortcuts";

function keyEvent(
  key: string,
  overrides: Partial<ShortcutKeyEvent> = {},
): ShortcutKeyEvent {
  return {
    key,
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    shiftKey: false,
    defaultPrevented: false,
    repeat: false,
    ...overrides,
  };
}

describe("resolvePlanViewShortcut", () => {
  it("maps plain D and W (any case) to day and week views", () => {
    expect(resolvePlanViewShortcut(keyEvent("d"))).toBe("day");
    expect(resolvePlanViewShortcut(keyEvent("D"))).toBe("day");
    expect(resolvePlanViewShortcut(keyEvent("w"))).toBe("week");
    expect(resolvePlanViewShortcut(keyEvent("W"))).toBe("week");
  });

  it("ignores shifted letters, modified keys, repeats, prevented, and others", () => {
    expect(
      resolvePlanViewShortcut(keyEvent("d", { shiftKey: true })),
    ).toBeNull();
    expect(
      resolvePlanViewShortcut(keyEvent("w", { shiftKey: true })),
    ).toBeNull();
    expect(resolvePlanViewShortcut(keyEvent("d", { ctrlKey: true }))).toBeNull();
    expect(resolvePlanViewShortcut(keyEvent("w", { metaKey: true }))).toBeNull();
    expect(resolvePlanViewShortcut(keyEvent("d", { altKey: true }))).toBeNull();
    expect(resolvePlanViewShortcut(keyEvent("d", { repeat: true }))).toBeNull();
    expect(
      resolvePlanViewShortcut(keyEvent("w", { defaultPrevented: true })),
    ).toBeNull();
    expect(resolvePlanViewShortcut(keyEvent("?"))).toBeNull();
    expect(resolvePlanViewShortcut(keyEvent("t"))).toBeNull();
  });
});

describe("isShortcutsMenuShortcut", () => {
  it("maps ? to the shortcuts menu, with or without shift", () => {
    expect(isShortcutsMenuShortcut(keyEvent("?", { shiftKey: true }))).toBe(
      true,
    );
    expect(isShortcutsMenuShortcut(keyEvent("?"))).toBe(true);
  });

  it("ignores modified, repeated, prevented, and unrelated key presses", () => {
    expect(isShortcutsMenuShortcut(keyEvent("?", { ctrlKey: true }))).toBe(
      false,
    );
    expect(isShortcutsMenuShortcut(keyEvent("?", { metaKey: true }))).toBe(
      false,
    );
    expect(isShortcutsMenuShortcut(keyEvent("?", { altKey: true }))).toBe(
      false,
    );
    expect(isShortcutsMenuShortcut(keyEvent("?", { repeat: true }))).toBe(
      false,
    );
    expect(
      isShortcutsMenuShortcut(keyEvent("?", { defaultPrevented: true })),
    ).toBe(false);
    expect(isShortcutsMenuShortcut(keyEvent("/"))).toBe(false);
    expect(isShortcutsMenuShortcut(keyEvent("d"))).toBe(false);
  });
});

describe("getModKey", () => {
  it("uses Command on Apple platforms and Control elsewhere", () => {
    expect(getModKey("MacIntel")).toEqual({ symbol: "⌘", name: "Command" });
    expect(getModKey("iPhone")).toEqual({ symbol: "⌘", name: "Command" });
    expect(getModKey("Win32")).toEqual({ symbol: "Ctrl", name: "Control" });
    expect(getModKey("Linux x86_64")).toEqual({
      symbol: "Ctrl",
      name: "Control",
    });
    expect(getModKey()).toEqual({ symbol: "Ctrl", name: "Control" });
  });
});
