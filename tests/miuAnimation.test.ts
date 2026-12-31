import {
  computeMiuSurfaceWidths,
  MIU_BAR_EXPAND_MS,
  MIU_PANEL_EXPAND_MS,
  MIU_PANEL_MINIMIZE_MS,
} from "../src/lib/miu/animation";

describe("miu expansion geometry", () => {
  it("caps desktop width at 720px with 16px side margins", () => {
    expect(computeMiuSurfaceWidths(1440, 112)).toEqual({
      startWidth: 112,
      targetWidth: 720,
    });
    expect(computeMiuSurfaceWidths(800, 100)).toEqual({
      startWidth: 100,
      targetWidth: 720,
    });
  });

  it("uses full-width minus 16px on narrow screens", () => {
    expect(computeMiuSurfaceWidths(533, 118)).toEqual({
      startWidth: 118,
      targetWidth: 517,
    });
    expect(computeMiuSurfaceWidths(320, 100)).toEqual({
      startWidth: 100,
      targetWidth: 304,
    });
  });

  it("falls back to a sensible pill width and keeps timings ordered", () => {
    expect(computeMiuSurfaceWidths(1200, 0).startWidth).toBe(108);
    expect(MIU_PANEL_EXPAND_MS).toBeLessThanOrEqual(300);
    expect(MIU_BAR_EXPAND_MS).toBeLessThanOrEqual(500);
    expect(MIU_PANEL_MINIMIZE_MS).toBeLessThanOrEqual(400);
  });
});
