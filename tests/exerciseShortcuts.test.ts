import {
  resolveExerciseNavigationShortcut,
  resolveExerciseWeekShortcut,
} from "@/lib/exerciseShortcuts";
import type { ShortcutKeyEvent } from "@/lib/keyboardShortcuts";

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

describe("resolveExerciseWeekShortcut", () => {
  const ready = { hasSelection: true, hasClipboard: true, canUndo: true };

  it("maps Ctrl/Cmd letter and delete keys to week actions", () => {
    expect(
      resolveExerciseWeekShortcut(keyEvent("d", { ctrlKey: true }), ready),
    ).toBe("duplicate");
    expect(
      resolveExerciseWeekShortcut(keyEvent("C", { metaKey: true }), ready),
    ).toBe("copy");
    expect(
      resolveExerciseWeekShortcut(keyEvent("x", { ctrlKey: true }), ready),
    ).toBe("cut");
    expect(
      resolveExerciseWeekShortcut(keyEvent("v", { ctrlKey: true }), ready),
    ).toBe("paste");
    expect(
      resolveExerciseWeekShortcut(keyEvent("Delete", { ctrlKey: true }), ready),
    ).toBe("delete");
    expect(
      resolveExerciseWeekShortcut(
        keyEvent("Backspace", { ctrlKey: true }),
        ready,
      ),
    ).toBe("delete");
    expect(
      resolveExerciseWeekShortcut(keyEvent("z", { ctrlKey: true }), ready),
    ).toBe("undo");
  });

  it("requires selection, clipboard, or undo availability per action", () => {
    const none = { hasSelection: false, hasClipboard: false, canUndo: false };
    expect(
      resolveExerciseWeekShortcut(keyEvent("d", { ctrlKey: true }), none),
    ).toBeNull();
    expect(
      resolveExerciseWeekShortcut(keyEvent("c", { ctrlKey: true }), none),
    ).toBeNull();
    expect(
      resolveExerciseWeekShortcut(keyEvent("v", { ctrlKey: true }), none),
    ).toBeNull();
    expect(
      resolveExerciseWeekShortcut(keyEvent("z", { ctrlKey: true }), none),
    ).toBeNull();
    expect(
      resolveExerciseWeekShortcut(keyEvent("Delete", { ctrlKey: true }), none),
    ).toBeNull();
    expect(
      resolveExerciseWeekShortcut(keyEvent("v", { ctrlKey: true }), {
        hasSelection: false,
        hasClipboard: true,
        canUndo: false,
      }),
    ).toBe("paste");
  });

  it("ignores plain keys, modifiers, shifts, repeats, and prevented events", () => {
    expect(resolveExerciseWeekShortcut(keyEvent("d"), ready)).toBeNull();
    expect(
      resolveExerciseWeekShortcut(
        keyEvent("d", { ctrlKey: true, altKey: true }),
        ready,
      ),
    ).toBeNull();
    expect(
      resolveExerciseWeekShortcut(
        keyEvent("d", { ctrlKey: true, shiftKey: true }),
        ready,
      ),
    ).toBeNull();
    expect(
      resolveExerciseWeekShortcut(
        keyEvent("d", { ctrlKey: true, repeat: true }),
        ready,
      ),
    ).toBeNull();
    expect(
      resolveExerciseWeekShortcut(
        keyEvent("d", { ctrlKey: true, defaultPrevented: true }),
        ready,
      ),
    ).toBeNull();
  });
});

describe("resolveExerciseNavigationShortcut", () => {
  it("maps Ctrl/Cmd left and right arrows to prev/next", () => {
    expect(
      resolveExerciseNavigationShortcut(
        keyEvent("ArrowLeft", { ctrlKey: true }),
      ),
    ).toBe("prev");
    expect(
      resolveExerciseNavigationShortcut(
        keyEvent("ArrowRight", { metaKey: true }),
      ),
    ).toBe("next");
  });

  it("ignores plain arrows, other modifiers, and prevented events", () => {
    expect(
      resolveExerciseNavigationShortcut(keyEvent("ArrowLeft")),
    ).toBeNull();
    expect(
      resolveExerciseNavigationShortcut(
        keyEvent("ArrowLeft", { ctrlKey: true, shiftKey: true }),
      ),
    ).toBeNull();
    expect(
      resolveExerciseNavigationShortcut(
        keyEvent("ArrowRight", { ctrlKey: true, defaultPrevented: true }),
      ),
    ).toBeNull();
  });

  it("keeps handling held-key repeats so the browser never takes over", () => {
    expect(
      resolveExerciseNavigationShortcut(
        keyEvent("ArrowRight", { metaKey: true, repeat: true }),
      ),
    ).toBe("next");
  });

  it("recognizes arrow keys through code/keyCode fallbacks", () => {
    expect(
      resolveExerciseNavigationShortcut({
        ...keyEvent("Unidentified", { ctrlKey: true }),
        keyCode: 37,
      }),
    ).toBe("prev");
    expect(
      resolveExerciseNavigationShortcut({
        ...keyEvent("", { metaKey: true }),
        code: "ArrowRight",
      }),
    ).toBe("next");
  });
});
